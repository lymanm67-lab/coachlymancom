import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { escapeHtml, plainLine } from "../_shared/escapeHtml.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

type Kind = "received" | "approved" | "declined" | "scheduled" | "reminder" | "cancelled";

function shell(inner: string, headline: string, signoff = "Looking forward,") {
  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    <div style="background:#0a1733;padding:30px;text-align:center;">
      <h1 style="color:#fbbf24;margin:0;font-size:22px;line-height:1.3;">${headline}</h1>
      <p style="color:#ffffff;margin:8px 0 0;font-size:13px;opacity:0.85;">From I CANT to I WILL Podcast</p>
    </div>
    <div style="padding:30px;color:#111827;line-height:1.6;font-size:15px;">
      ${inner}
      <p style="margin-top:28px;">${signoff}<br/><strong>Dr. Lyman A. Montgomery</strong><br/>Host, From I CANT to I WILL Podcast</p>
    </div>
    <div style="background:#f3f4f6;padding:16px;text-align:center;color:#6b7280;font-size:12px;">
      coachlyman.com
    </div>
  </div>`;
}

function render(kind: Kind, opts: { guest_name?: string; riverside_studio_url?: string; scheduled_at?: string; decline_reason?: string; questions?: string[] }) {
  const name = escapeHtml(plainLine(opts.guest_name) || "there");
  const when = opts.scheduled_at
    ? new Date(opts.scheduled_at).toLocaleString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "America/New_York",
        timeZoneName: "short",
      })
    : "to be confirmed";
  const link = opts.riverside_studio_url || "";
  const isZoom = /zoom\.us/i.test(link);
  const platformLabel = isZoom ? "Zoom meeting link" : "Studio link";
  const techList = isZoom
    ? `<li>Join from the Zoom app, or Chrome or Edge on a desktop.</li>
       <li>Wired headphones to avoid echo.</li>
       <li>Quiet room with soft surfaces.</li>
       <li>Window light in front of you, not behind.</li>
       <li>Join 5 minutes early for a quick audio and video check.</li>`
    : `<li>Use Chrome or Edge on a desktop (Riverside works best there).</li>
       <li>Wired headphones to avoid echo.</li>
       <li>Quiet room with soft surfaces.</li>
       <li>Window light in front of you, not behind.</li>
       <li>Join 5 minutes early for a quick audio check.</li>`;
  const questionsBlock = opts.questions?.length
    ? `<h3 style="margin:20px 0 8px;font-size:16px;">Questions I plan to ask</h3>
       <p style="margin:0 0 10px;">These are a guide, not a script. The conversation can go wherever it needs to go.</p>
       <ol style="margin:0 0 16px;padding-left:20px;">
         ${opts.questions.map((q) => `<li style="margin-bottom:6px;">${escapeHtml(q)}</li>`).join("")}
       </ol>
       <div style="background:#fffbeb;border-left:4px solid #fbbf24;padding:14px 16px;margin:18px 0;border-radius:4px;">
         <p style="margin:0;"><strong>Your turn:</strong> Is there anything you want me to ask you, a story or point you want to make sure we cover, or anything you would rather I avoid? Just reply to this email and I will work it in.</p>
       </div>`
    : "";

  if (kind === "received") {
    return {
      subject: "We got your application, From I CANT to I WILL Podcast",
      html: shell(`
        <p>Hi ${name},</p>
        <p>Thank you for applying to be a guest on the <strong>From I CANT to I WILL Podcast</strong>. Your application has been received and is now under review.</p>
        <div style="background:#f9fafb;border-left:4px solid #fbbf24;padding:14px 16px;margin:18px 0;border-radius:4px;">
          <p style="margin:0;"><strong>What happens next:</strong> Our team reviews every application personally. If your story is a strong fit for the show, you'll hear back from us within <strong>seven business days</strong> with next steps.</p>
        </div>
        <p>In the meantime, feel free to listen to recent episodes at <a href="https://www.coachlyman.com/podcast/i-cant-to-i-will" style="color:#0a1733;">coachlyman.com/podcast</a> so you get a feel for the conversation style.</p>
        <p>Thanks again for sharing your story with us.</p>
      `, "Application received."),
    };
  }

  if (kind === "approved") {
    return {
      subject: "You're in. Let's pick a recording date.",
      html: shell(`
        <p>Hi ${name},</p>
        <p><strong>Great news</strong> — your application has been approved. We'd love to have you on the show.</p>
        <p>The next step is to lock in a recording date. Please reply to this email with two or three time windows that work for you over the next two weeks (please include your time zone), and we'll confirm the slot and send your private Riverside studio link.</p>
        <div style="background:#fffbeb;border-left:4px solid #fbbf24;padding:14px 16px;margin:18px 0;border-radius:4px;">
          <p style="margin:0;"><strong>Episodes run about 30 to 40 minutes.</strong> Recorded on Riverside.fm — works in Chrome or Edge on a desktop with wired headphones.</p>
        </div>
        <p>Excited to share your story with our audience.</p>
      `, "You're approved."),
    };
  }

  if (kind === "declined") {
    return {
      subject: "Update on your podcast application",
      html: shell(`
        <p>Hi ${name},</p>
        <p>Thank you for taking the time to apply to be a guest on the <strong>From I CANT to I WILL Podcast</strong>. We genuinely appreciate you sharing your story with us.</p>
        <p>After careful review, we're not able to move forward with your application at this time.${opts.decline_reason ? ` ${escapeHtml(opts.decline_reason)}` : ""}</p>
        <p>This isn't a reflection of the value of your work — we receive far more applications than we can record, and we have to make hard calls based on current season themes and scheduling.</p>
        <p>We encourage you to keep building, keep serving, and feel free to reapply in the future as your story evolves.</p>
      `, "Update on your application"),
    };
  }

  if (kind === "cancelled") {
    return {
      subject: "Today's podcast recording is cancelled",
      html: shell(`
        <p>Hi ${name},</p>
        <p>I'm sorry, but I need to cancel our recording for the <strong>From I CANT to I WILL Podcast</strong>${when ? ` scheduled for <strong>${when}</strong>` : " scheduled for today"}. Please don't join the recording studio tonight.</p>
        <p>I apologize for the short notice, and I truly appreciate your time and flexibility. If you'd like to find a new date, just reply to this email.</p>
      `, "Today's recording is cancelled", "With appreciation,"),
    };
  }

  if (kind === "scheduled") {
    return {
      subject: "You're on the show — recording details inside",
      html: shell(`
        <p>Hi ${name},</p>
        <p>You're all set. Here is everything you need for the recording.</p>
        <div style="background:#f9fafb;border-left:4px solid #fbbf24;padding:14px 16px;margin:18px 0;border-radius:4px;">
          <p style="margin:0 0 8px;"><strong>Recording session:</strong> ${when}</p>
          <p style="margin:0;"><strong>${platformLabel}:</strong> <a href="${link}" style="color:#0a1733;">${link}</a></p>
        </div>
        <h3 style="margin:20px 0 8px;font-size:16px;">Tech checklist</h3>
        <ul style="margin:0 0 16px;padding-left:20px;">
          ${techList}
        </ul>
        ${questionsBlock}
        <h3 style="margin:20px 0 8px;font-size:16px;">What to bring</h3>
        <ul style="margin:0 0 16px;padding-left:20px;">
          <li>Your real story — the shift from "I can't" to "I will."</li>
          <li>One tactical takeaway listeners can apply this week.</li>
          <li>The website, offer, or link you want us to share.</li>
        </ul>
        <p>If anything changes, just reply to this email.</p>
      `, "You're on the show."),
    };
  }

  // reminder
  return {
    subject: "Reminder: your podcast recording is tomorrow",
    html: shell(`
      <p>Hi ${name},</p>
      <p>Quick reminder, your <strong>From I CANT to I WILL Podcast</strong> recording is coming up.</p>
      <div style="background:#fffbeb;border-left:4px solid #fbbf24;padding:14px 16px;margin:18px 0;border-radius:4px;">
        <p style="margin:0 0 8px;"><strong>When:</strong> ${when}</p>
        <p style="margin:0;"><strong>${platformLabel}:</strong> <a href="${link}" style="color:#0a1733;">${link}</a></p>
      </div>
      <p><strong>Quick prep:</strong></p>
      <ul style="margin:0 0 16px;padding-left:20px;">
        <li>${isZoom ? "Open the Zoom link in the Zoom app, or Chrome or Edge on a desktop." : "Open the studio link in Chrome or Edge on a desktop."}</li>
        <li>Wired headphones plugged in.</li>
        <li>Quiet room, light in front of you.</li>
        <li>Join 5 minutes early so we can check audio.</li>
      </ul>
      <p>Can't wait. Reply here if anything has changed.</p>
    `, "See you tomorrow."),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const body = await req.json();
    const kind: Kind = body.kind || "scheduled";
    const application_id: string | undefined = body.application_id;
    if (!application_id) return json({ error: "application_id required" }, 400);
    if (!["received", "approved", "declined", "scheduled", "reminder", "cancelled"].includes(kind)) {
      return json({ error: "invalid kind" }, 400);
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, SERVICE_KEY);

    // Authorization: 'received' is public (form callback), 'reminder' requires CRON_SECRET or admin, others require admin
    const authHeader = req.headers.get("Authorization");
    const cronSecret = req.headers.get("x-cron-secret");
    let isAdmin = false;

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.replace("Bearer ", "");
      const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
      const { data: claims } = await userClient.auth.getClaims(token);
      if (claims?.claims) {
        const { data: role } = await admin.from("user_roles").select("role").eq("user_id", claims.claims.sub).eq("role", "admin").maybeSingle();
        if (role) isAdmin = true;
      }
    }

    if (kind !== "received" && !isAdmin) {
      if (kind === "reminder" && cronSecret && cronSecret === Deno.env.get("CRON_SECRET")) {
        // allowed via cron
      } else {
        return json({ error: "Unauthorized" }, 401);
      }
    }

    // Load application
    const { data: app, error: appErr } = await admin
      .from("iwill_guest_applications")
      .select("id, name, email, riverside_studio_url, scheduled_at, status, suggested_questions")
      .eq("id", application_id)
      .maybeSingle();
    if (appErr || !app) return json({ error: "application not found" }, 404);

    // Fallback to default studio URL from podcast settings
    let studioUrl = app.riverside_studio_url;
    if (!studioUrl) {
      const { data: settings } = await admin.from("podcast_settings").select("default_riverside_studio_url").eq("id", 1).maybeSingle();
      studioUrl = settings?.default_riverside_studio_url || "";
    }

    if ((kind === "scheduled" || kind === "reminder") && !studioUrl) {
      return json({ error: "riverside_studio_url required on application" }, 400);
    }

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) return json({ error: "Resend not configured" }, 500);

    const rawQuestions = body.questions ?? app.suggested_questions;
    const questions: string[] = Array.isArray(rawQuestions)
      ? rawQuestions.map((q: unknown) => (typeof q === "string" ? q : String((q as { question?: string })?.question || ""))).filter(Boolean)
      : [];

    const { subject, html } = render(kind, {
      guest_name: app.name,
      riverside_studio_url: studioUrl,
      scheduled_at: app.scheduled_at,
      decline_reason: body.decline_reason,
      questions: kind === "scheduled" ? questions : [],
    });

    // CC the host so the copy lands visibly in his inbox; keep ops on BCC
    const ADMIN_CC = ["lymanm67@gmail.com"];
    const ADMIN_BCC = ["info@focuseddriven.com"];

    // Insert pending row first so we have an ID for the tracking pixel
    const { data: emailRow } = await admin
      .from("iwill_application_emails")
      .insert({
        application_id: app.id,
        kind,
        recipient_email: app.email,
      })
      .select("id")
      .single();

    // Open-tracking pixel (only embed for recipient view; BCC will also load it)
    const trackingPixel = emailRow?.id
      ? `<img src="${SUPABASE_URL}/functions/v1/podcast-email-track?eid=${emailRow.id}" width="1" height="1" alt="" style="display:block;border:0;width:1px;height:1px;" />`
      : "";

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Coach Lyman <hello@coachlyman.com>",
        to: [app.email],
        cc: ADMIN_CC,
        bcc: ADMIN_BCC,
        ...(kind === "cancelled" ? { reply_to: "info@focuseddriven.com" } : {}),
        subject,
        html: html + trackingPixel,
      }),
    });
    const result = await res.json();

    await admin.from("iwill_application_emails")
      .update({
        resend_message_id: res.ok ? result?.id : null,
        error: res.ok ? null : (result?.message || "send failed"),
      })
      .eq("id", emailRow?.id);

    if (!res.ok) {
      console.error("[podcast-notify-guest] send failed", res.status, JSON.stringify(result));
      // The public "received" flow must never fail the applicant's submission —
      // the application is already saved. Log it and return success.
      if (kind === "received") {
        return json({ success: true, email_sent: false, email_error: result?.message || "send failed" });
      }
      return json({ error: result?.message || "send failed", detail: result }, 500);
    }

    // Side-effects
    if (kind === "scheduled" && app.status !== "scheduled") {
      await admin.from("iwill_guest_applications").update({ status: "scheduled" }).eq("id", app.id);
    }
    if (kind === "approved" && app.status !== "approved") {
      await admin.from("iwill_guest_applications").update({ status: "approved" }).eq("id", app.id);
    }
    if (kind === "declined" && app.status !== "declined") {
      await admin.from("iwill_guest_applications").update({ status: "declined" }).eq("id", app.id);
    }

    return json({ success: true, id: result.id });
  } catch (e: any) {
    return json({ error: e.message }, 500);
  }
});
