// One-time send: recap of the November 11 2026 Akron/Canton EBN meeting plus the agenda for the
// December 2 special meeting. Akron-Canton members only (tag ebn-akron-canton), from the chapter
// Gmail. Fired by pg_cron on Nov 12 2026 at 9 AM Eastern; a stage row in ebn_agenda_sends makes
// any repeat run a no-op.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { sendViaGmail } from "../_shared/gmailSend.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const STAGE = "recap-2026-11-11";
const TAG = "ebn-akron-canton";
const HOST_EMAIL = "lymanm67@gmail.com";
const SITE = "https://www.akroncantonbobcats.com";
const REPLAY = `${SITE}/ebn/agendas#replay-room`;
const NOTES = `${SITE}/ebn/agendas#meeting-notes`;
const NOV11 = `${SITE}/ebn/agendas/monthly-meeting-2026-11-11`;
const DEC2 = `${SITE}/ebn/agendas/special-meeting-t-bar-updates-and-new-year-planning-2026-12-02`;
const SURVEY = `${SITE}/ebn/tbar/survey`;
const ZOOM = "https://us06web.zoom.us/j/5590911918?pwd=0rafTI5b2OvJGRjHi1z3lzZePsGGnh.1";
const BOBCAT_GROUP = "https://bobcatnetwork.ohio.edu/groups/189/feed";
const JOINIT = "https://app.joinit.com/o/ebony-bobcat-network-1/";

export const SUBJECT = "Missed Nov 11? Watch the replay, plus our Dec 2 special meeting agenda";

const TAKEAWAYS = [
  "T-BAR planning now sits under the EBN Events Committee. The T-BAR committee meets Tuesday, December 1 at 7 PM.",
  "The Urban Scholars endowment is about $819,651, with a goal of more than $1 million before T-BAR.",
  "Proposed T-BAR ticket prices are tentative: VIP $628, All Access $218, general admission $28 to $68.",
  "About 592 to 600 paid attendees are needed to break even; the target is 1,000.",
  "We serve again at People Feeding People, Akron Urban League, November 18. Meet at 3:30 PM.",
  "ABSAC needs nominees for OUAA awards and alumni board positions.",
];

const AGENDA = [
  ["7:00 PM", "Call to Order and Welcome"],
  ["7:05 PM", "November 11 Recap and Follow-Up Actions"],
  ["7:10 PM", "T-BAR Updates: December 1 committee meeting, chairs and open roles, survey results"],
  ["7:25 PM", "University and Partner Updates: Alumni Association authorization, November 18 meeting on the proposed OU vs HBCU game"],
  ["7:35 PM", "Holiday Service Recap: People Feeding People"],
  ["7:40 PM", "New Year Planning: 2027 meeting calendar, events, membership and Urban Scholars goals"],
  ["7:52 PM", "Membership Standing and Dues"],
  ["7:56 PM", "Open Floor and Adjournment"],
];

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const btn = (href: string, label: string, bg = "#0b3d24", fg = "#ffffff") =>
  `<a href="${href}" style="display:inline-block;background:${bg};color:${fg};padding:11px 18px;border-radius:6px;text-decoration:none;font-weight:700;margin:4px 6px 4px 0;">${label}</a>`;

