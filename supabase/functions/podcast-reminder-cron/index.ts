// Sends podcast recording reminders to the guest (Dr. Lyman CC'd) at
// 7 days, 3 days, day-of (8 AM ET), and 1 hour before the session.
// The 1-hour reminder also goes out by SMS when a guest phone is on file.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  corsHeaders,
  authorize,
  formatET,
  dueAt,
  OFFSETS,
  ADMIN_CC,
  type OffsetKey,
} from "../_shared/podcast-schedule.ts";

function shell(inner: string, headline: string) {
  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    <div style="background:#0a1733;padding:30px;text-align:center;">
      <h1 style="color:#fbbf24;margin:0;font-size:22px;line-height:1.3;">${headline}</h1>
      <p style="color:#ffffff;margin:8px 0 0;font-size:13px;opacity:0.85;">From I Can't to I Will Podcast</p>
    </div>
    <div style="padding:30px;color:#111827;line-height:1.6;font-size:15px;">
      ${inner}
      <p style="margin-top:28px;">Looking forward,<br/><strong>Dr. Lyman A. Montgomery</strong><br/>Host, From I Can't to I Will Podcast</p>
    </div>
    <div style="background:#f3f4f6;padding:16px;text-align:center;color:#6b7280;font-size:12px;">coachlyman.com</div>
  </div>`;
}

const CHECKLIST = `
  <h3 style="margin:20px 0 8px;font-size:16px;">Quick tech check</h3>
  <ul style="margin:0 0 16px;padding-left:20px;">
    <li>Chrome or Edge on a desktop computer.</li>
    <li>Wired headphones so we avoid echo.</li>
    <li>Quiet room, light in front of you, not behind.</li>
    <li>Join 5 minutes early for an audio check.</li>
  </ul>`;

function renderEmail(key: OffsetKey, o: { name: string; when: string; studio: string; title?: string | null }) {
  const box = `
    <div style="background:#fffbeb;border-left:4px solid #fbbf24;padding:14px 16px;margin:18px 0;border-radius:4px;">
      <p style="margin:0 0 8px;"><strong>When:</strong> ${o.when}</p>
      ${o.studio ? `<p style="margin:0;"><strong>Studio link:</strong> <a href="${o.studio}" style="color:#0a1733;">${o.studio}</a></p>` : ""}
    </div>`;

  if (key === "7d") {
    return {
      subject: "One week out: your podcast recording",
      html: shell(`
        <p>Hi ${o.name},</p>
        <p>We are one week away from your recording for the <strong>From I Can't to I Will Podcast</strong>.</p>
        ${box}
        <p>This week, think about the moment your story turned from I can't to I will, and one takeaway listeners can use right away.</p>
        ${CHECKLIST}
        <p>If anything has changed on your calendar, reply here and we will move it.</p>
      `, "One week to go."),
    };
  }
  if (key === "3d") {
    return {
      subject: "Three days out: your podcast recording",
      html: shell(`
        <p>Hi ${o.name},</p>
        <p>Your recording is three days away. Here are the details again so nothing gets lost.</p>
        ${box}
        ${CHECKLIST}
        <p>Send over any link, offer, or resource you want mentioned on the episode.</p>
      `, "Three days out."),
    };
  }
  if (key === "day_of") {
    return {
      subject: "Today: your podcast recording",
      html: shell(`
        <p>Hi ${o.name},</p>
        <p>Today is the day. We are recording your episode of the <strong>From I Can't to I Will Podcast</strong>.</p>
        ${box}
        ${CHECKLIST}
        <p>Bring your real story. We will handle the rest.</p>
      `, "Today is the day."),
    };
  }
  return {
    subject: "Starting in one hour: your podcast recording",
    html: shell(`
      <p>Hi ${o.name},</p>
      <p>We go live in about one hour.</p>
      ${box}
      <p>Headphones in, quiet room, and join a few minutes early so we can check your audio.</p>
    `, "We start in one hour."),
  };
}

function smsBody(o: { name: string; when: string; studio: string }) {
  return `Hi ${o.name}, your From I Can't to I Will Podcast recording with Dr. Lyman starts in about 1 hour (${o.when}).${o.studio ? ` Studio: ${o.studio}` : ""} Headphones in, join a few minutes early.`;
}

