import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function postToMastodon(content: string): Promise<{ success: boolean; url?: string; error?: string }> {
  const token = Deno.env.get("MASTODON_ACCESS_TOKEN");
  if (!token) return { success: false, error: "MASTODON_ACCESS_TOKEN not configured" };

  const instanceUrl = "https://mastodon.social"; // default instance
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

  const res = await fetch(`https://graph.facebook.com/v19.0/${pageId}/feed`, {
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
  // Instagram Graph API requires an image — text-only posts aren't supported.
  // This will create a "caption-only" container which needs a media URL.
  const token = Deno.env.get("FACEBOOK_PAGE_ACCESS_TOKEN");
  const igUserId = Deno.env.get("INSTAGRAM_BUSINESS_ACCOUNT_ID");
  if (!token || !igUserId) return { success: false, error: "INSTAGRAM_BUSINESS_ACCOUNT_ID or FACEBOOK_PAGE_ACCESS_TOKEN not configured" };

  // Instagram requires an image_url for feed posts — skip if no media
  return { success: false, error: "Instagram auto-posting requires an image. Save as draft and post manually, or attach media." };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const body = await req.json().catch(() => ({}));
    const { post_id, mode } = body; // mode: "single" | "scheduled"

    if (mode === "scheduled") {
      // Cron mode: find all posts with scheduled_for <= now and status = 'scheduled'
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

    // Single post mode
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
