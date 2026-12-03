import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { publicSchedulingCatalog, type CatalogRow } from "../_shared/schedulingCatalog.ts";

// Returns YYYY-MM-DD in tz
const dateInTz = (d: Date, tz: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

// Convert "YYYY-MM-DD" + "HH:MM" in tz -> UTC ISO
const wallToUtc = (dateStr: string, time: string, tz: string): Date => {
  const [y, mo, d] = dateStr.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  let utc = Date.UTC(y, mo - 1, d, h, mi);
  for (let i = 0; i < 2; i++) {
    const offsetMin = tzOffset(tz, new Date(utc));
    utc = Date.UTC(y, mo - 1, d, h, mi) - offsetMin * 60_000;
  }
  return new Date(utc);
};

const tzOffset = (tz: string, at: Date): number => {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const parts = dtf.formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - at.getTime()) / 60_000);
};

async function getGoogleBusy(refreshToken: string, calendarId: string, timeMin: string, timeMax: string): Promise<Array<{start: string; end: string}>> {
  const clientId = Deno.env.get("GOOGLE_CLIENT_ID");
  const clientSecret = Deno.env.get("GOOGLE_CLIENT_SECRET");
  if (!clientId || !clientSecret) return [];
  // Refresh token -> access token
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId, client_secret: clientSecret,
      refresh_token: refreshToken, grant_type: "refresh_token",
    }),
  });
  if (!tokenRes.ok) return [];
  const { access_token } = await tokenRes.json();
  const fbRes = await fetch("https://www.googleapis.com/calendar/v3/freeBusy", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${access_token}` },
    body: JSON.stringify({ timeMin, timeMax, items: [{ id: calendarId || "primary" }] }),
  });
  if (!fbRes.ok) return [];
  const data = await fbRes.json();
  const cal = data.calendars?.[calendarId || "primary"];
  return cal?.busy ?? [];
}

async function getOutlookBusy(refreshToken: string, timeMin: string, timeMax: string): Promise<Array<{start: string; end: string}>> {
  const clientId = Deno.env.get("MICROSOFT_CLIENT_ID");
  const clientSecret = Deno.env.get("MICROSOFT_CLIENT_SECRET");
  if (!clientId || !clientSecret) return [];
  const tokenRes = await fetch("https://login.microsoftonline.com/common/oauth2/v2.0/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId, client_secret: clientSecret,
      refresh_token: refreshToken, grant_type: "refresh_token",
      scope: "offline_access User.Read Calendars.ReadWrite",
    }),
  });
  if (!tokenRes.ok) return [];
  const { access_token } = await tokenRes.json();
  // calendarView returns events in window; we treat each as busy (skip cancelled / free)
  const url = `https://graph.microsoft.com/v1.0/me/calendarView?startDateTime=${encodeURIComponent(timeMin)}&endDateTime=${encodeURIComponent(timeMax)}&$top=200&$select=start,end,showAs,isCancelled`;
  const evRes = await fetch(url, {
    headers: { Authorization: `Bearer ${access_token}`, Prefer: 'outlook.timezone="UTC"' },
  });
  if (!evRes.ok) return [];
  const data = await evRes.json();
  return (data.value || [])
    .filter((e: any) => !e.isCancelled && e.showAs !== "free" && e.showAs !== "workingElsewhere")
    .map((e: any) => ({ start: new Date(e.start.dateTime + "Z").toISOString(), end: new Date(e.end.dateTime + "Z").toISOString() }));
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return new Response(JSON.stringify({ error: "Invalid request" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const { action, event_slug, host_slug, from_date, days = 14, guest_tz = "UTC" } = body;
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) throw new Error("Scheduling service unavailable");
    const supabase = createClient(url, key);

    // Intentionally public, read-only, and restricted to published display fields.
    if (action === "catalog") {
      const { data, error } = await supabase.from("event_types")
        .select("id,slug,title,description,duration_minutes,location_type,price_cents,host_id,brand,active,scheduling_hosts!inner(id,slug,active,display_name,bio,avatar_url,timezone)")
        .eq("active", true).eq("scheduling_hosts.active", true)
        .order("duration_minutes").limit(200);
      if (error) throw new Error("Appointment catalog unavailable");
      return new Response(JSON.stringify(publicSchedulingCatalog((data ?? []) as unknown as CatalogRow[])), {
        headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "public, max-age=60" },
      });
    }
    if ((action !== undefined && action !== "availability") || typeof event_slug !== "string" || !event_slug.trim() || event_slug.length > 200) {
      return new Response(JSON.stringify({ error: "Invalid booking request" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Resolve event type
    let evQuery = supabase.from("event_types").select("*, scheduling_hosts!inner(*)").eq("slug", event_slug).eq("active", true);
    const { data: events } = await evQuery;
    if (!events?.length) return new Response(JSON.stringify({ slots: [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const event = host_slug ? events.find((e: any) => e.scheduling_hosts.slug === host_slug) : events[0];
    if (!event || !event.scheduling_hosts.active) return new Response(JSON.stringify({ slots: [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const host = event.scheduling_hosts;
    const startDate = from_date ? new Date(from_date) : new Date();
    const endDate = new Date(startDate.getTime() + Math.min(days, event.max_days_advance) * 86400000);

    const { data: rules } = await supabase.from("availability_rules").select("*").eq("host_id", host.id);
    const { data: overrides } = await supabase.from("availability_overrides").select("*").eq("host_id", host.id)
      .gte("override_date", dateInTz(startDate, host.timezone)).lte("override_date", dateInTz(endDate, host.timezone));
    const { data: recurringBlocks } = await supabase.from("scheduling_recurring_blocks").select("*").eq("host_id", host.id);
    const { data: bookings } = await supabase.from("bookings").select("start_at, end_at").eq("host_id", host.id)
      .in("status", ["confirmed", "pending_payment"])
      .gte("start_at", startDate.toISOString()).lte("start_at", endDate.toISOString());

    let busy: Array<{start: string; end: string}> = (bookings ?? []).map((b: any) => ({ start: b.start_at, end: b.end_at }));

    // Pull all connected Google accounts for this host and merge busy times
    const { data: gAccounts } = await supabase
      .from("host_google_accounts")
      .select("refresh_token, calendar_id")
      .eq("host_id", host.id);

    const accountList = (gAccounts && gAccounts.length > 0)
      ? gAccounts
      : (host.google_refresh_token ? [{ refresh_token: host.google_refresh_token, calendar_id: host.google_calendar_id || "primary" }] : []);

    for (const acct of accountList) {
      const gbusy = await getGoogleBusy(acct.refresh_token, acct.calendar_id || "primary", startDate.toISOString(), endDate.toISOString());
      busy = busy.concat(gbusy);
    }

    // Pull all connected Outlook accounts and merge busy times
    const { data: oAccounts } = await supabase
      .from("host_outlook_accounts")
      .select("refresh_token")
      .eq("host_id", host.id);

    const outlookList = (oAccounts && oAccounts.length > 0)
      ? oAccounts
      : (host.outlook_refresh_token ? [{ refresh_token: host.outlook_refresh_token }] : []);

    for (const acct of outlookList) {
      const obusy = await getOutlookBusy(acct.refresh_token, startDate.toISOString(), endDate.toISOString());
      busy = busy.concat(obusy);
    }

    const slots: Array<{ start: string; end: string }> = [];
    const duration = event.duration_minutes;
    const buffer = (event.buffer_before || 0) + (event.buffer_after || 0);
    const minNoticeMs = (event.min_notice_minutes || 0) * 60000;
    const cutoff = Date.now() + minNoticeMs;

    for (let i = 0; i < days; i++) {
      const day = new Date(startDate.getTime() + i * 86400000);
      const dateStr = dateInTz(day, host.timezone);
      const dow = new Date(dateStr + "T12:00:00Z").getUTCDay();

      // Check overrides
      const override = overrides?.find((o: any) => o.override_date === dateStr);
      let windows: Array<{start: string; end: string}> = [];
      if (override) {
        if (override.is_blocked) continue;
        if (override.start_time && override.end_time) windows = [{ start: override.start_time.slice(0,5), end: override.end_time.slice(0,5) }];
      } else {
        windows = (rules ?? []).filter((r: any) => r.day_of_week === dow).map((r: any) => ({ start: r.start_time.slice(0,5), end: r.end_time.slice(0,5) }));
      }

      // Treat any recurring blocks for this weekday as busy windows
      const dayBlocks = (recurringBlocks ?? []).filter((b: any) => b.day_of_week === dow);
      for (const blk of dayBlocks) {
        const bs = wallToUtc(dateStr, blk.start_time.slice(0,5), host.timezone);
        const be = wallToUtc(dateStr, blk.end_time.slice(0,5), host.timezone);
        busy.push({ start: bs.toISOString(), end: be.toISOString() });
      }

      for (const win of windows) {
        const winStart = wallToUtc(dateStr, win.start, host.timezone);
        const winEnd = wallToUtc(dateStr, win.end, host.timezone);
        let slotStart = new Date(winStart);
        while (slotStart.getTime() + duration * 60000 <= winEnd.getTime()) {
          const slotEnd = new Date(slotStart.getTime() + duration * 60000);
          if (slotStart.getTime() < cutoff) { slotStart = new Date(slotStart.getTime() + 15 * 60000); continue; }
          // Conflict check (with buffer)
          const bufStart = new Date(slotStart.getTime() - (event.buffer_before || 0) * 60000);
          const bufEnd = new Date(slotEnd.getTime() + (event.buffer_after || 0) * 60000);
          const conflict = busy.some((b) => {
            const bs = new Date(b.start).getTime(); const be = new Date(b.end).getTime();
            return bs < bufEnd.getTime() && be > bufStart.getTime();
          });
          if (!conflict) slots.push({ start: slotStart.toISOString(), end: slotEnd.toISOString() });
          slotStart = new Date(slotStart.getTime() + duration * 60000);
        }
      }
    }

    return new Response(JSON.stringify({
      event: { id: event.id, title: event.title, description: event.description, duration_minutes: event.duration_minutes, price_cents: event.price_cents, host: { display_name: host.display_name, avatar_url: host.avatar_url, bio: host.bio, timezone: host.timezone, slug: host.slug } },
      slots,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("availability error", e);
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
