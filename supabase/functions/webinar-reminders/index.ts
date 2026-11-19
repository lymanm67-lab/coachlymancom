// WebinarOS Phase 2: confirmation, 24h, 1h, we're live, missed-it replay and replay-ending messages.
// Cron sweep every 10 minutes (managed schedule), a token-scoped "confirm" right after sign-up,
// and admin-only "test" / "run" actions. Each message is claimed in webinar_messages first so it never sends twice.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { requireAuth } from "../_shared/authGuard.ts";
import { escapeHtml, plainLine } from "../_shared/escapeHtml.ts";
import { BUTTON, dueReminders, reminderCopy, smsNumber, smsText, type ReminderKind } from "../_shared/webinarRules.ts";

const SITE = "https://www.coachlyman.com";
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const whenLabel = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
    .format(new Date(iso)) + " ET";

function emailHtml(opening: string, title: string, when: string, kind: ReminderKind, link: string, stop: string) {
  const lines: Record<ReminderKind, string> = {
    confirm: `You are registered for <strong>${title}</strong> on <strong>${when}</strong>. Your private room link is below. Save this email so you can get back in.`,
    "24h": `<strong>${title}</strong> starts ${when}. Your room opens a few minutes early.`,
    "1h": `<strong>${title}</strong> starts at ${when}. Find a quiet spot and join a few minutes early.`,
    live: `<strong>${title}</strong> is playing now. Join and pick up right where everyone is.`,
    missed: `The live session of <strong>${title}</strong> has ended, but your replay is open for a limited time.`,
    ending: `Your replay of <strong>${title}</strong> closes soon. Watch it while you still can.`,
  };
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:'Plus Jakarta Sans',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;"><tr><td align="center" style="padding:32px 16px;">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
<tr><td style="background:#141a2e;padding:24px 32px;border-radius:12px 12px 0 0;">
<p style="margin:0;color:#e3b341;font-size:13px;font-weight:bold;letter-spacing:2px;">WEBINAROS&trade;</p>
<h1 style="margin:8px 0 0;color:#ffffff;font-size:22px;">${title}</h1></td></tr>
<tr><td style="padding:28px 32px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px;">
<p style="margin:0 0 14px;font-size:17px;color:#111827;font-weight:bold;">${opening}</p>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#374151;">${lines[kind]}</p>
<p style="margin:0 0 28px;"><a href="${link}" style="display:inline-block;background:#e3b341;color:#141a2e;padding:14px 28px;border-radius:8px;font-weight:bold;text-decoration:none;">${BUTTON[kind]}</a></p>
<p style="margin:0;font-size:12px;color:#6b7280;">Coach Lyman Leadership Network &middot; <a href="${SITE}" style="color:#6b7280;">coachlyman.com</a><br/>
Don't want reminders for this webinar? <a href="${stop}" style="color:#6b7280;">Stop these reminders</a>.</p>
</td></tr></table></td></tr></table></body></html>`;
}

async function sendEmail(to: string, subject: string, html: string) {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) throw new Error("Email service not configured");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "Coach Lyman <info@coachlyman.com>", reply_to: "info@focuseddriven.com", to: [to], subject, html }),
  });
  if (!res.ok) throw new Error(`Email failed [${res.status}]: ${(await res.text()).slice(0, 200)}`);
}

async function sendSms(to: string, body: string) {
  const sid = Deno.env.get("TWILIO_ACCOUNT_SID"), tok = Deno.env.get("TWILIO_AUTH_TOKEN"), from = Deno.env.get("TWILIO_PHONE_NUMBER");
  if (!sid || !tok || !from) throw new Error("Text service not configured");
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: { Authorization: `Basic ${btoa(`${sid}:${tok}`)}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ To: to, From: from, Body: body }),
  });
  if (!res.ok) throw new Error(`Text failed [${res.status}]: ${(await res.text()).slice(0, 200)}`);
}

type Reg = {
  id: string; name: string; email: string; phone: string | null; session_start: string; created_at: string; joined_at: string | null;
  reminders_stopped: boolean; room_token: string; ab_variant: string;
  webinars: { title: string; duration_minutes: number; replay_hours: number; reminders_enabled: boolean; sms_enabled: boolean; published: boolean };
};
const SELECT = "id,name,email,phone,session_start,created_at,joined_at,reminders_stopped,room_token,ab_variant,webinars!inner(title,duration_minutes,replay_hours,reminders_enabled,sms_enabled,published)";

