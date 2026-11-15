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


async function oauth1Header(method: string, url: string, signedParams: Record<string, string> = {}): Promise<string | null> {
  const consumerKey = Deno.env.get("TWITTER_CONSUMER_KEY");
  const consumerSecret = Deno.env.get("TWITTER_CONSUMER_SECRET");
  const accessToken = Deno.env.get("TWITTER_ACCESS_TOKEN");
  const accessTokenSecret = Deno.env.get("TWITTER_ACCESS_TOKEN_SECRET");
  if (!consumerKey || !consumerSecret || !accessToken || !accessTokenSecret) return null;
  const oauthParams: Record<string, string> = {
    oauth_consumer_key: consumerKey,
    oauth_nonce: crypto.randomUUID().replace(/-/g, ""),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: accessToken,
    oauth_version: "1.0",
  };
  oauthParams.oauth_signature = await generateOAuthSignature(
    method, url, { ...oauthParams, ...signedParams }, consumerSecret, accessTokenSecret,
  );
  return buildOAuthHeader(oauthParams);
}

const X_UPLOAD = "https://upload.x.com/1.1/media/upload.json";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Native X video upload (INIT, APPEND chunks, FINALIZE, STATUS). Returns media_id. */
async function uploadVideoToX(bytes: Uint8Array, mime: string): Promise<string> {
  const form = async (params: Record<string, string>) => {
    const auth = await oauth1Header("POST", X_UPLOAD, params);
    if (!auth) throw new Error("Twitter API credentials not configured");
    const r = await fetch(X_UPLOAD, {
      method: "POST",
      headers: { Authorization: auth, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(params).toString(),
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`X media ${params.command} [${r.status}]: ${t}`);
    return t ? JSON.parse(t) : {};
  };

  const init = await form({
    command: "INIT", total_bytes: String(bytes.length), media_type: mime, media_category: "tweet_video",
  });
  const mediaId: string = init.media_id_string;
  if (!mediaId) throw new Error(`X media INIT returned no id: ${JSON.stringify(init)}`);

  const CHUNK = 4 * 1024 * 1024;
  for (let i = 0, seg = 0; i < bytes.length; i += CHUNK, seg++) {
    const fd = new FormData();
    fd.append("command", "APPEND");
    fd.append("media_id", mediaId);
    fd.append("segment_index", String(seg));
    fd.append("media", new Blob([bytes.slice(i, i + CHUNK)], { type: mime }), "video.mp4");
    const auth = await oauth1Header("POST", X_UPLOAD); // multipart fields are not signed
    const r = await fetch(X_UPLOAD, { method: "POST", headers: { Authorization: auth! }, body: fd });
    if (!r.ok) throw new Error(`X media APPEND ${seg} [${r.status}]: ${await r.text()}`);
  }

  let info = (await form({ command: "FINALIZE", media_id: mediaId })).processing_info;
  for (let tries = 0; info && info.state !== "succeeded" && tries < 40; tries++) {
    if (info.state === "failed") throw new Error(`X video processing failed: ${JSON.stringify(info.error ?? info)}`);
    await sleep(Math.max(1, Math.min(info.check_after_secs ?? 3, 10)) * 1000);
    const q = { command: "STATUS", media_id: mediaId };
    const auth = await oauth1Header("GET", X_UPLOAD, q);
    const r = await fetch(`${X_UPLOAD}?${new URLSearchParams(q)}`, { headers: { Authorization: auth! } });
    const t = await r.text();
    if (!r.ok) throw new Error(`X media STATUS [${r.status}]: ${t}`);
    info = JSON.parse(t).processing_info;
  }
  if (info && info.state !== "succeeded") throw new Error("X video is still processing; try again in a minute");
  return mediaId;
}

/** Native Mastodon video upload; waits until processing finishes. Returns media id. */
async function uploadVideoToMastodon(bytes: Uint8Array, mime: string, token: string): Promise<string> {
  const fd = new FormData();
  fd.append("file", new Blob([bytes], { type: mime }), "video.mp4");
  const r = await fetch("https://mastodon.social/api/v2/media", {
    method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd,
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`Mastodon media upload [${r.status}]: ${t}`);
  let media = JSON.parse(t);
  for (let tries = 0; !media.url && tries < 40; tries++) {
    await sleep(3000);
    const s = await fetch(`https://mastodon.social/api/v1/media/${media.id}`, { headers: { Authorization: `Bearer ${token}` } });
    if (s.status === 206) continue;
    if (!s.ok) throw new Error(`Mastodon media status [${s.status}]: ${await s.text()}`);
    media = await s.json();
  }
  if (!media.url) throw new Error("Mastodon video is still processing; try again in a minute");
  return media.id;
}

type Video = { bytes: Uint8Array; mime: string };

async function loadVideo(mediaUrls: unknown): Promise<Video | null> {
  const list = Array.isArray(mediaUrls) ? mediaUrls.filter((u): u is string => typeof u === "string") : [];
  const url = list.find((u) => /^https:\/\//.test(u) && /\.(mp4|mov|m4v)(\?|$)/i.test(u));
  if (!url) return null;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Could not download video [${r.status}]`);
  const bytes = new Uint8Array(await r.arrayBuffer());
  if (bytes.length > 200 * 1024 * 1024) throw new Error("Video is larger than 200 MB");
  const mime = /\.mov(\?|$)/i.test(url) ? "video/quicktime" : "video/mp4";
  return { bytes, mime };
}

async function postToTwitter(content: string, video?: Video | null): Promise<{ success: boolean; url?: string; error?: string }> {
  const consumerKey = Deno.env.get("TWITTER_CONSUMER_KEY");
  const consumerSecret = Deno.env.get("TWITTER_CONSUMER_SECRET");
  const accessToken = Deno.env.get("TWITTER_ACCESS_TOKEN");
  const accessTokenSecret = Deno.env.get("TWITTER_ACCESS_TOKEN_SECRET");

  if (!consumerKey || !consumerSecret || !accessToken || !accessTokenSecret) {
    return { success: false, error: "Twitter API credentials not configured" };
  }

  let mediaIds: string[] | undefined;
  if (video) {
    try { mediaIds = [await uploadVideoToX(video.bytes, video.mime)]; }
    catch (e) { return { success: false, error: (e as Error).message }; }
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
    body: JSON.stringify(mediaIds ? { text: content, media: { media_ids: mediaIds } } : { text: content }),
  });

  if (!resp.ok) {
    const body = await resp.text();
    return { success: false, error: `Twitter API error [${resp.status}]: ${body}` };
  }

  const data = await resp.json();
  const tweetId = data.data?.id;
  return { success: true, url: tweetId ? `https://x.com/i/web/status/${tweetId}` : undefined };
}

async function postToMastodon(content: string, video?: Video | null): Promise<{ success: boolean; url?: string; error?: string }> {
  const token = Deno.env.get("MASTODON_ACCESS_TOKEN");
  if (!token) return { success: false, error: "MASTODON_ACCESS_TOKEN not configured" };

  let mediaIds: string[] | undefined;
  if (video) {
    try { mediaIds = [await uploadVideoToMastodon(video.bytes, video.mime, token)]; }
    catch (e) { return { success: false, error: (e as Error).message }; }
  }

  const instanceUrl = "https://mastodon.social";
  const res = await fetch(`${instanceUrl}/api/v1/statuses`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(mediaIds ? { status: content, media_ids: mediaIds } : { status: content }),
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

  let video: Video | null = null;
  if (["mastodon", "twitter", "x"].includes(post.platform)) {
    try { video = await loadVideo(post.media_urls); }
    catch (e) { return { post_id: post.id, platform: post.platform, success: false, error: (e as Error).message }; }
  }

  switch (post.platform) {
    case "mastodon":
      result = await postToMastodon(post.content, video);
      break;
    case "facebook":
      result = await postToFacebook(post.content);
      break;
    case "instagram":
      result = await postToInstagram(post.content);
      break;
    case "twitter":
    case "x":
      result = await postToTwitter(post.content, video);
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
