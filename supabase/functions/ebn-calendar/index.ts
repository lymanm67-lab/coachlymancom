// Public subscribe-able calendar feed (.ics) for the Bobcat Hub: published events + monthly meetings.
import { createClient } from "npm:@supabase/supabase-js@2";

const ZOOM = "https://us06web.zoom.us/j/5590911918?pwd=0rafTI5b2OvJGRjHi1z3lzZePsGGnh.1";
const HOSTS: Record<string, string> = { akron_canton: "Akron/Canton", cleveland: "Cleveland", columbus: "Columbus", cincinnati: "Cincinnati", other_affiliate: "Other affiliate", ebn_national: "EBN National", ohio_university: "Ohio University" };

function easternToDate(y: number, m: number, d: number, h: number, min = 0) {
  const guess = new Date(Date.UTC(y, m, d, h, min));
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(guess);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return new Date(guess.getTime() - (Date.UTC(g("year"), g("month") - 1, g("day"), g("hour") % 24, g("minute")) - guess.getTime()));
}
const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => (s || "").replace(/\\/g, "\\\\").replace(/[,;]/g, "\\$&").replace(/\r?\n/g, "\\n");
const fold = (line: string) => line.match(/.{1,73}/g)!.join("\r\n ");

Deno.serve(async () => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
  const since = new Date(Date.now() - 180 * 864e5).toISOString();
  const { data } = await db.from("ebn_events").select("id,title,starts_at,ends_at,location,online_url,description,host").eq("published", true).gte("starts_at", since);
  const now = fmt(new Date());
  const ev: string[] = [];
  for (const e of data ?? []) {
    const s = new Date(e.starts_at), en = e.ends_at ? new Date(e.ends_at) : new Date(s.getTime() + 36e5);
    ev.push("BEGIN:VEVENT", `UID:${e.id}@akroncantonbobcats.com`, `DTSTAMP:${now}`, `DTSTART:${fmt(s)}`, `DTEND:${fmt(en)}`,
      fold(`SUMMARY:${esc(e.title)}${e.host && e.host !== "akron_canton" ? ` (${HOSTS[e.host] ?? ""})` : ""}`),
      fold(`LOCATION:${esc(e.location || e.online_url || "")}`),
      fold(`DESCRIPTION:${esc((e.description || "") + `\n\nhttps://akroncantonbobcats.com/ebn/events/${e.id}`)}`), "END:VEVENT");
  }
  const start = new Date(); start.setUTCMonth(start.getUTCMonth() - 2);
  for (let i = 0; i < 14; i++) {
    const y = start.getUTCFullYear() + Math.floor((start.getUTCMonth() + i) / 12), m = (start.getUTCMonth() + i) % 12;
    if (m === 6 || m === 11) continue;
    const first = new Date(Date.UTC(y, m, 1)).getUTCDay(), d = 1 + ((3 - first + 7) % 7) + 7;
    ev.push("BEGIN:VEVENT", `UID:meeting-${y}-${m + 1}@akroncantonbobcats.com`, `DTSTAMP:${now}`, `DTSTART:${fmt(easternToDate(y, m, d, 19))}`, `DTEND:${fmt(easternToDate(y, m, d, 20, 30))}`,
      "SUMMARY:Akron/Canton EBN monthly meeting", fold(`LOCATION:${esc(ZOOM)}`), fold(`DESCRIPTION:${esc(`Join on Zoom: ${ZOOM}\n\nAgenda: https://akroncantonbobcats.com/ebn/agendas`)}`), "END:VEVENT");
  }
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Akron-Canton EBN//Bobcat Hub//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Akron/Canton Bobcats", "X-WR-TIMEZONE:America/New_York", "REFRESH-INTERVAL;VALUE=DURATION:PT6H", "X-PUBLISHED-TTL:PT6H", ...ev, "END:VCALENDAR"].join("\r\n");
  return new Response(body, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="akron-canton-bobcats.ics"', "Cache-Control": "public, max-age=1800", "Access-Control-Allow-Origin": "*" } });
});
