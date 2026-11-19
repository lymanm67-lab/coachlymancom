import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { token } = await req.json().catch(() => ({}));
    if (typeof token !== "string" || !/^[a-f0-9]{36}$/.test(token)) return json({ error: "Invalid link" }, 400);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: r } = await db.from("webinar_registrants")
      .select("id,name,session_start,joined_at,webinars(title,presenter,description,video_path,duration_minutes,replay_hours,offer_title,offer_url,offer_at_minute,published)")
      .eq("room_token", token).maybeSingle();
    const w = (r as any)?.webinars;
    if (!r || !w?.published) return json({ error: "Not found" }, 404);
    const end = new Date(r.session_start).getTime() + (w.duration_minutes * 60 + w.replay_hours * 3600) * 1000;
    const started = Date.now() >= new Date(r.session_start).getTime() - 5 * 60_000;
    let video_url: string | null = null;
    if (w.video_path && started && Date.now() < end) {
      const { data } = await db.storage.from("webinar-videos").createSignedUrl(w.video_path, 4 * 3600);
      video_url = data?.signedUrl ?? null;
      if (!r.joined_at) await db.from("webinar_registrants").update({ joined_at: new Date().toISOString() }).eq("id", r.id);
    }
    const { count } = await db.from("webinar_registrants").select("id", { count: "exact", head: true })
      .eq("session_start", r.session_start).not("joined_at", "is", null);
    return json({
      first_name: String(r.name).split(" ")[0], session_start: r.session_start, server_now: new Date().toISOString(),
      title: w.title, presenter: w.presenter, description: w.description, duration_minutes: w.duration_minutes,
      replay_hours: w.replay_hours, video_url, attendees: count ?? 0,
      offer: w.offer_url ? { title: w.offer_title, url: w.offer_url, at_minute: w.offer_at_minute ?? 0 } : null,
    });
  } catch (_e) {
    return json({ error: "Server error" }, 500);
  }
});
