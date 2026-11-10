// Monthly I WILL newsletter: AI drafts the issue, builds two branded draft
// campaigns (Growth Tools + DODD), then emails Dr. Montgomery for approval.
// Nothing sends until he clicks send in the app.
//
// Triggered by pg_cron every Tuesday at 13:00 UTC (9:00 AM ET). The function
// itself enforces "first Tuesday only" by checking the day of month.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { requireAuth } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const APPROVERS = ["lymanm67@gmail.com", "info@focuseddriven.com"];
const ADMIN_URL = "https://www.coachlyman.com/admin/broadcasts";
const PREORDER_URL = "https://www.coachlyman.com/preorder-i-will";

// Rotating monthly themes tied to the I WILL framework
const THEMES = [
  { pillar: "Intention", topic: "Designing the month with clear intention instead of reacting to chaos" },
  { pillar: "Worth", topic: "Charging what you are worth without apology or guilt" },
  { pillar: "Integrity", topic: "Keeping promises to yourself as the foundation of real leadership" },
  { pillar: "Learning", topic: "Turning a recent failure or rejection into a repeatable lesson" },
  { pillar: "Leverage", topic: "One system, hire, or automation that frees five hours a week" },
  { pillar: "Legacy", topic: "Building something that outlives the current quarter" },
];

