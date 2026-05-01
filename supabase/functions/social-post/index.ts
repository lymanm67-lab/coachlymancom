import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { encode as base64Encode } from "https://deno.land/std@0.168.0/encoding/base64.ts";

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

async function hmacSha1(key: string, data: string): Promise<string> {
  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(data));
  return base64Encode(new Uint8Array(signature));
}

async function generateOAuthSignature(
  method: string,
  url: string,
  params: Record<string, string>,
  consumerSecret: string,
  tokenSecret: string
): Promise<string> {
  const sortedParams = Object.keys(params)
    .sort()
    .map((k) => `${percentEncode(k)}=${percentEncode(params[k])}`)
    .join("&");

  const baseString = `${method.toUpperCase()}&${percentEncode(url)}&${percentEncode(sortedParams)}`;
  const signingKey = `${percentEncode(consumerSecret)}&${percentEncode(tokenSecret)}`;

  return await hmacSha1(signingKey, baseString);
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

    // For Twitter/X, use app-level credentials
    if (platform === "twitter" || platform === "x") {
      const result = await postToTwitter(content);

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

    // For LinkedIn, use connection-based OAuth
    if (platform === "linkedin") {
      const { organization_urn } = (await req.clone().json().catch(() => ({}))) as { organization_urn?: string };

      const { data: connection, error: connError } = await supabase
        .from("social_connections")
        .select("*")
        .eq("id", connection_id)
        .eq("user_id", user.id)
        .eq("is_active", true)
        .single();

      if (connError || !connection) throw new Error("No active LinkedIn connection found");

      const linkedinSub = connection.platform_user_id;
      const accessToken = connection.access_token;
      // If organization_urn is provided (e.g. "urn:li:organization:12345"), post as company page
      const author = organization_urn && organization_urn.startsWith("urn:li:organization:")
        ? organization_urn
        : `urn:li:person:${linkedinSub}`;

      const liResp = await fetch("https://api.linkedin.com/v2/ugcPosts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          "X-Restli-Protocol-Version": "2.0.0",
        },
        body: JSON.stringify({
          author: `urn:li:person:${linkedinSub}`,
          lifecycleState: "PUBLISHED",
          specificContent: {
            "com.linkedin.ugc.ShareContent": {
              shareCommentary: { text: content },
              shareMediaCategory: "NONE",
            },
          },
          visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
        }),
      });

      const liData = await liResp.json();
      if (!liResp.ok) throw new Error(`LinkedIn API error [${liResp.status}]: ${JSON.stringify(liData)}`);

      const postId = liData.id;
      const serviceSupabase = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      await serviceSupabase.from("social_posts").insert({
        user_id: user.id,
        connection_id,
        platform: "linkedin",
        content,
        media_urls: media_url ? [media_url] : [],
        platform_post_id: postId || null,
        status: "published",
        published_at: new Date().toISOString(),
      });

      return new Response(JSON.stringify({ success: true, post_id: postId, url: postId ? `https://www.linkedin.com/feed/update/${postId}` : undefined }), {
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
          body: JSON.stringify({ image_url: media_url, caption: content, access_token: pageToken }),
        }
      );
      const containerData = await containerResp.json();
      if (containerData.error) throw new Error(`Instagram API: ${containerData.error.message}`);

      const publishResp = await fetch(
        `https://graph.facebook.com/v21.0/${igAccountId}/media_publish`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ creation_id: containerData.id, access_token: pageToken }),
        }
      );
      const publishData = await publishResp.json();
      if (publishData.error) throw new Error(`Instagram publish: ${publishData.error.message}`);
      platformPostId = publishData.id;
    }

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

async function postToTwitter(content: string): Promise<{ success: boolean; post_id?: string; url?: string }> {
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

  const signature = await generateOAuthSignature(method, url, oauthParams, consumerSecret, accessTokenSecret);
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
