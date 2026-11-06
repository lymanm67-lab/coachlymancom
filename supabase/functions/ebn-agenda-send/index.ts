// Sends the September 9 2026 EBN Akron/Canton virtual meeting agenda (formal PDF + large-print
// graphic PDF) to both EBN segments, with the host copied. Runs on demand or from pg_cron.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-token, x-internal-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BUCKET = "ebn-agenda";
const FORMAL = "EBN-Agenda-Sept-9-2026.pdf";
const GRAPHIC = "EBN-Agenda-Graphic-Sept-9-2026.pdf";
const GRAPHIC_PNG = "EBN-Agenda-Graphic-Sept-9-2026.png";

const TAGS = ["ebn-akron-canton", "ebn-out-of-state"];
const HOST_EMAIL = "lymanm67@gmail.com";
const FROM = "Akron/Canton Ebony Bobcat Network <ebn@coachlyman.com>";
const REPLY_TO = "ebnakroncanton@gmail.com";

const ZOOM_JOIN =
  "https://us06web.zoom.us/j/86561495800?pwd=2y1ZHq4EJnwuJe3HdCv0ug8wzCiu17.1";
const ZOOM_CHAT = "https://us06web.zoom.us/launch/jc/86561495800";
const ZOOM_AGENDA_DOC =
  "https://docs.zoom.us/agenda/doc/662b89d6-786f-43e6-8b1c-a7a4b230689d";

type Stage = "initial" | "friday" | "monday" | "tuesday";

const COPY: Record<Stage, { subject: string; kicker: string; lead: string }> = {
  initial: {
    subject: "Your agenda for the Akron/Canton EBN virtual meeting, Sept 9 at 7 PM ET",
    kicker: "Meeting agenda inside",
    lead:
      "Here is the full agenda for our Akron/Canton Ebony Bobcat Network virtual meeting on Wednesday, September 9 at 7:00 PM Eastern. Two versions are attached: a printable agenda and a large print graphic version.",
  },
  friday: {
    subject: "Reminder: Akron/Canton EBN virtual meeting is Wednesday, Sept 9 at 7 PM ET",
    kicker: "Friday reminder",
    lead:
      "A quick reminder that our Akron/Canton Ebony Bobcat Network virtual meeting is Wednesday, September 9 at 7:00 PM Eastern. The agenda is attached in both printable and large print formats so you can review it over the weekend.",
  },
  monday: {
    subject: "This Wednesday: Akron/Canton EBN virtual meeting, Sept 9 at 7 PM ET",
    kicker: "Two days out",
    lead:
      "Our Akron/Canton Ebony Bobcat Network virtual meeting is this Wednesday, September 9 at 7:00 PM Eastern. Please take a few minutes this week to review the attached agenda so we can move through it efficiently.",
  },
  tuesday: {
    subject: "Tomorrow night at 7 PM ET: Akron/Canton EBN virtual meeting agenda",
    kicker: "Meeting is tomorrow night",
    lead:
      "We meet tomorrow night, Wednesday September 9 at 7:00 PM Eastern. The agenda is attached, and the Zoom link is below. See you there.",
  },
};

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)
  );
}

function trackingPixel(stage: Stage, email: string) {
  const base = Deno.env.get("SUPABASE_URL") || "";
  const e = btoa(email).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `<img src="${base}/functions/v1/ebn-agenda-track?stage=${stage}&e=${e}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0;" />`;
}

function buildHtml(stage: Stage, firstName: string, graphicUrl: string, email: string) {
  const c = COPY[stage];
  return `
  <div style="font-family:'Plus Jakarta Sans',Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;color:#12261c;">
    <div style="background:#0b3d24;padding:22px 26px;">
      <div style="color:#f0c14b;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:700;">Ebony Bobcat Network &middot; Akron/Canton</div>
      <div style="color:#ffffff;font-size:21px;font-weight:700;margin-top:6px;">${esc(c.kicker)}</div>
    </div>
    <div style="padding:26px;">
      <p style="margin:0 0 14px;font-size:16px;">Hello ${esc(firstName)},</p>
      <p style="margin:0 0 18px;font-size:15px;line-height:1.6;">${esc(c.lead)}</p>

      <div style="border:1px solid #d9e5dd;border-radius:8px;padding:16px 18px;background:#f6faf7;">
        <div style="font-weight:700;font-size:15px;margin-bottom:8px;">Wednesday, September 9, 2026 &middot; 7:00 to 8:15 PM Eastern</div>
        <div style="font-size:14px;line-height:1.7;">
          <a href="${ZOOM_JOIN}" style="display:inline-block;background:#0b3d24;color:#ffffff;padding:11px 20px;border-radius:6px;text-decoration:none;font-weight:700;margin:6px 0 10px;">Join the Zoom meeting</a><br/>
          Meeting ID: 865 6149 5800<br/>
          Passcode: 283556<br/>
          <a href="${ZOOM_CHAT}" style="color:#0b3d24;">Meeting chat</a> &middot;
          <a href="${ZOOM_AGENDA_DOC}" style="color:#0b3d24;">Zoom agenda doc</a>
        </div>
        <p style="margin:12px 0 0;font-size:14px;">Want a text before each meeting? <a href="https://www.akroncantonbobcats.com/ebn/text-reminders" style="color:#0b3d24;font-weight:700;">Get meeting reminders by text</a></p>
      </div>

      <p style="margin:20px 0 10px;font-size:15px;font-weight:700;">Agenda preview</p>
      <a href="${graphicUrl}"><img src="${graphicUrl}" alt="Akron/Canton EBN September 9 2026 meeting agenda" width="588" style="width:100%;max-width:588px;border:1px solid #d9e5dd;border-radius:8px;display:block;" /></a>
      <p style="margin:10px 0 0;font-size:13px;color:#5a6b60;">Both the printable agenda and the large print graphic agenda are attached to this email as PDF files.</p>

      <p style="margin:22px 0 0;font-size:15px;line-height:1.6;">If you have an item to add, reply to this email before the meeting and I will work it into the appropriate section.</p>

      <p style="margin:22px 0 0;font-size:15px;">Go Bobcats,<br/><strong>Dr. Lyman A. Montgomery</strong><br/>Akron/Canton Ebony Bobcat Network</p>
    </div>
    <div style="background:#0b3d24;padding:14px 26px;color:#c9d8ce;font-size:11px;">
      Ebony Bobcat Network, an affiliate of the Ohio University Alumni Association.
    </div>
    ${trackingPixel(stage, email)}
  </div>`;
}