const SYSTEM = `You write "The I WILL Letter" by Dr. Lyman Montgomery for entrepreneurs, founders, and organizational leaders.
Voice: direct, motivating, plain spoken, no fluff and no generic business jargon.
NEVER use em-dashes or en-dashes. Use periods or commas instead.
Structure with exactly these H2 sections: "The Shift", "The Story", "The Move" (one concrete action the reader can take this month), "From the Studio" (tie in the From I CANT to I WILL Podcast).
Length: 600 to 900 words. Return clean semantic HTML using only h2, p, ul, li, blockquote, strong. No <html> or <body> wrappers, no inline styles, no headings above h2.`;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/** Wrap the AI body copy in the branded newsletter shell. */
function buildHtml(opts: {
  pillar: string;
  headline: string;
  bodyHtml: string;
  issueLabel: string;
}) {
  const { pillar, headline, bodyHtml, issueLabel } = opts;
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body { margin:0; padding:0; background:#f4f5f7; }
  .wrap { width:100%; background:#f4f5f7; padding:24px 12px; }
  .card { max-width:640px; margin:0 auto; background:#ffffff; border-radius:10px; overflow:hidden; font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif; color:#1f2430; }
  .masthead { background:#0f1c3f; padding:28px 32px; }
  .masthead h1 { margin:0; color:#ffffff; font-size:22px; letter-spacing:0.5px; }
  .masthead p { margin:6px 0 0; color:#c9d2e6; font-size:13px; }
  .pillar { display:inline-block; background:#d4a02a; color:#101010; font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase; padding:5px 12px; border-radius:999px; }
  .body { padding:28px 32px; font-size:16px; line-height:1.65; }
  .body h2 { font-size:19px; margin:28px 0 10px; color:#0f1c3f; }
  .body h2:first-child { margin-top:8px; }
  .body p { margin:0 0 14px; }
  .body ul { margin:0 0 16px 20px; padding:0; }
  .body li { margin-bottom:8px; }
  .body blockquote { margin:18px 0; padding:14px 18px; background:#f6f7fb; border-left:4px solid #d4a02a; font-style:italic; }
  .cta { background:#0f1c3f; padding:26px 32px; text-align:center; }
  .cta p { color:#c9d2e6; font-size:14px; margin:0 0 16px; }
  .btn { display:inline-block; background:#d4a02a; color:#101010 !important; text-decoration:none; font-weight:700; font-size:15px; padding:14px 26px; border-radius:6px; }
  .sig { padding:24px 32px; font-size:15px; color:#3a4152; }
  .foot { padding:20px 32px 28px; font-size:12px; color:#7a8192; line-height:1.6; }
  .foot a { color:#7a8192; }
  @media only screen and (max-width:480px) {
    .masthead, .body, .cta, .sig, .foot { padding-left:20px !important; padding-right:20px !important; }
    .masthead h1 { font-size:19px !important; }
    .body { font-size:15px !important; }
    .body h2 { font-size:17px !important; }
    .btn { display:block !important; }
  }
</style></head>
<body><div class="wrap"><div class="card">
  <div class="masthead">
    <span class="pillar">${pillar}</span>
    <h1 style="margin-top:14px;">The I WILL Letter</h1>
    <p>${issueLabel} &middot; Dr. Lyman Montgomery</p>
  </div>
  <div class="body">
    <p style="font-size:18px;font-weight:700;color:#0f1c3f;margin-bottom:18px;">${headline}</p>
    <p>Hi {{first_name}},</p>
    ${bodyHtml}
  </div>
  <div class="cta">
    <p>My new book, From I CANT to I WILL, arrives November 2026.</p>
    <a class="btn" href="${PREORDER_URL}">Pre-order your copy</a>
  </div>
  <div class="sig">
    Keep moving,<br><strong>Dr. Lyman Montgomery</strong><br>
    <span style="color:#7a8192;font-size:13px;">Host, From I CANT to I WILL Podcast</span>
  </div>
  <div class="foot">
    You are receiving this because you subscribed to updates from Dr. Lyman Montgomery.<br>
    <a href="https://www.coachlyman.com/email/preferences?email={{email}}">Update your preferences or unsubscribe</a>
  </div>
</div></div></body></html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const guard = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!guard.ok) return json({ error: guard.error }, guard.status);

  try {
    const body = await req.json().catch(() => ({}));
    const force = body?.force === true;

    // First Tuesday guard: cron fires every Tuesday, only days 1-7 qualify.
    const now = new Date();
    const dayOfMonth = Number(
      new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", day: "numeric" }).format(now),
    );
    if (!force && dayOfMonth > 7) {
      return json({ ok: true, skipped: `not the first Tuesday (day ${dayOfMonth})` });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const issueLabel = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      month: "long",
      year: "numeric",
    }).format(now);

    // Idempotency: skip if this month's drafts already exist.
    const namePrefix = `I WILL Monthly ${issueLabel}`;
    const { data: existing } = await supabase
      .from("broadcast_campaigns")
      .select("id")
      .like("name", `${namePrefix}%`);
    if (!force && existing && existing.length > 0) {
      return json({ ok: true, skipped: "drafts already exist for this month", ids: existing.map((r) => r.id) });
    }

    // Theme rotates by month index so it never repeats back to back.
    const monthIndex = now.getUTCFullYear() * 12 + now.getUTCMonth();
    const theme = THEMES[monthIndex % THEMES.length];

    // 1. Draft the issue with AI
    const aiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!aiKey) return json({ error: "LOVABLE_API_KEY missing" }, 500);

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${aiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM },
          {
            role: "user",
            content:
              `Month: ${issueLabel}.\nPillar: ${theme.pillar}.\nTopic: ${theme.topic}\n\n` +
              `Write the full issue as HTML. Also give me a subject line under 55 characters and a one sentence headline. ` +
              `Return JSON only, shaped: {"subject":"...","headline":"...","html":"..."}`,
          },
        ],
      }),
    });
    if (!aiResp.ok) {
      const t = await aiResp.text();
      console.error("ai draft failed", aiResp.status, t);
      return json({ error: `AI ${aiResp.status}`, details: t }, 500);
    }
    const aiData = await aiResp.json();
    const raw: string = aiData?.choices?.[0]?.message?.content ?? "";

    let subject = `${theme.pillar}: your ${issueLabel} I WILL Letter`;
    let headline = theme.topic;
    let bodyHtml = raw;
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.subject) subject = String(parsed.subject);
        if (parsed.headline) headline = String(parsed.headline);
        if (parsed.html) bodyHtml = String(parsed.html);
      } catch (_) {
        // fall back to raw HTML
      }
    }
    // House style: no dashes in reader-facing copy.
    const clean = (s: string) => s.replace(/[—–]/g, ",");
    subject = clean(subject).slice(0, 120);
    headline = clean(headline);
    bodyHtml = clean(bodyHtml).replace(/<\/?(html|body|head)[^>]*>/gi, "");

    const html = buildHtml({ pillar: theme.pillar, headline, bodyHtml, issueLabel });

    // 2. Save the issue for the app's newsletter archive
    const slug = `iwill-monthly-${issueLabel.toLowerCase().replace(/\s+/g, "-")}`;
    await supabase.from("newsletter_issues").insert({
      slug,
      title_line1: theme.pillar,
      title_line2: headline,
      excerpt: `The ${issueLabel} I WILL Letter. One shift, one story, one move.`,
      body_markdown: bodyHtml,
      theme: theme.pillar,
      issue_date: issueLabel,
      published: false,
      data_json: { source: "newsletter-monthly-broadcast", subject, pillar: theme.pillar },
    });

    // 3. Create the two draft campaigns. status = draft means nothing sends
    // until it is approved and sent from the app.
    const sender = {
      from_name: "Dr. Lyman Montgomery",
      from_email: "hello@coachlyman.com",
      reply_to: "info@focuseddriven.com",
    };
    const rows = [
      {
        name: `${namePrefix} - Growth Tools`,
        subject,
        html_body: html,
        status: "draft",
        segment_filter: {
          ...sender,
          tags: ["growth-tools-partners"],
          resend_campaign_tag: "monthly-iwill-growth",
          source_job: "newsletter-monthly-broadcast",
        },
      },
      {
        name: `${namePrefix} - DODD`,
        subject,
        html_body: html,
        status: "draft",
        segment_filter: {
          ...sender,
          source: "focusos",
          resend_campaign_tag: "monthly-iwill-dodd",
          source_job: "newsletter-monthly-broadcast",
        },
      },
    ];

    const { data: created, error: insErr } = await supabase
      .from("broadcast_campaigns")
      .insert(rows)
      .select("id, name");
    if (insErr) {
      console.error("campaign insert failed", insErr.message);
      return json({ error: `campaign insert failed: ${insErr.message}` }, 500);
    }

    // 4. Notify for approval
    const adhocToken = Deno.env.get("ADHOC_EMAIL_TOKEN");
    let notified = false;
    let notifyError: string | null = null;
    if (adhocToken) {
      const notifyHtml = `
        <div style="font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2430;">
          <h2 style="color:#0f1c3f;margin:0 0 12px;">Your ${issueLabel} newsletter is ready for approval</h2>
          <p>The monthly I WILL Letter has been drafted and is waiting for your review. Nothing has been sent.</p>
          <p><strong>Pillar:</strong> ${theme.pillar}<br>
             <strong>Subject:</strong> ${subject}<br>
             <strong>Headline:</strong> ${headline}</p>
          <p>Two drafts were created:</p>
          <ul>
            ${(created ?? []).map((c) => `<li>${c.name}</li>`).join("")}
          </ul>
          <p style="margin:22px 0;">
            <a href="${ADMIN_URL}" style="background:#d4a02a;color:#101010;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:6px;display:inline-block;">
              Review and send
            </a>
          </p>
          <p style="font-size:13px;color:#7a8192;">Open the Campaigns tab, send yourself a test, then click send when you are happy with it.</p>
        </div>`;
      const notifyResp = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-adhoc-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-adhoc-token": adhocToken },
        body: JSON.stringify({
          to: APPROVERS,
          subject: `Approve: ${issueLabel} I WILL Letter`,
          html: notifyHtml,
          reply_to: "info@focuseddriven.com",
        }),
      });
      notified = notifyResp.ok;
      if (!notifyResp.ok) {
        notifyError = await notifyResp.text();
        console.error("approval notification failed", notifyError);
      }
    } else {
      notifyError = "ADHOC_EMAIL_TOKEN missing";
      console.warn(notifyError);
    }

    console.log("monthly newsletter drafted", { issueLabel, pillar: theme.pillar, notified });
    return json({
      ok: true,
      issue: issueLabel,
      pillar: theme.pillar,
      subject,
      campaigns: created,
      notified,
      notify_error: notifyError,
    });
  } catch (e) {
    console.error("monthly newsletter failed", e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
