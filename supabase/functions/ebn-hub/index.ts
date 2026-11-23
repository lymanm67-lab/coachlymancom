import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { sendViaGmail } from "../_shared/gmailSend.ts";
import { chairNote, LYMAN, OPEN_CHAIRS, welcomeEmail } from "./tbarApproval.ts";

// Approval emails stay off until the owner OKs the drafts; approvals and chair-seat closing still run.
const TBAR_APPROVAL_EMAILS_ON = true;

// Bobcat Hub members: invites, access levels, approval queue, private file links and notices.
const REPLY_TO = "ebnakroncanton@gmail.com";
const OWNER_EMAIL = "lymanm67@gmail.com";
// Shown only on the Hub's invite tracking list; never used in email copy.
const OWNER_NAME = "Dr. Lyman Montgomery";
const HUB = "https://www.akroncantonbobcats.com";
const ORIGIN_OK = /^https:\/\/([a-z0-9-]+\.)*(akroncantonbobcats\.com|coachlyman\.com|lovable\.app|lovableproject\.com)$|^http:\/\/localhost(:\d+)?$/;
const LEVELS = ["viewer", "contributor", "editor", "approver", "webmaster"] as const;
const EDITABLE: Record<string, string[]> = {
  ebn_events: ["title", "starts_at", "ends_at", "location", "online_url", "description"],
  ebn_agendas: ["title", "theme", "notes"],
  ebn_tbar_updates: ["title", "body"],
};

// Same Zoom room the meeting agenda emails use.
const ZOOM_JOIN = "https://us06web.zoom.us/j/86561495800?pwd=2y1ZHq4EJnwuJe3HdCv0ug8wzCiu17.1";

