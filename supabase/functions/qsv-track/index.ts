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

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

async function sendNotification(opts: {
  to: string;
  videoTitle: string;
  slug: string;
  recipient: string | null;
  watchedPct: number;
  ctaClicked: boolean;
}) {
  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  if (!lovableKey || !resendKey) return;

  const reason = opts.ctaClicked
    ? "clicked your call to action"
    : `watched ${Math.round(opts.watchedPct)}% of your video`;
  const who = opts.recipient || "Someone";
  const subject = `${who} ${reason}: ${opts.videoTitle}`;

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:540px">
      <h2 style="color:#0f172a">${who} engaged with your Quick Send video</h2>
      <p><strong>${opts.videoTitle}</strong></p>
      <p>${opts.ctaClicked ? "🎯 They clicked your CTA." : `📹 They watched ${Math.round(opts.watchedPct)}% so far.`}</p>
      <p><a href="https://www.coachlyman.com/v/${opts.slug}" style="background:#3b82f6;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">View video</a></p>
      <p style="color:#64748b;font-size:12px">Manage notifications in Quick Send Studio.</p>
    </div>
  `;

  try {
    await fetch(`${GATEWAY_URL}/emails`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": resendKey,
      },
      body: JSON.stringify({
        from: "Quick Send <notify@coachlyman.com>",
        to: [opts.to],
        subject,
        html,
      }),
    });
  } catch (e) {
    console.warn("notify failed", e);
  }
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
      .select("id, title, owner_id, view_count, unique_view_count")
      .eq("slug", slug)
      .maybeSingle();
    if (vErr || !video) return json({ error: "video not found" }, 404);

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "0.0.0.0";
    const country = req.headers.get("x-vercel-ip-country") ?? req.headers.get("cf-ipcountry") ?? null;
    const ua = req.headers.get("user-agent") ?? null;
    const ipHash = await sha256(ip + "|" + viewerToken);

    const { data: existing } = await supabase
      .from("quick_send_views")
      .select("id, watch_seconds, cta_clicked, notified_at")
      .eq("video_id", video.id)
      .eq("viewer_token", viewerToken)
      .maybeSingle();

    let isNewViewer = false;
    let viewRowId: string | null = null;
    let alreadyNotified = false;

    if (existing) {
      viewRowId = existing.id;
      alreadyNotified = !!existing.notified_at && !ctaClicked;
      await supabase.from("quick_send_views").update({
        watch_seconds: Math.max(existing.watch_seconds, watchSeconds),
        watched_pct: watchedPct,
        cta_clicked: existing.cta_clicked || ctaClicked,
        email_hint: emailHint,
        updated_at: new Date().toISOString(),
      }).eq("id", existing.id);
    } else {
      isNewViewer = true;
      const { data: ins } = await supabase.from("quick_send_views").insert({
        video_id: video.id,
        viewer_token: viewerToken,
        email_hint: emailHint,
        ip_hash: ipHash,
        user_agent: ua,
        country,
        watch_seconds: watchSeconds,
        watched_pct: watchedPct,
        cta_clicked: ctaClicked,
      }).select("id").single();
      viewRowId = ins?.id ?? null;
    }

    if (isNewViewer) {
      await supabase.from("quick_send_videos").update({
        view_count: (video.view_count ?? 0) + 1,
        unique_view_count: (video.unique_view_count ?? 0) + 1,
      }).eq("id", video.id);
    }

    // Notification logic
    if (!alreadyNotified && viewRowId) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("qsv_notify_threshold")
        .eq("user_id", video.owner_id)
        .maybeSingle();
      const threshold = profile?.qsv_notify_threshold ?? "cta_only";

      const shouldNotify =
        threshold !== "off" &&
        (
          (threshold === "any" && isNewViewer) ||
          (threshold === "half" && watchedPct >= 50) ||
          (threshold === "cta_only" && ctaClicked)
        );

      if (shouldNotify) {
        const { data: ownerAuth } = await supabase.auth.admin.getUserById(video.owner_id);
        const ownerEmail = ownerAuth?.user?.email;
        if (ownerEmail) {
          await sendNotification({
            to: ownerEmail,
            videoTitle: video.title,
            slug,
            recipient: emailHint,
            watchedPct,
            ctaClicked,
          });
          await supabase.from("quick_send_views")
            .update({ notified_at: new Date().toISOString() })
            .eq("id", viewRowId);
        }
      }
    }

    return json({ ok: true });
  } catch (e) {
    console.error("qsv-track error", e);
    return json({ error: String(e) }, 500);
  }
});
