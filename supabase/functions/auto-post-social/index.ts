import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { encode as base64Encode } from "https://deno.land/std@0.168.0/encoding/base64.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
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

async function postToTwitter(content: string): Promise<{ success: boolean; url?: string; error?: string }> {
  const consumerKey = Deno.env.get("TWITTER_CONSUMER_KEY");
  const consumerSecret = Deno.env.get("TWITTER_CONSUMER_SECRET");
  const accessToken = Deno.env.get("TWITTER_ACCESS_TOKEN");
  const accessTokenSecret = Deno.env.get("TWITTER_ACCESS_TOKEN_SECRET");

  if (!consumerKey || !consumerSecret || !accessToken || !accessTokenSecret) {
    return { success: false, error: "Twitter API credentials not configured" };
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

  if (!resp.ok) {
    const body = await resp.text();
    return { success: false, error: `Twitter API error [${resp.status}]: ${body}` };
  }

  const data = await resp.json();
  const tweetId = data.data?.id;
  return { success: true, url: tweetId ? `https://x.com/i/web/status/${tweetId}` : undefined };
}

async function postToMastodon(content: string): Promise<{ success: boolean; url?: string; error?: string }> {
  const token = Deno.env.get("MASTODON_ACCESS_TOKEN");
  if (!token) return { success: false, error: "MASTODON_ACCESS_TOKEN not configured" };

  const instanceUrl = "https://mastodon.social";
  const res = await fetch(`${instanceUrl}/api/v1/statuses`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status: content }),
  });

  if (!res.ok) {
    const body = await res.text();
    return { success: false, error: `Mastodon API error [${res.status}]: ${body}` };
  }

  const data = await res.json();
  return { success: true, url: data.url };
}

async function postToFacebook(content: string): Promise<{ success: boolean; url?: string; error?: string }> {
  const pageToken = Deno.env.get("FACEBOOK_PAGE_ACCESS_TOKEN");
  const pageId = Deno.env.get("FACEBOOK_PAGE_ID");
  if (!pageToken || !pageId) return { success: false, error: "FACEBOOK_PAGE_ACCESS_TOKEN or FACEBOOK_PAGE_ID not configured" };

  const res = await fetch(`https://graph.facebook.com/v21.0/${pageId}/feed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: content, access_token: pageToken }),
  });

  if (!res.ok) {
    const body = await res.text();
    return { success: false, error: `Facebook API error [${res.status}]: ${body}` };
  }

  const data = await res.json();
  return { success: true, url: `https://facebook.com/${data.id}` };
}

async function postToInstagram(content: string): Promise<{ success: boolean; url?: string; error?: string }> {
  const token = Deno.env.get("FACEBOOK_PAGE_ACCESS_TOKEN");
  const igUserId = Deno.env.get("INSTAGRAM_BUSINESS_ACCOUNT_ID");
  if (!token || !igUserId) return { success: false, error: "INSTAGRAM_BUSINESS_ACCOUNT_ID or FACEBOOK_PAGE_ACCESS_TOKEN not configured" };
  return { success: false, error: "Instagram auto-posting requires an image. Save as draft and post manually, or attach media." };
}

async function postToLinkedIn(content: string): Promise<{ success: boolean; url?: string; error?: string }> {
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, serviceKey);

  // Get any active LinkedIn connection
  const { data: conn } = await supabase
    .from("social_connections")
    .select("*")
    .eq("platform", "linkedin")
    .eq("is_active", true)
    .limit(1)
    .single();

  if (!conn) return { success: false, error: "No active LinkedIn connection found. Connect LinkedIn in Social Integrations first." };

  const linkedinSub = conn.platform_user_id;
  const accessToken = conn.access_token;

  const res = await fetch("https://api.linkedin.com/v2/ugcPosts", {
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

  if (!res.ok) {
    const body = await res.text();
    return { success: false, error: `LinkedIn API error [${res.status}]: ${body}` };
  }

  const data = await res.json();
  const postId = data.id;
  return { success: true, url: postId ? `https://www.linkedin.com/feed/update/${postId}` : undefined };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // AuthN/AuthZ: allow internal cron via x-internal-secret, otherwise require admin JWT
    const providedSecret = req.headers.get("x-internal-secret") ?? "";
    const isInternal = serviceKey.length > 0 && providedSecret === serviceKey;
    if (!isInternal) {
      const authHeader = req.headers.get("Authorization") ?? "";
      const token = authHeader.replace("Bearer ", "");
      if (!token) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY") ?? "");
      const { data: userData } = await anonClient.auth.getUser(token);
      if (!userData.user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data: roles } = await supabase
        .from("user_roles").select("role")
        .eq("user_id", userData.user.id).eq("role", "admin");
      if (!roles || roles.length === 0) {
        return new Response(JSON.stringify({ error: "Forbidden" }), {
          status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const body = await req.json().catch(() => ({}));
    const { post_id, mode } = body;

    if (mode === "scheduled") {
      const { data: duePosts, error: fetchErr } = await supabase
        .from("social_media_posts")
        .select("*")
        .eq("status", "scheduled")
        .lte("scheduled_for", new Date().toISOString())
        .limit(50);

      if (fetchErr) throw fetchErr;

      const results = [];
      for (const post of duePosts || []) {
        const result = await publishPost(supabase, post);
        results.push(result);
      }
      return new Response(JSON.stringify({ processed: results.length, results }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!post_id) throw new Error("post_id is required");

    const { data: post, error: postErr } = await supabase
      .from("social_media_posts")
      .select("*")
      .eq("id", post_id)
      .single();

    if (postErr || !post) throw new Error("Post not found");

    const result = await publishPost(supabase, post);
    const status = result.success ? 200 : 400;

    return new Response(JSON.stringify(result), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("auto-post-social error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function publishPost(supabase: any, post: any) {
  let result: { success: boolean; url?: string; error?: string };

  switch (post.platform) {
    case "mastodon":
      result = await postToMastodon(post.content);
      break;
    case "facebook":
      result = await postToFacebook(post.content);
      break;
    case "instagram":
      result = await postToInstagram(post.content);
      break;
    case "twitter":
    case "x":
      result = await postToTwitter(post.content);
      break;
    case "linkedin":
      result = await postToLinkedIn(post.content);
      break;
    default:
      result = { success: false, error: `Auto-posting not supported for ${post.platform}. Copy and paste manually.` };
  }

  if (result.success) {
    await supabase
      .from("social_media_posts")
      .update({ status: "posted", posted_at: new Date().toISOString() })
      .eq("id", post.id);
  }

  return { post_id: post.id, platform: post.platform, ...result };
}
