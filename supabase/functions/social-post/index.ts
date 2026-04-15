import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { hmac } from "https://deno.land/x/hmac@v2.0.1/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function percentEncode(str: string): string {
  return encodeURIComponent(str)
    .replace(/!/g, "%21")
    .replace(/\*/g, "%2A")
    .replace(/'/g, "%27")
    .replace(/\(/g, "%28")
    .replace(/\)/g, "%29");
}

function generateOAuthSignature(
  method: string,
  url: string,
  params: Record<string, string>,
  consumerSecret: string,
  tokenSecret: string
): string {
  const sortedParams = Object.keys(params)
    .sort()
    .map((k) => `${percentEncode(k)}=${percentEncode(params[k])}`)
    .join("&");

  const baseString = `${method.toUpperCase()}&${percentEncode(url)}&${percentEncode(sortedParams)}`;
  const signingKey = `${percentEncode(consumerSecret)}&${percentEncode(tokenSecret)}`;

  const hash = hmac("sha1", signingKey, baseString, "utf8", "base64") as string;
  return hash;
}

function buildOAuthHeader(params: Record<string, string>): string {
  return (
    "OAuth " +
    Object.keys(params)
      .sort()
      .map((k) => `${percentEncode(k)}="${percentEncode(params[k])}"`)
      .join(", ")
  );
}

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

    // For Twitter/X, we use app-level credentials (not per-user OAuth)
    if (platform === "twitter" || platform === "x") {
      const result = await postToTwitter(content);
      
      // Log the post
      const serviceSupabase = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      await serviceSupabase.from("social_posts").insert({
        user_id: user.id,
        connection_id: connection_id || null,
        platform: "twitter",
        content,
        media_urls: media_url ? [media_url] : [],
        platform_post_id: result.post_id || null,
        status: "published",
        published_at: new Date().toISOString(),
      });

      return new Response(JSON.stringify({ success: true, post_id: result.post_id, url: result.url }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get the connection for Facebook/Instagram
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

async function postToTwitter(content: string): Promise<{ success: boolean; post_id?: string; url?: string; error?: string }> {
  const consumerKey = Deno.env.get("TWITTER_CONSUMER_KEY");
  const consumerSecret = Deno.env.get("TWITTER_CONSUMER_SECRET");
  const accessToken = Deno.env.get("TWITTER_ACCESS_TOKEN");
  const accessTokenSecret = Deno.env.get("TWITTER_ACCESS_TOKEN_SECRET");

  if (!consumerKey || !consumerSecret || !accessToken || !accessTokenSecret) {
    throw new Error("Twitter API credentials not configured");
  }

  const url = "https://api.x.com/2/tweets";
  const method = "POST";
  const nonce = crypto.randomUUID().replace(/-/g, "");
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const oauthParams: Record<string, string> = {
    oauth_consumer_key: consumerKey,
    oauth_nonce: nonce,
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: timestamp,
    oauth_token: accessToken,
    oauth_version: "1.0",
  };

  // Do NOT include POST body params in signature for JSON requests
  const signature = generateOAuthSignature(method, url, oauthParams, consumerSecret, accessTokenSecret);
  oauthParams.oauth_signature = signature;

  const authHeaderValue = buildOAuthHeader(oauthParams);

  const resp = await fetch(url, {
    method,
    headers: {
      Authorization: authHeaderValue,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text: content }),
  });

  const data = await resp.json();

  if (!resp.ok) {
    console.error("Twitter API error:", JSON.stringify(data));
    throw new Error(`Twitter API error [${resp.status}]: ${data.detail || data.title || JSON.stringify(data)}`);
  }

  const tweetId = data.data?.id;
  return {
    success: true,
    post_id: tweetId,
    url: tweetId ? `https://x.com/i/web/status/${tweetId}` : undefined,
  };
}