export function buildHtml(firstName: string) {
  return `
  <div style="font-family:'Plus Jakarta Sans',Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;color:#12261c;">
    <div style="background:#0b3d24;padding:22px 26px;">
      <div style="color:#f0c14b;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:700;">Ebony Bobcat Network &middot; Akron/Canton</div>
      <div style="color:#ffffff;font-size:21px;font-weight:700;margin-top:6px;">November 11 recap and our December 2 special meeting</div>
    </div>
    <div style="padding:26px;">
      <p style="margin:0 0 14px;font-size:16px;">Hello ${esc(firstName)},</p>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">Thank you to everyone who joined us last night. Our November meeting centered on the Templeton-Blackburn Alumni Reunion (T-BAR) in 2028, which marks 200 years since John Newton Templeton graduated from Ohio University. If you missed it, or want to hear it again, the full recording and the meeting summary are on our website.</p>

      <div style="border:1px solid #d9e5dd;border-radius:8px;padding:16px 18px;background:#f6faf7;margin-bottom:20px;">
        <div style="font-weight:700;font-size:15px;margin-bottom:6px;">Rewatch and download</div>
        <p style="margin:0 0 10px;font-size:14px;line-height:1.6;">Go to the Replay Room to watch the 32 minute recording. The passcode is shown right next to the video. You can also read the meeting notes and download the summary with key takeaways as a PDF.</p>
        ${btn(REPLAY, "Watch the replay")}
        ${btn(NOTES, "Read and download the meeting summary", "#f0c14b", "#12261c")}
      </div>

      <p style="margin:0 0 8px;font-size:15px;font-weight:700;">Key takeaways</p>
      <ul style="margin:0 0 20px;padding-left:20px;font-size:14px;line-height:1.7;">
        ${TAKEAWAYS.map((t) => `<li>${esc(t)}</li>`).join("")}
      </ul>
      <p style="margin:0 0 22px;font-size:14px;line-height:1.6;">Have you taken the T-BAR survey yet? It takes 2 to 3 minutes and helps shape pricing, events and the weekend. <a href="${SURVEY}" style="color:#0b3d24;font-weight:700;">Take the survey</a></p>

      <div style="border:2px solid #f0c14b;border-radius:8px;padding:16px 18px;">
        <div style="color:#8a6a10;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;font-weight:700;">Special meeting</div>
        <div style="font-weight:700;font-size:17px;margin:4px 0 2px;">T-BAR Updates and New Year Planning</div>
        <div style="font-size:14px;margin-bottom:12px;">Wednesday, December 2, 2026 &middot; 7:00 to 8:00 PM Eastern &middot; Zoom</div>
        <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5;">
          ${AGENDA.map(([t, a]) => `<tr><td style="padding:5px 10px 5px 0;vertical-align:top;white-space:nowrap;font-weight:700;color:#0b3d24;">${t}</td><td style="padding:5px 0;">${esc(a)}</td></tr>`).join("")}
        </table>
        <div style="margin-top:12px;">${btn(ZOOM, "Join on Zoom")}${btn(DEC2, "View the full agenda", "#ffffff", "#0b3d24")}</div>
      </div>

      <p style="margin:22px 0 8px;font-size:15px;font-weight:700;">Keep your membership active</p>
      <p style="margin:0 0 6px;font-size:14px;line-height:1.6;">Pay or renew your dues on Joinit: <a href="${JOINIT}" style="color:#0b3d24;font-weight:700;">app.joinit.com/o/ebony-bobcat-network-1</a></p>
      <p style="margin:0 0 6px;font-size:14px;line-height:1.6;">Join our Akron-Canton group on the OU Bobcat Network: <a href="${BOBCAT_GROUP}" style="color:#0b3d24;font-weight:700;">bobcatnetwork.ohio.edu/groups/189</a></p>
      <p style="margin:0 0 0;font-size:14px;line-height:1.6;">Want a text before each meeting? <a href="${SITE}/ebn/text-reminders" style="color:#0b3d24;font-weight:700;">Get meeting reminders by text</a></p>

      <p style="margin:22px 0 0;font-size:15px;line-height:1.6;">Have an item for December 2? Reply to this email and I will work it into the agenda.</p>
      <p style="margin:22px 0 0;font-size:15px;">Go Bobcats,<br/><strong>Dr. Lyman A. Montgomery</strong><br/>President, Akron/Canton Ebony Bobcat Network</p>
    </div>
    <div style="background:#0b3d24;padding:14px 26px;color:#c9d8ce;font-size:11px;">
      Ebony Bobcat Network, an affiliate of the Ohio University Alumni Association. Full notes: <a href="${NOV11}" style="color:#f0c14b;">November 11 meeting page</a>
    </div>
  </div>`;
}

const firstNameOf = (name: string | null, email: string) => {
  const n = (name || "").trim();
  return n ? n.split(/\s+/)[0] : email.split("@")[0];
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const db = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const body = await req.json().catch(() => ({}));
    const dryRun = body?.dry_run === true;

    // Auth: the cron token, or a signed-in admin.
    const cronTokens = [Deno.env.get("PODCAST_CRON_TOKEN") || "", Deno.env.get("BROADCAST_CRON_TOKEN") || ""].filter(Boolean);
    const headerToken = req.headers.get("x-cron-token") || "";
    let authorized = !!headerToken && cronTokens.includes(headerToken);
    if (!authorized) {
      const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
      const { data: u } = jwt ? await db.auth.getUser(jwt) : { data: null };
      if (u?.user) {
        const { data: roles } = await db.from("user_roles").select("role").eq("user_id", u.user.id).eq("role", "admin");
        authorized = !!roles?.length;
      }
    }
    if (!authorized) return json({ error: "Unauthorized" }, 401);

    const { data: contacts, error: cErr } = await db
      .from("broadcast_contacts")
      .select("email, name, is_unsubscribed")
      .contains("tags", [TAG])
      .eq("status", "active");
    if (cErr) throw cErr;

    const seen = new Set<string>();
    const recipients = (contacts || [])
      .filter((c) => !c.is_unsubscribed)
      .map((c) => ({ email: String(c.email).trim().toLowerCase(), name: c.name as string | null }))
      .filter((c) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))
      .filter((c) => (seen.has(c.email) ? false : (seen.add(c.email), true)));
    if (!seen.has(HOST_EMAIL)) recipients.push({ email: HOST_EMAIL, name: "Lyman" });

    if (dryRun) return json({ ok: true, dry_run: true, subject: SUBJECT, recipients: recipients.length, html: buildHtml("Lyman") });

    // Claim the stage first so a second run can never double send.
    const { data: already } = await db.from("ebn_agenda_sends").select("id").eq("stage", STAGE).maybeSingle();
    if (already) return json({ ok: true, skipped: "already sent" });
    const { data: claim, error: claimErr } = await db
      .from("ebn_agenda_sends")
      .insert({ stage: STAGE, subject: SUBJECT, recipients: recipients.length, sent: 0, failed: 0, detail: { status: "sending" } })
      .select("id")
      .single();
    if (claimErr) throw claimErr;

    const results: { to: string; id?: string; error?: string }[] = [];
    for (const r of recipients) {
      try {
        const data = await sendViaGmail({ to: r.email, subject: SUBJECT, html: buildHtml(firstNameOf(r.name, r.email)) });
        results.push({ to: r.email, id: data?.id });
      } catch (e) {
        results.push({ to: r.email, error: String((e as Error).message || e) });
      }
      await new Promise((res) => setTimeout(res, 500)); // pace Gmail sends
    }
    const sent = results.filter((r) => r.id).length;
    await db.from("ebn_agenda_sends").update({ sent, failed: results.length - sent, detail: results }).eq("id", claim.id);
    return json({ ok: true, recipients: results.length, sent, failed: results.length - sent });
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
