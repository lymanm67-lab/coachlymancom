import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const slug: string | undefined = body.slug;
    const viewerToken: string | undefined = body.viewer_token;
    const emailHint: string | null = body.email_hint ?? null;
    const watchSeconds: number = Number(body.watch_seconds ?? 0);
    const watchedPct: number = Number(body.watched_pct ?? 0);
    const ctaClicked: boolean = !!body.cta_clicked;

    if (!slug || !viewerToken) return json({ error: "slug and viewer_token required" }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: video, error: vErr } = await supabase
      .from("quick_send_videos")
      .select("id, view_count, unique_view_count")
      .eq("slug", slug)
      .maybeSingle();
    if (vErr || !video) return json({ error: "video not found" }, 404);

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "0.0.0.0";
    const country = req.headers.get("x-vercel-ip-country") ?? req.headers.get("cf-ipcountry") ?? null;
    const ua = req.headers.get("user-agent") ?? null;
    const ipHash = await sha256(ip + "|" + viewerToken);

    // Find existing row for this viewer_token + video
    const { data: existing } = await supabase
      .from("quick_send_views")
      .select("id, watch_seconds, cta_clicked")
      .eq("video_id", video.id)
      .eq("viewer_token", viewerToken)
      .maybeSingle();

    let isNewViewer = false;
    if (existing) {
      await supabase.from("quick_send_views").update({
        watch_seconds: Math.max(existing.watch_seconds, watchSeconds),
        watched_pct: watchedPct,
        cta_clicked: existing.cta_clicked || ctaClicked,
        email_hint: emailHint,
        updated_at: new Date().toISOString(),
      }).eq("id", existing.id);
    } else {
      isNewViewer = true;
      await supabase.from("quick_send_views").insert({
        video_id: video.id,
        viewer_token: viewerToken,
        email_hint: emailHint,
        ip_hash: ipHash,
        user_agent: ua,
        country,
        watch_seconds: watchSeconds,
        watched_pct: watchedPct,
        cta_clicked: ctaClicked,
      });
    }

    // Increment counters on first event of this viewer
    if (isNewViewer) {
      await supabase.from("quick_send_videos").update({
        view_count: (video.view_count ?? 0) + 1,
        unique_view_count: (video.unique_view_count ?? 0) + 1,
      }).eq("id", video.id);
    }

    return json({ ok: true });
  } catch (e) {
    console.error("qsv-track error", e);
    return json({ error: String(e) }, 500);
  }
});
