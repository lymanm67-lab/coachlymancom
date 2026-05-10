// Public one-click endpoint to mark a cadence task complete from email links.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function page(title: string, body: string, color = "#0f172a"): Response {
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
  <body style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#f8fafc;margin:0;padding:40px 20px;color:#1a1a2e;">
    <div style="max-width:480px;margin:0 auto;background:#fff;border-radius:12px;padding:32px;box-shadow:0 6px 20px rgba(0,0,0,0.06);text-align:center;">
      <div style="width:56px;height:56px;border-radius:50%;background:${color};color:#fff;font-size:30px;line-height:56px;margin:0 auto 16px;">✓</div>
      <h1 style="font-size:20px;margin:0 0 8px;">${title}</h1>
      <p style="color:#555;margin:0 0 24px;">${body}</p>
      <a href="https://www.coachlyman.com/admin/dashboard" style="display:inline-block;background:#0f172a;color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-weight:600;font-size:14px;">Open Dashboard</a>
    </div>
  </body></html>`;
  return new Response(html, { headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get("token") || "";
    if (!UUID_RE.test(token)) {
      return page("Invalid link", "This completion link is malformed.", "#dc2626");
    }

    const supaUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supaUrl, serviceKey);

    const { data: task, error: fErr } = await supabase
      .from("content_cadence_tasks")
      .select("id, title, completed")
      .eq("complete_token", token)
      .maybeSingle();
    if (fErr) throw fErr;
    if (!task) return page("Link not found", "We couldn't find a task for this link.", "#dc2626");

    if (task.completed) {
      return page("Already done", `"${task.title}" is already marked complete.`, "#0f766e");
    }

    const { error: uErr } = await supabase
      .from("content_cadence_tasks")
      .update({ completed: true, completed_at: new Date().toISOString() })
      .eq("id", task.id);
    if (uErr) throw uErr;

    return page("Marked complete", `"${task.title}" is shipped. Nice work.`);
  } catch (err) {
    return page("Something went wrong", (err as Error).message, "#dc2626");
  }
});
