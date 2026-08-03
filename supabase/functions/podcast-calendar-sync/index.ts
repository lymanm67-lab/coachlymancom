// Syncs podcast recording sessions to Google Calendar (one-way create/update)
// and reads back time changes made directly in Google Calendar.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  corsHeaders,
  authorize,
  NY_TZ,
  sessionEnd,
} from "../_shared/podcast-schedule.ts";

const GCAL = "https://connector-gateway.lovable.dev/google_calendar/calendar/v3";

function gcalHeaders() {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const GOOGLE_CALENDAR_API_KEY = Deno.env.get("GOOGLE_CALENDAR_API_KEY");
  if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");
  if (!GOOGLE_CALENDAR_API_KEY) throw new Error("GOOGLE_CALENDAR_API_KEY is not configured");
  return {
    Authorization: `Bearer ${LOVABLE_API_KEY}`,
    "X-Connection-Api-Key": GOOGLE_CALENDAR_API_KEY,
    "Content-Type": "application/json",
  };
}

async function gcal(path: string, init: RequestInit = {}) {
  const res = await fetch(`${GCAL}${path}`, { ...init, headers: gcalHeaders() });
  const text = await res.text();
  let body: any = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = { raw: text }; }
  if (!res.ok) {
    console.error(`[podcast-calendar-sync] Google Calendar ${res.status}: ${text}`);
    throw new Error(`[${res.status}] ${text}`);
  }
  return body;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );

    if (!(await authorize(req, admin))) return json({ error: "Unauthorized" }, 401);

    const calendarId = Deno.env.get("PODCAST_CALENDAR_ID") || "primary";
    const now = new Date();

    const { data: episodes, error } = await admin
      .from("iwill_episodes")
      .select("id, episode_number, title, guest_name, recorded_at, session_end_at, google_event_id, calendar_updated_at, slug")
      .not("recorded_at", "is", null)
      .gte("recorded_at", new Date(now.getTime() - 86400000).toISOString())
      .order("recorded_at", { ascending: true });
    if (error) throw error;

    const results: any[] = [];

    for (const ep of episodes || []) {
      try {
        // Guest contact comes from the linked application record.
        const { data: app } = await admin
          .from("iwill_guest_applications")
          .select("id, name, email, phone, riverside_studio_url")
          .eq("linked_episode_id", ep.id)
          .maybeSingle();

        let start = new Date(ep.recorded_at as string);
        let end = sessionEnd(start, ep.session_end_at);

        const studio = app?.riverside_studio_url || "";
        const summary = `Podcast recording: ${ep.guest_name || app?.name || "Guest"} (Ep ${ep.episode_number ?? "?"})`;
        const description = [
          ep.title ? `Episode: ${ep.title}` : "",
          `Show: From I Can't to I Will Podcast`,
          app?.email ? `Guest email: ${app.email}` : "",
          app?.phone ? `Guest phone: ${app.phone}` : "",
          studio ? `Riverside studio: ${studio}` : "",
          `Admin: https://www.coachlyman.com/admin/podcast`,
        ].filter(Boolean).join("\n");

        const payload: Record<string, unknown> = {
          summary,
          description,
          start: { dateTime: start.toISOString(), timeZone: NY_TZ },
          end: { dateTime: end.toISOString(), timeZone: NY_TZ },
          ...(app?.email ? { attendees: [{ email: app.email }] } : {}),
        };

        if (!ep.google_event_id) {
          const created = await gcal(
            `/calendars/${encodeURIComponent(calendarId)}/events?sendUpdates=all`,
            { method: "POST", body: JSON.stringify(payload) },
          );
          await admin.from("iwill_episodes").update({
            google_event_id: created.id,
            calendar_synced_at: new Date().toISOString(),
            calendar_updated_at: created.updated,
          }).eq("id", ep.id);
          results.push({ episode_id: ep.id, action: "created", event_id: created.id });
          continue;
        }

        // Read-back: has the event changed in Google since our last sync?
        const remote = await gcal(
          `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(ep.google_event_id)}`,
        );

        if (remote.status === "cancelled") {
          await admin.from("iwill_episodes").update({
            google_event_id: null,
            calendar_synced_at: new Date().toISOString(),
          }).eq("id", ep.id);
          results.push({ episode_id: ep.id, action: "event_cancelled_in_google" });
          continue;
        }

        const remoteUpdated = remote.updated ? new Date(remote.updated) : null;
        const lastKnown = ep.calendar_updated_at ? new Date(ep.calendar_updated_at as string) : null;
        const remoteStart = remote.start?.dateTime ? new Date(remote.start.dateTime) : null;
        const remoteEnd = remote.end?.dateTime ? new Date(remote.end.dateTime) : null;

        const changedInGoogle =
          remoteUpdated && lastKnown && remoteUpdated.getTime() > lastKnown.getTime() &&
          remoteStart && remoteStart.getTime() !== start.getTime();

        if (changedInGoogle) {
          // Google wins: pull the new time back into the app and reset pending reminders.
          start = remoteStart!;
          end = remoteEnd || sessionEnd(start, null);
          await admin.from("iwill_episodes").update({
            recorded_at: start.toISOString(),
            session_end_at: end.toISOString(),
            calendar_synced_at: new Date().toISOString(),
            calendar_updated_at: remote.updated,
          }).eq("id", ep.id);

          // Reminders that have not gone out yet should be recalculated against the new time.
          await admin.from("podcast_reminders").delete().eq("episode_id", ep.id).neq("status", "sent");

          results.push({ episode_id: ep.id, action: "pulled_from_google", start: start.toISOString() });
          continue;
        }

        // App wins: push our values to Google.
        const patched = await gcal(
          `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(ep.google_event_id)}?sendUpdates=all`,
          { method: "PATCH", body: JSON.stringify(payload) },
        );
        await admin.from("iwill_episodes").update({
          calendar_synced_at: new Date().toISOString(),
          calendar_updated_at: patched.updated,
        }).eq("id", ep.id);
        results.push({ episode_id: ep.id, action: "pushed_to_google" });
      } catch (e: any) {
        console.error("[podcast-calendar-sync] episode failed", ep.id, e?.message);
        results.push({ episode_id: ep.id, action: "error", error: e?.message });
      }
    }

    return json({ success: true, calendar_id: calendarId, count: results.length, results });
  } catch (e: any) {
    console.error("[podcast-calendar-sync]", e?.message);
    return new Response(JSON.stringify({ error: e?.message || "sync failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
