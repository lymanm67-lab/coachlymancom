import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MASTODON_INSTANCE = "https://mastodon.social";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const accessToken = Deno.env.get("MASTODON_ACCESS_TOKEN");
    if (!accessToken) {
      throw new Error("MASTODON_ACCESS_TOKEN is not configured");
    }

    // Verify admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing authorization");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) throw new Error("Unauthorized");

    const { data: hasAdmin } = await supabase.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });
    if (!hasAdmin) throw new Error("Admin access required");

    const { post_id } = await req.json();
    if (!post_id) throw new Error("Missing post_id");

    // Fetch the blog post
    const { data: post, error: postError } = await supabase
      .from("blog_posts")
      .select("title, slug, excerpt, social_caption, image_url")
      .eq("id", post_id)
      .single();

    if (postError || !post) throw new Error("Post not found");

    const canonicalUrl = `https://www.coachlyman.com/blog/${post.slug}`;
    
    // Build the toot text: social caption or excerpt + link
    const caption = post.social_caption || post.excerpt || post.title;
    const tootText = `${caption}\n\n🔗 ${canonicalUrl}`;

    // Post to Mastodon API
    const mastodonRes = await fetch(`${MASTODON_INSTANCE}/api/v1/statuses`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        status: tootText,
        visibility: "public",
      }),
    });

    if (!mastodonRes.ok) {
      const errBody = await mastodonRes.text();
      throw new Error(`Mastodon API error [${mastodonRes.status}]: ${errBody}`);
    }

    const toot = await mastodonRes.json();

    // Track syndication
    const serviceSupabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const { data: currentPost } = await serviceSupabase
      .from("blog_posts")
      .select("syndicated_to")
      .eq("id", post_id)
      .single();
    const existing = (currentPost?.syndicated_to as string[]) || [];
    if (!existing.includes("Mastodon")) {
      await serviceSupabase
        .from("blog_posts")
        .update({ syndicated_to: [...existing, "Mastodon"] })
        .eq("id", post_id);
    }

    return new Response(JSON.stringify({ success: true, url: toot.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("post-to-mastodon error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