function firstNameOf(name: string | null, email: string) {
  const n = (name || "").trim();
  if (n) return n.split(/\s+/)[0];
  return email.split("@")[0];
}

async function toBase64(bytes: Uint8Array) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const cronTokens = [
      Deno.env.get("BROADCAST_CRON_TOKEN") || "",
      Deno.env.get("PODCAST_CRON_TOKEN") || "",
    ].filter(Boolean);
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) return json({ error: "RESEND_API_KEY not configured" }, 500);

    const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

    const body = await req.json().catch(() => ({}));
    const stage: Stage = (["initial", "friday", "monday", "tuesday"] as Stage[]).includes(body?.stage)
      ? body.stage
      : "initial";
    const dryRun = body?.dry_run === true;

    // Auth: cron token, internal service key, or an admin JWT.
    const headerToken = req.headers.get("x-cron-token") || "";
    const internal = req.headers.get("x-internal-secret") || "";
    let authorized =
      (!!headerToken && cronTokens.includes(headerToken)) ||
      (!!serviceKey && internal === serviceKey);
    if (!authorized) {
      const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
      if (jwt) {
        const anon = createClient(url, Deno.env.get("SUPABASE_ANON_KEY") ?? "");
        const { data: u } = await anon.auth.getUser(jwt);
        if (u?.user) {
          const { data: roles } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", u.user.id)
            .eq("role", "admin");
          authorized = !!roles?.length;
        }
      }
    }
    if (!authorized) return json({ error: "Unauthorized" }, 401);

    // Skip a stage that already went out (cron safety against double runs).
    const { data: already } = await supabase
      .from("ebn_agenda_sends")
      .select("id")
      .eq("stage", stage)
      .maybeSingle();
    if (already && !body?.force) {
      return json({ ok: true, skipped: `stage ${stage} already sent` });
    }

    // Attachments from the private bucket.
    const files: { filename: string; content: string }[] = [];
    for (const [key, filename] of [
      [FORMAL, "EBN Agenda September 9 2026.pdf"],
      [GRAPHIC, "EBN Agenda September 9 2026 (large print graphic).pdf"],
    ] as const) {
      const { data, error } = await supabase.storage.from(BUCKET).download(key);
      if (error || !data) throw new Error(`Could not read ${key}: ${error?.message}`);
      files.push({ filename, content: await toBase64(new Uint8Array(await data.arrayBuffer())) });
    }

    const { data: signed } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(GRAPHIC_PNG, 60 * 60 * 24 * 30);
    const graphicUrl = signed?.signedUrl || "";

    const { data: contacts, error: cErr } = await supabase
      .from("broadcast_contacts")
      .select("email, name, tags, status")
      .overlaps("tags", TAGS)
      .eq("status", "active");
    if (cErr) throw cErr;

    const seen = new Set<string>();
    const recipients = (contacts || [])
      .map((c) => ({ email: String(c.email).trim().toLowerCase(), name: c.name as string | null }))
      .filter((c) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))
      .filter((c) => (seen.has(c.email) ? false : (seen.add(c.email), true)));

    if (!seen.has(HOST_EMAIL)) recipients.push({ email: HOST_EMAIL, name: "Lyman" });

    if (dryRun) return json({ ok: true, stage, dry_run: true, recipients: recipients.length });

    const subject = COPY[stage].subject;
    const results: { to: string; id?: string; error?: string }[] = [];

    for (const r of recipients) {
      try {
        const resp = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: FROM,
            to: [r.email],
            reply_to: REPLY_TO,
            subject,
            html: buildHtml(stage, firstNameOf(r.name, r.email), graphicUrl, r.email),
            attachments: files,
          }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          console.error("resend failed", r.email, resp.status, JSON.stringify(data));
          results.push({ to: r.email, error: data?.message || `Resend ${resp.status}` });
        } else {
          results.push({ to: r.email, id: data?.id });
        }
      } catch (e) {
        results.push({ to: r.email, error: String((e as Error).message || e) });
      }
      await new Promise((res) => setTimeout(res, 600)); // stay under Resend rate limits
    }

    const sent = results.filter((r) => r.id).length;
    const failed = results.length - sent;

    await supabase.from("ebn_agenda_sends").insert({
      stage,
      subject,
      recipients: results.length,
      sent,
      failed,
      detail: results,
    });

    return json({ ok: true, stage, recipients: results.length, sent, failed });
  } catch (e) {
    console.error("ebn-agenda-send failed", e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
