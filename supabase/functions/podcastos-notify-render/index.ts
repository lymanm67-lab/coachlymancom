// Emails the signed-in admin when their PodcastOS render queue finishes.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c));

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (!user?.email) return json({ error: "Unauthorized" }, 401);

    const body = await req.json().catch(() => ({}));
    const title = String(body.title || "Your episode").slice(0, 200);
    const files = Array.isArray(body.files) ? body.files.map((f: unknown) => String(f).slice(0, 200)).slice(0, 20) : [];
    const link = String(body.link || "https://www.coachlyman.com/podcastos").slice(0, 500);

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) return json({ error: "Email is not configured" }, 500);

    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
        <h2 style="margin:0 0 12px">Renders finished: ${esc(title)}</h2>
        <p>All queued renders for this episode are complete. You can move to the Publish tab now.</p>
        ${files.length ? `<ul>${files.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
        <p style="margin:20px 0">
          <a href="${esc(link)}" style="background:#0f172a;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none">Open PodcastOS Studio</a>
        </p>
        <p style="color:#64748b;font-size:12px">PodcastOS Studio</p>
      </div>`;

    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "PodcastOS Studio <hello@coachlyman.com>",
        to: [user.email],
        subject: `Renders finished: ${title}`,
        html,
        reply_to: "info@focuseddriven.com",
      }),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      console.error("resend failed", resp.status, JSON.stringify(data));
      return json({ error: data?.message || `Resend ${resp.status}` }, 502);
    }
    return json({ ok: true, id: data?.id, to: user.email });
  } catch (e) {
    console.error("podcastos-notify-render failed", e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
