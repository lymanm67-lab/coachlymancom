import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing authorization");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_PUBLISHABLE_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) throw new Error("Unauthorized");

    const { platform, content, media_url, connection_id } = await req.json();
    if (!platform || !content) throw new Error("Missing platform or content");

    // Get the connection
    const { data: connection, error: connError } = await supabase
      .from("social_connections")
      .select("*")
      .eq("id", connection_id)
      .eq("user_id", user.id)
      .eq("is_active", true)
      .single();

    if (connError || !connection) {
      throw new Error(`No active ${platform} connection found`);
    }

    let platformPostId: string | null = null;

    // Post to Facebook Page
    if (platform === "facebook") {
      const pageId = connection.page_id;
      const pageToken = connection.page_access_token;
      if (!pageId || !pageToken) throw new Error("No Facebook Page connected");

      const postData: any = { message: content, access_token: pageToken };
      
      let endpoint = `https://graph.facebook.com/v21.0/${pageId}/feed`;
      if (media_url) {
        endpoint = `https://graph.facebook.com/v21.0/${pageId}/photos`;
        postData.url = media_url;
        postData.caption = content;
        delete postData.message;
      }

      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      });
      const result = await resp.json();

      if (result.error) throw new Error(`Facebook API: ${result.error.message}`);
      platformPostId = result.id || result.post_id;
    }

    // Post to Instagram (requires image)
    if (platform === "instagram") {
      const igAccountId = (connection.metadata_json as any)?.ig_business_account_id;
      const pageToken = connection.page_access_token;
      if (!igAccountId || !pageToken) throw new Error("No Instagram Business account connected");

      if (!media_url) throw new Error("Instagram requires an image URL");

      // Step 1: Create media container
      const containerResp = await fetch(
        `https://graph.facebook.com/v21.0/${igAccountId}/media`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image_url: media_url,
            caption: content,
            access_token: pageToken,
          }),
        }
      );
      const containerData = await containerResp.json();
      if (containerData.error) throw new Error(`Instagram API: ${containerData.error.message}`);

      // Step 2: Publish
      const publishResp = await fetch(
        `https://graph.facebook.com/v21.0/${igAccountId}/media_publish`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            creation_id: containerData.id,
            access_token: pageToken,
          }),
        }
      );
      const publishData = await publishResp.json();
      if (publishData.error) throw new Error(`Instagram publish: ${publishData.error.message}`);
      platformPostId = publishData.id;
    }

    // Log the post
    const serviceSupabase = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    await serviceSupabase.from("social_posts").insert({
      user_id: user.id,
      connection_id,
      platform,
      content,
      media_urls: media_url ? [media_url] : [],
      platform_post_id: platformPostId,
      status: "published",
      published_at: new Date().toISOString(),
    });

    return new Response(JSON.stringify({ success: true, post_id: platformPostId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Social post error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