async function deliver(db: any, r: Reg, kind: ReminderKind, channel: "email" | "sms") {
  // claim first: the unique key stops a second run from sending the same message
  const { error: claimErr } = await db.from("webinar_messages").insert({ registrant_id: r.id, kind, channel, variant: r.ab_variant });
  if (claimErr) return false;
  const d = { first: plainLine(String(r.name).split(" ")[0], 40), title: plainLine(r.webinars.title, 120), when: whenLabel(r.session_start), link: `${SITE}/webinar/room/${r.room_token}` };
  try {
    if (channel === "sms") {
      await sendSms(smsNumber(r.phone)!, smsText(kind as "1h" | "live", d));
    } else {
      const c = reminderCopy(kind, r.ab_variant, d);
      await sendEmail(r.email, c.subject, emailHtml(escapeHtml(c.opening), escapeHtml(d.title), escapeHtml(d.when), kind, d.link, `${d.link}?stop=1`));
    }
    return true;
  } catch (e) {
    await db.from("webinar_messages").update({ error: String((e as Error).message).slice(0, 300) })
      .eq("registrant_id", r.id).eq("kind", kind).eq("channel", channel);
    return false;
  }
}

async function process(db: any, regs: Reg[], onlyKinds?: ReminderKind[]) {
  const ids = regs.map((r) => r.id);
  const sentMap = new Map<string, Set<string>>();
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await db.from("webinar_messages").select("registrant_id,kind,channel").in("registrant_id", ids.slice(i, i + 200));
    (data ?? []).forEach((m: any) => { if (!sentMap.has(m.registrant_id)) sentMap.set(m.registrant_id, new Set()); sentMap.get(m.registrant_id)!.add(`${m.kind}:${m.channel}`); });
  }
  let sent = 0;
  const now = new Date();
  for (const r of regs) {
    if (!r.webinars?.published) continue;
    const due = dueReminders(r, r.webinars, now, sentMap.get(r.id) ?? new Set()).filter((x) => !onlyKinds || onlyKinds.includes(x.kind));
    for (const m of due) if (await deliver(db, r, m.kind, m.channel)) sent++;
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const body = await req.clone().json().catch(() => ({}));
  try {
    // Public: confirmation for one registrant, identified by their private room token.
    if (body.action === "confirm") {
      if (typeof body.token !== "string" || !/^[a-f0-9]{36}$/.test(body.token)) return json({ error: "Invalid link" }, 400);
      const { data } = await db.from("webinar_registrants").select(SELECT).eq("room_token", body.token).maybeSingle();
      if (!data) return json({ error: "Not found" }, 404);
      return json({ sent: await process(db, [data as Reg], ["confirm"]) });
    }
    // Admin: send sample A and B versions of one message to an address.
    if (body.action === "test" || body.action === "run") {
      const g = await requireAuth(req, { requireAdmin: true });
      if (!g.ok) return json({ error: g.error }, g.status);
      if (body.action === "test") {
        const to = String(body.email ?? "").trim();
        const kind = (["confirm", "24h", "1h", "live", "missed", "ending"].includes(body.kind) ? body.kind : "confirm") as ReminderKind;
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return json({ error: "Valid email required" }, 400);
        const d = { first: "Lyman", title: plainLine(String(body.title ?? "Sample webinar"), 120), when: whenLabel(new Date(Date.now() + 86_400_000).toISOString()), link: `${SITE}/webinaros` };
        for (const v of ["A", "B"]) {
          const c = reminderCopy(kind, v, d);
          await sendEmail(to, `[Test ${v}] ${c.subject}`, emailHtml(escapeHtml(c.opening), escapeHtml(d.title), escapeHtml(d.when), kind, d.link, d.link));
        }
        return json({ sent: 2 });
      }
    } else {
      const cronFail = authenticateCronRequest(req);
      if (cronFail) return cronFail;
    }
    // Sweep: sessions from 8 days ago up to 25 hours ahead.
    const from = new Date(Date.now() - 8 * 86_400_000).toISOString();
    const to = new Date(Date.now() + 25 * 3_600_000).toISOString();
    const { data, error } = await db.from("webinar_registrants").select(SELECT)
      .eq("reminders_stopped", false).eq("webinars.reminders_enabled", true)
      .gte("session_start", from).lte("session_start", to).order("session_start").limit(1000);
    if (error) return json({ error: "Lookup failed" }, 500);
    return json({ checked: data?.length ?? 0, sent: await process(db, (data ?? []) as Reg[]) });
  } catch (e) {
    console.error("webinar-reminders error", (e as Error).message);
    return json({ error: "Server error" }, 500);
  }
});