async function sendTwilioSms(to: string, body: string) {
  const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
  const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
  const fromNumber = Deno.env.get("TWILIO_PHONE_NUMBER");
  if (!accountSid || !authToken || !fromNumber) throw new Error("Twilio not configured");

  const clean = to.replace(/[^\d+]/g, "");
  const formatted = clean.startsWith("+") ? clean : `+1${clean}`;

  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${accountSid}:${authToken}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ To: formatted, From: fromNumber, Body: body }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || `Twilio ${res.status}`);
  return data.sid as string;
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

    let dryRun = false;
    try {
      const body = await req.json();
      dryRun = !!body?.dry_run;
    } catch { /* no body */ }

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY && !dryRun) return json({ error: "Resend not configured" }, 500);

    const now = new Date();
    const horizon = new Date(now.getTime() + 8 * 86400000);

    const { data: episodes, error } = await admin
      .from("iwill_episodes")
      .select("id, episode_number, title, guest_name, recorded_at, reminders_enabled")
      .not("recorded_at", "is", null)
      .eq("reminders_enabled", true)
      .gte("recorded_at", now.toISOString())
      .lte("recorded_at", horizon.toISOString());
    if (error) throw error;

    const sent: any[] = [];

    for (const ep of episodes || []) {
      const start = new Date(ep.recorded_at as string);
      const when = formatET(start);

      const { data: app } = await admin
        .from("iwill_guest_applications")
        .select("id, name, email, phone, riverside_studio_url")
        .eq("linked_episode_id", ep.id)
        .maybeSingle();

      let studio = app?.riverside_studio_url || "";
      if (!studio) {
        const { data: settings } = await admin
          .from("podcast_settings").select("default_riverside_studio_url").eq("id", 1).maybeSingle();
        studio = settings?.default_riverside_studio_url || "";
      }

      const guestEmail = app?.email;
      const guestName = app?.name || ep.guest_name || "there";
      if (!guestEmail) continue;

      for (const { key } of OFFSETS) {
        const due = dueAt(key, start);
        if (now < due) continue; // not yet
        if (now.getTime() - due.getTime() > 36 * 3600000) continue; // too stale, skip quietly

        const channels: ("email" | "sms")[] = key === "1h" && app?.phone ? ["email", "sms"] : ["email"];

        for (const channel of channels) {
          const recipient = channel === "sms" ? app!.phone! : guestEmail;

          // Claim the slot first — the unique index makes double sends impossible.
          const { data: claim, error: claimErr } = await admin
            .from("podcast_reminders")
            .insert({
              episode_id: ep.id,
              application_id: app?.id ?? null,
              offset_key: key,
              channel,
              recipient,
              status: "pending",
            })
            .select("id")
            .maybeSingle();
          if (claimErr || !claim) continue; // already claimed/sent

          if (dryRun) {
            await admin.from("podcast_reminders").update({ status: "skipped", error: "dry run" }).eq("id", claim.id);
            sent.push({ episode_id: ep.id, offset: key, channel, dry_run: true });
            continue;
          }

          try {
            let providerId: string | null = null;
            if (channel === "email") {
              const { subject, html } = renderEmail(key, { name: guestName, when, studio, title: ep.title });
              const res = await fetch("https://api.resend.com/emails", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
                body: JSON.stringify({
                  from: "Coach Lyman <hello@coachlyman.com>",
                  to: [guestEmail],
                  cc: ADMIN_CC,
                  subject,
                  html,
                }),
              });
              const result = await res.json();
              if (!res.ok) throw new Error(result?.message || `Resend ${res.status}`);
              providerId = result?.id ?? null;
            } else {
              providerId = await sendTwilioSms(recipient, smsBody({ name: guestName, when, studio }));
              // Text Dr. Lyman too when his number is configured.
              const adminPhone = Deno.env.get("ADMIN_SMS_NUMBER");
              if (adminPhone) {
                try {
                  await sendTwilioSms(adminPhone, `Podcast in 1 hour: ${guestName} (${when}).${studio ? ` ${studio}` : ""}`);
                } catch (e: any) {
                  console.error("[podcast-reminder-cron] admin sms failed", e?.message);
                }
              }
            }

            await admin.from("podcast_reminders").update({
              status: "sent",
              sent_at: new Date().toISOString(),
              provider_message_id: providerId,
            }).eq("id", claim.id);
            sent.push({ episode_id: ep.id, offset: key, channel, recipient });
          } catch (e: any) {
            console.error("[podcast-reminder-cron] send failed", ep.id, key, channel, e?.message);
            await admin.from("podcast_reminders").update({ status: "failed", error: e?.message }).eq("id", claim.id);
          }
        }
      }
    }

    return json({ success: true, checked: episodes?.length || 0, sent });
  } catch (e: any) {
    console.error("[podcast-reminder-cron]", e?.message);
    return new Response(JSON.stringify({ error: e?.message || "reminder run failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