/** Next 2nd Wednesday (skipping July and December), as a readable Eastern date. */
function nextMeetingLabel(now = new Date()): string {
  const et = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
  for (let k = 0; k < 14; k++) {
    const first = new Date(et.getFullYear(), et.getMonth() + k, 1);
    if (first.getMonth() === 6 || first.getMonth() === 11) continue;
    const d = new Date(first.getFullYear(), first.getMonth(), 1 + ((3 - first.getDay() + 7) % 7) + 7, 19, 0, 0);
    if (d.getTime() > et.getTime()) return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  }
  return "the 2nd Wednesday of the month";
}

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function sendEmail(to: string[], subject: string, html: string) {
  if (!to.length) return false;
  let ok = true;
  for (const addr of to) {
    try { await sendViaGmail({ to: addr, subject, html }); } catch (e) { console.error("gmail send failed", addr, e); ok = false; }
  }
  return ok;
}
const DAILY_INVITE_CAP = 150;
const plainWrap = (body: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#14271f"><p style="color:#b8860b;font-weight:bold;text-transform:uppercase;letter-spacing:1px">Alumni Bulletin</p>${body}</div>`;
const wrap = (body: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#14271f"><p style="color:#b8860b;font-weight:bold;text-transform:uppercase;letter-spacing:1px">Akron Canton EBN Affiliate</p>${body}<p style="font-size:12px;color:#667"><a href="${HUB}" style="color:#667">Alumni Bulletin</a></p></div>`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const auth = req.headers.get("Authorization") ?? "";
    const url = Deno.env.get("SUPABASE_URL")!;
    const db = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: u } = await db.auth.getUser(auth.replace("Bearer ", ""));
    const me = u?.user;
    if (!me) return json({ error: "Please sign in." }, 401);
    const { data: rankData } = await db.rpc("ebn_level_rank", { _uid: me.id });
    const rank = Number(rankData ?? 0);

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action ?? "");

    // Members-only site: a confirmed account with no level asks to join. Lyman or
    // Kateri approve it in My Hub; nobody gets in on their own. Never changes a level.
    if (action === "self_join") {
      if (rank > 0) return json({ ok: true, joined: false, status: "member" });
      if (!me.email || !me.email_confirmed_at) return json({ error: "Please confirm your email first." }, 403);
      const { data: prev } = await db.from("ebn_join_requests").select("status").eq("user_id", me.id).maybeSingle();
      if (prev) return json({ ok: true, joined: false, status: prev.status });
      const name = String((me.user_metadata as Record<string, unknown>)?.full_name ?? "").slice(0, 120) || null;
      const { error } = await db.from("ebn_join_requests").insert({ user_id: me.id, email: me.email.toLowerCase(), full_name: name });
      if (error && !String(error.message).includes("duplicate")) return json({ error: error.message }, 400);
      if (!error) {
        const { data: approvers } = await db.from("ebn_member_roles").select("email").in("level", ["approver", "webmaster"]);
        const to = [...new Set([OWNER_EMAIL, ...(approvers ?? []).map((a: any) => String(a.email).toLowerCase())])];
        await sendEmail(to, "New Alumni Bulletin member request",
          plainWrap(`<p><b>${esc(name ?? "Someone")}</b> (${esc(me.email)}) asked to join the Alumni Bulletin.</p><p><a href="${HUB}/ebn/my-hub#join-requests">Approve or decline in My Hub</a></p>`));
      }
      return json({ ok: true, joined: false, status: "pending" });
    }

    // Approvers see who is waiting to get in.
    if (action === "join_requests") {
      if (rank < 4) return json({ error: "Only Lyman or Kateri can review member requests." }, 403);
      const { data } = await db.from("ebn_join_requests").select("user_id,email,full_name,status,created_at")
        .eq("status", "pending").order("created_at").limit(500);
      return json({ ok: true, rows: data ?? [] });
    }

    // Approve (becomes a contributor: can view and send items for review) or decline.
    if (action === "join_review") {
      if (rank < 4) return json({ error: "Only Lyman or Kateri can review member requests." }, 403);
      const p = z.object({ user_id: z.string().uuid(), decision: z.enum(["approve", "decline"]) }).safeParse(body);
      if (!p.success) return json({ error: "bad request" }, 400);
      const { data: r } = await db.from("ebn_join_requests").select("*").eq("user_id", p.data.user_id).maybeSingle();
      if (!r) return json({ error: "Request not found." }, 404);
      if (p.data.decision === "approve") {
        const { data: has } = await db.from("ebn_member_roles").select("user_id").eq("user_id", r.user_id).maybeSingle();
        if (!has) {
          const { error } = await db.from("ebn_member_roles").insert({ user_id: r.user_id, email: r.email, full_name: r.full_name, level: "contributor", invited_by: me.id });
          if (error) return json({ error: error.message }, 400);
        }
      }
      await db.from("ebn_join_requests").update({ status: p.data.decision === "approve" ? "approved" : "declined", reviewed_by: me.id, reviewed_at: new Date().toISOString() }).eq("user_id", r.user_id);
      if (p.data.decision === "approve") {
        await sendEmail([r.email], "You're approved for the Alumni Bulletin",
          plainWrap(`<p>Hi ${esc(r.full_name ?? "there")},</p><p>Your Alumni Bulletin membership is approved. <a href="${HUB}/ebn/login">Sign in here</a> to see meetings, events, photos and T-BAR news.</p>`));
      }
      return json({ ok: true });
    }

    // Personal invitations to the T-BAR Committee or to monthly meetings and events.
    // Approvers only; each email gets each invite type once.
    if (action === "send_invitations") {
      if (rank < 4) return json({ error: "Only Lyman or Kateri can send invitations." }, 403);
      const p = z.object({
        emails: z.array(z.string().trim().toLowerCase().email().max(255)).min(1).max(50),
        type: z.enum(["tbar", "meetings"]),
        name: z.string().trim().max(120).optional(),
        note: z.string().trim().max(1000).optional(),
      }).safeParse(body);
      if (!p.success) return json({ error: "Check the email addresses (up to 50 at a time)." }, 400);
      const emails = [...new Set(p.data.emails)];
      // Cap each approver's invitations per day so a misused account can't mass-mail strangers.
      const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
      const { count: sentToday } = await db.from("ebn_invitations").select("id", { count: "exact", head: true })
        .eq("invited_by", me.id).gte("created_at", since);
      if ((sentToday ?? 0) + emails.length > DAILY_INVITE_CAP) {
        return json({ error: `You can send up to ${DAILY_INVITE_CAP} invitations a day. Please try again tomorrow.` }, 429);
      }
      const { data: prior } = await db.from("ebn_invitations").select("email").eq("invite_type", p.data.type).in("email", emails);
      const already = new Set((prior ?? []).map((r) => String(r.email).toLowerCase()));
      const fresh = emails.filter((e) => !already.has(e));
      const { data: inviter } = await db.from("ebn_member_roles").select("full_name").eq("user_id", me.id).maybeSingle();
      const from = inviter?.full_name || (me.user_metadata as Record<string, unknown>)?.full_name || "the Akron-Canton chapter";
      const senderName = inviter?.full_name || (me.user_metadata as Record<string, unknown>)?.full_name
        || (me.email?.toLowerCase() === OWNER_EMAIL ? OWNER_NAME : "") || "the Akron-Canton chapter";
      const greet = p.data.name && emails.length === 1 ? `Hi ${esc(p.data.name)},` : "Hi friend,";
      const note = p.data.note ? `<p style="border-left:3px solid #f0c14b;padding:8px 12px;background:#f7f4ea">${esc(p.data.note).replace(/\n/g, "<br>")}</p>` : "";
      const btn = (href: string, label: string) => `<p><a href="${href}" style="display:inline-block;background:#00694e;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">${label}</a></p>`;
      let subject: string, html: string;
      if (p.data.type === "tbar") {
        subject = "You're invited to serve on the T-BAR 2028 Committee";
        const dear = p.data.name && emails.length === 1 ? `Dear ${esc(p.data.name)},` : "Dear Fellow Alum and Friend,";
        const qs = new URLSearchParams({ invite: "1" });
        if (p.data.name && emails.length === 1) qs.set("name", p.data.name);
        if (emails.length === 1) qs.set("email", emails[0]);
        const link = `${HUB}/ebn/tbar-committee?${qs.toString()}`;
        html = wrap(`<p>${dear}</p>
<p>Think back to the people who helped you find your footing at Ohio University. For many of us, a conversation, an introduction, or a word of encouragement made all the difference. T-BAR 2028 is an opportunity to reconnect with those who helped shape our experience and offer that same support to today's students. Whether or not you are a member of EBN, you are welcome to be part of this work.</p>
<p>I'm inviting you to serve on the Templeton-Blackburn Alumni Reunion (T-BAR) Committee. EBN authorized a special committee to develop recommendations for the proposed 2028 reunion. Our first job is to bring EBN a plan it can review and act on, covering the program, student involvement, alumni outreach, partnerships, budget, and event logistics.</p>
<p>Our goal for T-BAR 2028 is to shape an alumni-led reunion that students help plan. We want to mark 200 years since John Newton Templeton graduated from Ohio University, honor the legacy of Martha Jane Hunley Blackburn, and share the stories of Black alumni across generations. We also want the connections made during the reunion to continue through mentoring, stronger EBN affiliates, and fundraising to support the Urban Scholars program. The current proposal sets a target of 800 paid registrations for EBN's consideration.</p>
<p>If you enjoy bringing people together, telling our history, mentoring students, building partnerships, or handling the details that make an event run well, there's a place for your skills in this work.</p>${note}
<p>To express interest, click <b>Count me in</b> below and choose the area you'd most like to help with. It takes about 30 seconds, and I'll follow up with the proposed roles, time commitment, and next steps.</p>
${btn(link, "Count me in")}
<p><a href="${HUB}/ebn/tbar">See the full T-BAR plan</a></p>
<p>Warmly,<br>Dr. Lyman Montgomery</p>`);
      } else {
        const when = nextMeetingLabel();
        subject = "You're invited to our next Akron-Canton EBN meeting";
        html = wrap(`<p>${greet}</p><p>${esc(from)} invited you to the <b>Akron-Canton EBN</b> monthly meeting. You don't need to pay dues to come. Join us, meet fellow alumni, and see what we're about.</p>${note}<p><b>Next meeting:</b> ${when}, 7 PM Eastern on Zoom</p>${btn(ZOOM_JOIN, "Join the meeting on Zoom")}<p>We meet the 2nd Wednesday of every month (no meetings in July or December).</p><p><a href="${HUB}/ebn/events">See upcoming events</a> &middot; <a href="${HUB}/ebn/text-reminders">Get free text reminders</a></p>`);
      }
      const sent: string[] = [], failed: string[] = [];
      for (const email of fresh) {
        const r = await sendViaGmail({ to: email, subject, html }).then(() => true).catch((e) => { console.error("invite failed", e); return false; });
        if (r) {
          sent.push(email);
          await db.from("ebn_invitations").insert({ email, name: emails.length === 1 ? p.data.name || null : null, invite_type: p.data.type, note: p.data.note || null, invited_by: me.id, invited_by_name: senderName });
        } else failed.push(email);
      }
      return json({ ok: true, sent, skipped: emails.filter((e) => already.has(e)), failed });
    }

    // Committee notices (welcome, reminders) sent from the EBN Gmail mailbox.
    // Approvers only. Each recipient gets their own copy with a personal greeting.
    if (action === "send_notice") {
      if (rank < 4) return json({ error: "Only Lyman or Kateri can send these emails." }, 403);
      const p = z.object({
        recipients: z.array(z.object({
          email: z.string().trim().toLowerCase().email().max(255),
          name: z.string().trim().max(120).optional(),
        })).min(1).max(60),
        subject: z.string().trim().min(1).max(200),
        html: z.string().min(1).max(60000),
        // One address, or up to 5 (for example Lyman and April on committee notes).
        cc: z.union([
          z.string().trim().toLowerCase().email().max(255),
          z.array(z.string().trim().toLowerCase().email().max(255)).min(1).max(5),
        ]).optional(),
      }).safeParse(body);
      if (!p.success) return json({ error: "Check the recipient list (up to 60 at a time)." }, 400);
      const ccLine = Array.isArray(p.data.cc) ? p.data.cc.join(", ") : p.data.cc;
      const sent: string[] = [];
      const failed: { email: string; reason: string }[] = [];
      for (const person of p.data.recipients) {
        const first = (person.name ?? "").split(" ")[0] || "friend";
        try {
          await sendViaGmail({
            to: person.email,
            cc: ccLine,
            subject: p.data.subject,
            html: p.data.html.replace(/\{\{name\}\}/g, esc(first)),
          });
          sent.push(person.email);
        } catch (e) {
          failed.push({ email: person.email, reason: String(e).slice(0, 200) });
        }
      }
      return json({ ok: true, sent, failed });
    }

    // Post a message to a GroupMe group through its bot (Lyman and Kateri only).
    if (action === "groupme_post") {
      if (rank < 4) return json({ error: "Only Lyman or Kateri can post to GroupMe." }, 403);
      const p = z.object({
        group: z.enum(["tbar", "chapter"]),
        text: z.string().trim().min(1).max(1000),
      }).safeParse(body);
      if (!p.success) return json({ error: "Type a message of up to 1,000 characters." }, 400);
      const botId = Deno.env.get(p.data.group === "tbar" ? "GROUPME_TBAR_BOT_ID" : "GROUPME_CHAPTER_BOT_ID");
      if (!botId) return json({ error: "That GroupMe bot is not set up yet." }, 500);
      const r = await fetch("https://api.groupme.com/v3/bots/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bot_id: botId, text: p.data.text }),
      });
      if (!r.ok) {
        const detail = (await r.text()).slice(0, 300);
        console.error(`GroupMe post failed [${r.status}]: ${detail}`);
        return json({ error: `GroupMe did not accept the post (${r.status}).`, details: detail }, 502);
      }
      return json({ ok: true });
    }

    // Approve or hide a T-BAR committee sign-up; approval closes a vacant chair seat and sends emails.
    if (action === "tbar_review") {
      if (rank < 4) return json({ error: "Only approvers can review sign-ups." }, 403);
      const p = z.object({ id: z.string().uuid(), status: z.enum(["approved", "hidden"]) }).safeParse(body);
      if (!p.success) return json({ error: "Bad request." }, 400);
      const { data: row } = await db.from("ebn_volunteer_signups")
        .select("id,name,email,committee,requested_role,review_status")
        .eq("id", p.data.id).eq("event_key", "tbar-committee").maybeSingle();
      if (!row) return json({ error: "That sign-up was not found." }, 404);
      if (row.review_status !== "pending") return json({ ok: true, already: true });
      const { error: upErr } = await db.from("ebn_volunteer_signups")
        .update({ review_status: p.data.status, reviewed_at: new Date().toISOString(), reviewed_by: me.id })
        .eq("id", row.id).eq("review_status", "pending");
      if (upErr) return json({ error: "That didn't save. Please try again." }, 500);
      if (p.data.status === "hidden" || !row.committee) return json({ ok: true, emailed: false });

      // A chair request only becomes chair if the seat is still vacant right now.
      const { data: filled } = await db.from("ebn_tbar_filled_chairs").select("committee");
      const closed = new Set((filled ?? []).map((f: { committee: string }) => f.committee));
      const role: "member" | "chair" =
        row.requested_role === "chair" && OPEN_CHAIRS.has(row.committee) && !closed.has(row.committee) ? "chair" : "member";
      // Remember the granted role so the public roster shows approved chairs on a chair card.
      await db.from("ebn_volunteer_signups").update({ approved_role: role }).eq("id", row.id);
      if (role === "chair") {
        await db.from("ebn_tbar_filled_chairs").upsert({ committee: row.committee, filled_by: me.id, filled_at: new Date().toISOString() }, { onConflict: "committee" });
      }

      if (!TBAR_APPROVAL_EMAILS_ON) return json({ ok: true, role, emailed: false, emailsOff: true });

      const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
      const { data: ag } = await db.from("ebn_agendas").select("meeting_date,start_time,zoom_url")
        .eq("published", true).ilike("title", "T-BAR%").gte("meeting_date", today)
        .not("zoom_url", "is", null).order("meeting_date").limit(1).maybeSingle();
      const meeting = ag ? {
        date: new Date(`${ag.meeting_date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }),
        time: ag.start_time || "7:00 PM", zoom: ag.zoom_url as string,
      } : null;
      const a = { name: row.name, email: String(row.email ?? "").trim().toLowerCase(), committee: row.committee, role, meeting };
      let emailed = true;
      try {
        const w = welcomeEmail(a);
        await sendViaGmail({ to: String(row.email).trim().toLowerCase(), cc: LYMAN, subject: w.subject, html: w.html });
      } catch (e) { console.error("tbar welcome failed", e); emailed = false; }
      try {
        const n = chairNote(a);
        await sendViaGmail({ to: n.to, cc: n.cc, subject: n.subject, html: n.html });
      } catch (e) { console.error("tbar chair note failed", e); emailed = false; }
      return json({ ok: true, role, emailed });
    }

    // T-BAR committee responses for approvers, shown in My Hub.
    if (action === "tbar_responses") {
      if (rank < 4) return json({ error: "Not allowed." }, 403);
      const { data } = await db.from("ebn_volunteer_signups")
        .select("id,name,email,phone,committee,notes,created_at")
        .eq("event_key", "tbar-committee").order("created_at", { ascending: false }).limit(500);
      return json({ ok: true, rows: data ?? [] });
    }

    if (action === "invite") {
      if (rank < 5) return json({ error: "Only the webmaster can invite." }, 403);
      const p = z.object({ email: z.string().trim().email().max(255), name: z.string().trim().max(120).optional(), level: z.enum(LEVELS), origin: z.string().optional() }).safeParse(body);
      if (!p.success) return json({ error: "Enter a valid email and level." }, 400);
      const email = p.data.email.toLowerCase();
      const origin = p.data.origin && ORIGIN_OK.test(p.data.origin) ? p.data.origin : HUB;
      let userId: string | null = null;
      let existing = false;
      const inv = await db.auth.admin.inviteUserByEmail(email, { redirectTo: `${origin}/ebn/set-password`, data: { full_name: p.data.name ?? "" } });
      if (inv.data?.user) userId = inv.data.user.id;
      else {
        // Already has an account: find it and just grant the level.
        for (let page = 1; page <= 10 && !userId; page++) {
          const { data } = await db.auth.admin.listUsers({ page, perPage: 1000 });
          const hit = data?.users.find((x) => x.email?.toLowerCase() === email);
          if (hit) userId = hit.id;
          if (!data || data.users.length < 1000) break;
        }
        existing = true;
        if (!userId) return json({ error: inv.error?.message ?? "Could not send invite." }, 400);
        await sendEmail([email], "You now have access to the Alumni Bulletin",
          wrap(`<p>You've been given <b>${esc(p.data.level)}</b> access to the Alumni Bulletin.</p><p><a href="${origin}/ebn/login">Sign in here</a> with your existing account. Use "Forgot password" if you need a new one.</p>`));
      }
      const { error } = await db.from("ebn_member_roles").upsert({ user_id: userId, email, full_name: p.data.name ?? null, level: p.data.level, invited_by: me.id });
      if (error) return json({ error: error.message }, 400);
      await db.from("ebn_join_requests").update({ status: "approved", reviewed_by: me.id, reviewed_at: new Date().toISOString() }).eq("user_id", userId);
      return json({ ok: true, existing });
    }

    if (action === "set_level" || action === "remove") {
      if (rank < 5) return json({ error: "Only the webmaster can change access." }, 403);
      const p = z.object({ user_id: z.string().uuid(), level: z.enum(LEVELS).optional() }).safeParse(body);
      if (!p.success) return json({ error: "bad request" }, 400);
      const q = action === "remove"
        ? db.from("ebn_member_roles").delete().eq("user_id", p.data.user_id)
        : db.from("ebn_member_roles").update({ level: p.data.level }).eq("user_id", p.data.user_id);
      const { error } = await q;
      return error ? json({ error: error.message }, 400) : json({ ok: true });
    }

    if (action === "notify") {
      const p = z.object({ id: z.string().uuid() }).safeParse(body);
      if (!p.success) return json({ error: "bad request" }, 400);
      const { data: s } = await db.from("ebn_submissions").select("*").eq("id", p.data.id).eq("user_id", me.id).maybeSingle();
      if (!s) return json({ error: "not found" }, 404);
      const { data: approvers } = await db.from("ebn_member_roles").select("email").in("level", ["approver", "webmaster"]);
      const to = [...new Set([OWNER_EMAIL, ...(approvers ?? []).map((a: any) => a.email)])];
      await sendEmail(to, `New Alumni Bulletin ${s.kind} to review: ${s.title}`,
        wrap(`<p><b>${esc(me.email)}</b> sent in a ${esc(s.kind)}: <b>${esc(s.title)}</b>.</p><p><a href="${HUB}/ebn/my-hub">Review it in the approval queue</a></p>`));
      return json({ ok: true });
    }

    if (action === "file_urls") {
      const p = z.object({ id: z.string().uuid() }).safeParse(body);
      if (!p.success) return json({ error: "bad request" }, 400);
      const { data: s } = await db.from("ebn_submissions").select("*").eq("id", p.data.id).maybeSingle();
      if (!s) return json({ error: "not found" }, 404);
      const allowed = rank >= 4 || s.user_id === me.id || (s.kind === "report" && s.status === "approved" && s.share_with_members && rank >= 1);
      if (!allowed) return json({ error: "Not allowed." }, 403);
      const bucket = s.kind === "report" ? "ebn-reports" : s.kind === "video" ? "ebn-videos" : "ebn-media";
      const { data } = await db.storage.from(bucket).createSignedUrls(s.file_paths ?? [], 60 * 60);
      return json({ urls: (data ?? []).map((d) => d.signedUrl).filter(Boolean) });
    }

    if (action === "review") {
      if (rank < 4) return json({ error: "Only approvers can review." }, 403);
      const p = z.object({
        id: z.string().uuid(), decision: z.enum(["approve", "reject"]), note: z.string().max(1000).optional(),
        share: z.boolean().optional(), title: z.string().trim().min(1).max(200).optional(), payload: z.record(z.any()).optional(),
      }).safeParse(body);
      if (!p.success) return json({ error: "bad request" }, 400);
      const { data: s } = await db.from("ebn_submissions").select("*").eq("id", p.data.id).maybeSingle();
      if (!s) return json({ error: "not found" }, 404);
      if (s.status !== "pending") return json({ error: "Already reviewed." }, 409);
      const title = p.data.title ?? s.title;
      const pl = { ...(s.payload ?? {}), ...(p.data.payload ?? {}) } as Record<string, any>;

      if (p.data.decision === "approve") {
        if (s.kind === "photo") {
          let albumId = pl.album_id || null;
          if (!albumId) {
            const { data: a, error } = await db.from("ebn_albums").insert({ title, description: pl.description ?? null, event_date: pl.event_date || null, cover_path: s.file_paths[0] ?? null, published: true }).select("id").single();
            if (error) return json({ error: error.message }, 400);
            albumId = a.id;
          }
          const rows = (s.file_paths as string[]).map((path, i) => ({ album_id: albumId, path, caption: pl.caption ?? null, sort: 1000 + i }));
          if (rows.length) { const { error } = await db.from("ebn_photos").insert(rows); if (error) return json({ error: error.message }, 400); }
        } else if (s.kind === "event") {
          if (pl.type === "update") {
            const { error } = await db.from("ebn_tbar_updates").insert({ title, body: pl.description ?? "", published: true });
            if (error) return json({ error: error.message }, 400);
          } else {
            if (!pl.starts_at) return json({ error: "The event needs a start date and time." }, 400);
            const { error } = await db.from("ebn_events").insert({
              title, starts_at: pl.starts_at, ends_at: pl.ends_at || null, location: pl.location || null,
              online_url: pl.online_url || null, description: pl.description || null, cover_path: s.file_paths[0] ?? null, published: true,
            });
            if (error) return json({ error: error.message }, 400);
          }
        } else if (s.kind === "video") {
          const { error } = await db.from("ebn_videos").insert({
            title, description: pl.description ?? null, video_path: s.file_paths?.[0] ?? null,
            embed_url: pl.embed_url ?? null, event_date: pl.event_date || null, published: true, submission_id: s.id,
          });
          if (error) return json({ error: error.message }, 400);
        } else if (s.kind === "edit") {
          const cols = EDITABLE[pl.target];
          if (!cols || !pl.target_id) return json({ error: "Unknown item to edit." }, 400);
          const changes = Object.fromEntries(Object.entries(pl.changes ?? {}).filter(([k, v]) => cols.includes(k) && v !== "" && v != null));
          if (Object.keys(changes).length) {
            const { error } = await db.from(pl.target).update(changes).eq("id", pl.target_id);
            if (error) return json({ error: error.message }, 400);
          }
        }
      }

      const { error } = await db.from("ebn_submissions").update({
        status: p.data.decision === "approve" ? "approved" : "rejected", title, payload: pl,
        share_with_members: s.kind === "report" ? !!p.data.share : false,
        reviewer_id: me.id, review_note: p.data.note ?? null, reviewed_at: new Date().toISOString(),
      }).eq("id", s.id);
      if (error) return json({ error: error.message }, 400);

      let ownerEmail: string | null = s.submitter_email ?? null;
      if (!ownerEmail && s.user_id) {
        const { data: owner } = await db.auth.admin.getUserById(s.user_id);
        ownerEmail = owner?.user?.email ?? null;
      }
      if (ownerEmail) {
        const ok = p.data.decision === "approve";
        await sendEmail([ownerEmail], ok ? `Approved: ${title}` : `Not approved: ${title}`,
          wrap(ok ? `<p>Good news! Your ${esc(s.kind)} <b>${esc(title)}</b> was approved${s.kind === "photo" || s.kind === "event" || s.kind === "video" ? " and is now on the Alumni Bulletin" : ""}.</p>`
                  : `<p>Your ${esc(s.kind)} <b>${esc(title)}</b> was not approved.</p>${p.data.note ? `<p>Note: ${esc(p.data.note)}</p>` : ""}`)
          + "");
      }
      return json({ ok: true });
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});
