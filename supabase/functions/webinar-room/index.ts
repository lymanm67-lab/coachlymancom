// WebinarOS room: everything an attendee does, identified only by their private room token.
// load | sync (chat + poll totals) | chat | vote | ask (AI answer) | beat (watch time) | click (offer) | stop (reminders)
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { generateResponse } from "npm:@lovable.dev/ai-gateway@0.1.13";

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const AI_PER_DAY = 10;
const MODEL = "openai/gpt-6-astra";

async function sha256(t: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const displayName = (n: string) => { const p = String(n).trim().split(/\s+/); return (p[0] + (p[1] ? ` ${p[1][0]}.` : "")).slice(0, 40); };

async function visibleMoments(db: any, webinarId: string, liveSec: number, durSec: number) {
  const { data: moments } = await db.from("webinar_moments").select("id,at_second,kind,title,body,url,author,options,countdown_minutes")
    .eq("webinar_id", webinarId).order("at_second");
  // Offers and handouts reach the browser only once they've played.
  const played = liveSec >= durSec ? durSec : liveSec;
  return (moments ?? []).map((m: any) => (m.kind === "offer" || m.kind === "handout") && m.at_second > played
    ? { ...m, url: null, body: null, title: null, locked: true } : m);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json().catch(() => ({}));
    const { token } = body;
    const action = typeof body.action === "string" ? body.action : "load";
    if (typeof token !== "string" || !/^[a-f0-9]{36}$/.test(token)) return json({ error: "Invalid link" }, 400);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: r } = await db.from("webinar_registrants")
      .select("id,name,session_start,joined_at,watch_seconds,max_position,last_seen_at,ai_day,ai_count,reminders_stopped,webinar_id,webinars(id,title,presenter,description,video_path,duration_minutes,replay_hours,offer_title,offer_url,offer_at_minute,ai_notes,published)")
      .eq("room_token", token).maybeSingle();
    const w = (r as any)?.webinars;
    if (!r || !w?.published) return json({ error: "Not found" }, 404);
    const start = new Date(r.session_start).getTime();
    const durSec = w.duration_minutes * 60;
    const liveSec = Math.floor((Date.now() - start) / 1000);
    const end = start + (durSec + w.replay_hours * 3600) * 1000;

    if (action === "stop") {
      await db.from("webinar_registrants").update({ reminders_stopped: true }).eq("id", r.id);
      return json({ ok: true });
    }

    if (action === "beat") {
      if (liveSec < -300 || Date.now() > end) return json({ ok: false });
      const last = r.last_seen_at ? new Date(r.last_seen_at).getTime() : 0;
      const gap = Math.floor((Date.now() - last) / 1000);
      if (gap < 20) return json({ ok: true });
      const reported = Math.max(0, Math.min(durSec, Math.floor(Number(body.position) || 0)));
      const pos = liveSec >= 0 && liveSec < durSec ? Math.min(liveSec, reported || liveSec) : reported;
      await db.from("webinar_registrants").update({
        last_seen_at: new Date().toISOString(),
        watch_seconds: Math.min(durSec, r.watch_seconds + Math.min(gap, 45)),
        max_position: Math.max(r.max_position, pos),
        joined_at: r.joined_at ?? new Date().toISOString(),
      }).eq("id", r.id);
      return json({ ok: true });
    }

    if (action === "click") {
      await db.from("webinar_registrants").update({ offer_clicked_at: new Date().toISOString() }).eq("id", r.id).is("offer_clicked_at", null);
      return json({ ok: true });
    }

    if (action === "chat") {
      const msg = String(body.message ?? "").replace(/\s+/g, " ").trim();
      if (msg.length < 1 || msg.length > 500) return json({ error: "Message must be 1 to 500 characters" }, 400);
      if (liveSec < -900 || Date.now() > end) return json({ error: "Chat is closed" }, 400);
      const { data: lastMsg } = await db.from("webinar_chat").select("created_at").eq("registrant_id", r.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (lastMsg && Date.now() - new Date(lastMsg.created_at).getTime() < 3000) return json({ error: "Slow down a little" }, 429);
      await db.from("webinar_chat").insert({ webinar_id: w.id, session_start: r.session_start, registrant_id: r.id, name: displayName(r.name), message: msg });
      return json({ ok: true });
    }

    if (action === "vote") {
      const { data: m } = await db.from("webinar_moments").select("id,options,kind,webinar_id").eq("id", String(body.moment_id ?? "")).maybeSingle();
      const choice = Number(body.choice);
      if (!m || m.kind !== "poll" || m.webinar_id !== w.id || !Number.isInteger(choice) || choice < 0 || choice >= m.options.length) return json({ error: "Invalid vote" }, 400);
      await db.from("webinar_poll_votes").upsert({ moment_id: m.id, registrant_id: r.id, choice }, { onConflict: "moment_id,registrant_id" });
      return json({ ok: true });
    }

    if (action === "sync") {
      const since = typeof body.since === "string" && !isNaN(Date.parse(body.since)) ? body.since : new Date(0).toISOString();
      const { data: chat } = await db.from("webinar_chat").select("id,name,message,is_host,created_at")
        .eq("webinar_id", w.id).eq("session_start", r.session_start).eq("hidden", false).gt("created_at", since)
        .order("created_at", { ascending: true }).limit(100);
      const { data: polls } = await db.from("webinar_moments").select("id").eq("webinar_id", w.id).eq("kind", "poll");
      const pollIds = (polls ?? []).map((p) => p.id);
      const totals: Record<string, number[]> = {};
      let mine: Record<string, number> = {};
      if (pollIds.length) {
        const { data: votes } = await db.from("webinar_poll_votes").select("moment_id,choice,registrant_id").in("moment_id", pollIds).limit(5000);
        (votes ?? []).forEach((v) => { (totals[v.moment_id] ??= []); totals[v.moment_id][v.choice] = (totals[v.moment_id][v.choice] ?? 0) + 1; if (v.registrant_id === r.id) mine[v.moment_id] = v.choice; });
      }
      const { count } = await db.from("webinar_registrants").select("id", { count: "exact", head: true })
        .eq("session_start", r.session_start).eq("webinar_id", w.id).gte("last_seen_at", new Date(Date.now() - 90_000).toISOString());
      return json({ chat: chat ?? [], totals, mine, watching: count ?? 0, moments: await visibleMoments(db, w.id, liveSec, durSec) });
    }

    if (action === "ask") {
      const q = String(body.question ?? "").replace(/\s+/g, " ").trim();
      if (q.length < 3 || q.length > 400) return json({ error: "Ask a question between 3 and 400 characters" }, 400);
      const today = new Date().toISOString().slice(0, 10);
      const used = r.ai_day === today ? r.ai_count : 0;
      if (used >= AI_PER_DAY) return json({ error: "You've asked the most questions allowed today. Reply to your reminder email and our team will help." }, 429);
      // Pricing stays hidden until the offer moment has played (server decides, not the browser).
      const { data: offers } = await db.from("webinar_moments").select("at_second,title,body,url").eq("webinar_id", w.id).eq("kind", "offer").order("at_second").limit(1);
      const offerSec = offers?.[0]?.at_second ?? (w.offer_url ? (w.offer_at_minute ?? 0) * 60 : null);
      const revealed = offerSec != null && (liveSec >= offerSec || liveSec >= durSec);
      const offerInfo = revealed ? `Offer (may be discussed): ${offers?.[0]?.title ?? w.offer_title ?? ""} ${offers?.[0]?.body ?? ""} ${offers?.[0]?.url ?? w.offer_url ?? ""}` : "Do not mention prices, costs, fees or any offer. If asked about price, say the details are shared later in the session.";
      const instructions = `You answer attendee questions during the webinar "${w.title}"${w.presenter ? ` by ${w.presenter}` : ""}. Use only the notes below. If the notes don't cover it, say the presenter covers more in the session or the team can help by email. Be warm, clear and under 90 words. Write plain text with no markdown, asterisks or bullet symbols. Never use dashes as punctuation.\n\nNotes:\n${(w.ai_notes ?? "").slice(0, 6000)}\n\n${(w.description ?? "").slice(0, 2000)}\n\n${offerInfo}`;
      const key = await sha256(`${w.id}|${revealed}|${q.toLowerCase()}`);
      const { data: cached } = await db.from("ai_response_cache").select("response").eq("cache_key", key).gt("expires_at", new Date().toISOString()).maybeSingle();
      let answer: string = (cached?.response as any)?.answer ?? "";
      if (!answer) {
        const res: any = await generateResponse({ model: MODEL, instructions, input: q, max_output_tokens: 400 });
        answer = res.output_text ?? (res.output ?? []).flatMap((o: any) => o.type === "message" ? o.content : []).filter((c: any) => c.type === "output_text").map((c: any) => c.text).join("").trim();
        if (!answer) answer = "Great question. The presenter covers this in the session, and our team can help by email too.";
        await db.from("ai_response_cache").upsert({ cache_key: key, function_name: "webinar-room", response: { answer }, expires_at: new Date(Date.now() + 86_400_000).toISOString() }, { onConflict: "cache_key" });
      }
      answer = answer.replace(/\*\*?|__|#+\s/g, "").replace(/\s[\u2013\u2014]\s/g, ", ").trim();
      await db.from("webinar_registrants").update({ ai_day: today, ai_count: used + 1 }).eq("id", r.id);
      await db.from("webinar_questions").insert({ webinar_id: w.id, registrant_id: r.id, question: q, answer });
      return json({ answer, left: AI_PER_DAY - used - 1 });
    }

    // load
    const opened = Date.now() >= start - 5 * 60_000;
    let video_url: string | null = null;
    if (w.video_path && opened && Date.now() < end) {
      const { data } = await db.storage.from("webinar-videos").createSignedUrl(w.video_path, 4 * 3600);
      video_url = data?.signedUrl ?? null;
      if (!r.joined_at) await db.from("webinar_registrants").update({ joined_at: new Date().toISOString() }).eq("id", r.id);
    }
    const visible = await visibleMoments(db, w.id, liveSec, durSec);
    const { count } = await db.from("webinar_registrants").select("id", { count: "exact", head: true })
      .eq("session_start", r.session_start).eq("webinar_id", w.id).not("joined_at", "is", null);
    return json({
      first_name: String(r.name).split(" ")[0], session_start: r.session_start, server_now: new Date().toISOString(),
      title: w.title, presenter: w.presenter, description: w.description, duration_minutes: w.duration_minutes,
      replay_hours: w.replay_hours, video_url, attendees: count ?? 0, reminders_stopped: r.reminders_stopped,
      has_ai: !!(w.ai_notes && w.ai_notes.trim()), moments: visible,
      offer: w.offer_url ? { title: w.offer_title, url: w.offer_url, at_minute: w.offer_at_minute ?? 0 } : null,
    });
  } catch (e) {
    console.error("webinar-room error", (e as Error).message);
    return json({ error: "Server error" }, 500);
  }
});
