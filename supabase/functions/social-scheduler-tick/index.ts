// Cron-invoked worker. Runs every 5 minutes. Picks scheduled posts that are due
// and publishes them via Meta Graph (FB/IG) or LinkedIn UGC API.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Post = {
  id: string;
  user_id: string;
  connection_id: string | null;
  platform: string;
  content: string;
  media_urls: string[] | null;
  scheduled_for: string;
  metadata_json: Record<string, unknown> | null;
};

type Connection = {
  id: string;
  platform: string;
  platform_user_id: string | null;
  access_token: string;
  page_id: string | null;
  page_access_token: string | null;
  metadata_json: Record<string, unknown> | null;
};

async function publishOne(svc: ReturnType<typeof createClient>, post: Post): Promise<{ ok: true; platform_post_id: string | null } | { ok: false; error: string }> {
  try {
    if (!post.connection_id) return { ok: false, error: "missing connection_id" };

    const { data: conn, error: connErr } = await svc
      .from("social_connections")
      .select("*")
      .eq("id", post.connection_id)
      .eq("is_active", true)
      .maybeSingle();

    if (connErr || !conn) return { ok: false, error: `connection not found: ${connErr?.message ?? "missing"}` };
    const c = conn as unknown as Connection;
    const media = post.media_urls?.[0];

    if (post.platform === "facebook") {
      if (!c.page_id || !c.page_access_token) return { ok: false, error: "facebook page not connected" };
      const endpoint = media
        ? `https://graph.facebook.com/v21.0/${c.page_id}/photos`
        : `https://graph.facebook.com/v21.0/${c.page_id}/feed`;
      const body = media
        ? { url: media, caption: post.content, access_token: c.page_access_token }
        : { message: post.content, access_token: c.page_access_token };
      const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json();
      if (j.error) return { ok: false, error: `facebook: ${j.error.message}` };
      return { ok: true, platform_post_id: j.id ?? j.post_id ?? null };
    }

    if (post.platform === "instagram") {
      const igId = (c.metadata_json as { ig_business_account_id?: string } | null)?.ig_business_account_id;
      if (!igId || !c.page_access_token) return { ok: false, error: "instagram business account not linked" };
      if (!media) return { ok: false, error: "instagram requires an image" };
      const cr = await fetch(`https://graph.facebook.com/v21.0/${igId}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_url: media, caption: post.content, access_token: c.page_access_token }),
      });
      const cj = await cr.json();
      if (cj.error) return { ok: false, error: `instagram container: ${cj.error.message}` };
      const pr = await fetch(`https://graph.facebook.com/v21.0/${igId}/media_publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creation_id: cj.id, access_token: c.page_access_token }),
      });
      const pj = await pr.json();
      if (pj.error) return { ok: false, error: `instagram publish: ${pj.error.message}` };
      return { ok: true, platform_post_id: pj.id ?? null };
    }

    if (post.platform === "linkedin") {
      const orgUrn = (post.metadata_json as { organization_urn?: string } | null)?.organization_urn;
      const author = orgUrn?.startsWith("urn:li:organization:") ? orgUrn : `urn:li:person:${c.platform_user_id}`;
      const r = await fetch("https://api.linkedin.com/v2/ugcPosts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${c.access_token}`,
          "Content-Type": "application/json",
          "X-Restli-Protocol-Version": "2.0.0",
        },
        body: JSON.stringify({
          author,
          lifecycleState: "PUBLISHED",
          specificContent: {
            "com.linkedin.ugc.ShareContent": {
              shareCommentary: { text: post.content },
              shareMediaCategory: "NONE",
            },
          },
          visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
        }),
      });
      const j = await r.json();
      if (!r.ok) return { ok: false, error: `linkedin [${r.status}]: ${JSON.stringify(j).slice(0, 300)}` };
      return { ok: true, platform_post_id: j.id ?? null };
    }

    return { ok: false, error: `platform not supported by scheduler: ${post.platform}` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "unknown" };
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const svc = createClient(SUPABASE_URL, SERVICE_ROLE);

  // Optional: post_id in body forces immediate publish of one row (used by "Post now")
  let force_post_id: string | null = null;
  let force_user_id: string | null = null;
  try {
    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      force_post_id = typeof body?.post_id === "string" ? body.post_id : null;
      // For "post now" we need to verify user ownership via JWT
      if (force_post_id) {
        const auth = req.headers.get("Authorization");
        if (!auth) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
        const { data: { user } } = await userClient.auth.getUser();
        if (!user) return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        force_user_id = user.id;
      }
    }
  } catch { /* ignore */ }

  const nowIso = new Date().toISOString();
  // Approval gate: never publish rows awaiting or denied client approval.
  const APPROVAL_BLOCKED = "(pending_approval,changes_requested,rejected)";
  let query = svc.from("social_posts")
    .select("id,user_id,connection_id,platform,content,media_urls,scheduled_for,metadata_json,status,approval_status")
    .in("status", ["scheduled"])
    .lte("scheduled_for", nowIso)
    .or(`approval_status.is.null,approval_status.not.in.${APPROVAL_BLOCKED}`)
    .limit(25);

  if (force_post_id) {
    query = svc.from("social_posts")
      .select("id,user_id,connection_id,platform,content,media_urls,scheduled_for,metadata_json,status,approval_status")
      .eq("id", force_post_id)
      .eq("user_id", force_user_id!)
      .in("status", ["scheduled", "draft"])
      .or(`approval_status.is.null,approval_status.not.in.${APPROVAL_BLOCKED}`)
      .limit(1);
  }


  const { data: due, error: dueErr } = await query;
  if (dueErr) {
    return new Response(JSON.stringify({ error: dueErr.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const results: Array<{ id: string; ok: boolean; error?: string; platform_post_id?: string | null }> = [];
  for (const row of due ?? []) {
    const post = row as unknown as Post;
    // Atomically claim the row to avoid double-publish
    const { data: claimed, error: claimErr } = await svc
      .from("social_posts")
      .update({ status: "publishing", updated_at: new Date().toISOString() })
      .eq("id", post.id)
      .in("status", ["scheduled", "draft"])
      .select("id")
      .maybeSingle();
    if (claimErr || !claimed) {
      results.push({ id: post.id, ok: false, error: "could not claim row" });
      continue;
    }

    const res = await publishOne(svc, post);
    if (res.ok) {
      await svc.from("social_posts").update({
        status: "published",
        platform_post_id: res.platform_post_id,
        published_at: new Date().toISOString(),
        error_message: null,
        updated_at: new Date().toISOString(),
      }).eq("id", post.id);
      results.push({ id: post.id, ok: true, platform_post_id: res.platform_post_id });
    } else {
      await svc.from("social_posts").update({
        status: "failed",
        error_message: res.error.slice(0, 1000),
        updated_at: new Date().toISOString(),
      }).eq("id", post.id);
      results.push({ id: post.id, ok: false, error: res.error });
    }
  }

  return new Response(JSON.stringify({ processed: results.length, results }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
