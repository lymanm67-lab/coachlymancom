import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { sendViaGmail } from "../_shared/gmailSend.ts";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { requireAuth } from "../_shared/authGuard.ts";
import { escapeHtml as esc } from "../_shared/escapeHtml.ts";
import { ATTENDING, LEADERS, MEETING, QUESTIONS_DEADLINE_LABEL, STEPS, dedupeRecipients, dueStep, questionsOpen, type StepKey, withLeaders } from "../_shared/meetingRsvpRules.ts";

// December 1 T-BAR meeting reminders with a personal reply link (attendance + questions).
// get/reply: anyone holding a reply link. send: the 9 AM Eastern schedule (each step once per person).
// test: an admin gets a sample. list: replies, for Lyman and Kateri only (contact privacy rule).
const LYMAN = "lymanm67@gmail.com";
const VIEWERS = new Set([LYMAN, "zetaldy90@gmail.com"]);
const SITE = "https://hub.akroncantonbobcats.com";
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("get"), token: z.string().uuid() }),
  z.object({ action: z.literal("reply"), token: z.string().uuid(), attending: z.enum(["yes", "maybe", "no"]), questions: z.string().max(2000).optional() }),
  z.object({ action: z.literal("send") }),
  z.object({ action: z.literal("test"), audience: z.enum(["committee", "leaders"]).optional() }),
  z.object({ action: z.literal("list") }),
  z.object({ action: z.literal("reschedule") }),
  z.object({ action: z.literal("cancel_reminder") }),
]);

const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function agendaPdf() {
  const r = await fetch(MEETING.agendaPdf);
  if (!r.ok) throw new Error(`Agenda PDF ${r.status}`);
  const bytes = new Uint8Array(await r.arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return { filename: "TBAR_December_1_2026_Agenda.pdf", content: btoa(bin), type: "application/pdf" };
}

async function agendaItems(c: any): Promise<{ time?: string; title: string }[]> {
  const { data } = await c.from("ebn_agendas").select("items").eq("meeting_date", "2026-12-01").eq("published", true).limit(1).maybeSingle();
  return ((data?.items ?? []) as any[]).filter((i) => i?.time && i?.title).map((i) => ({ time: String(i.time), title: String(i.title) }));
}

const SUBJECTS: Record<StepKey, string> = {
  nov23: "You're invited: T-BAR planning meeting Tue, Dec 1 at 7 PM (please confirm)",
  nov30: "Next Monday, Jan 4 at 7 PM: T-BAR planning meeting. Confirm and send your questions",
  dec1: "Tonight 7 PM: T-BAR planning meeting on Zoom",
};
const LEADS: Record<StepKey, string> = {
  nov23: "Our next T-BAR 2028 planning meeting is one week from tomorrow, and we would love to have you there. This is where we form the planning committee, nominate chairs and set first priorities for the Templeton-Blackburn Alumni Reunion.",
  nov30: "Our T-BAR 2028 planning meeting is next Monday, January 4. If you have not confirmed yet, it takes ten seconds, and it is a great time to send us your questions so we can cover them.",
  dec1: "Our T-BAR 2028 planning meeting is tonight. Here is your Zoom link and the agenda. Questions are open until one hour before we start.",
};
// National board members and affiliate presidents get wording that fits their role.
const LEADER_LEADS: Record<StepKey, string> = {
  nov23: "On behalf of the Akron/Canton affiliate, I would be honored to have you join our T-BAR 2028 planning meeting. As we build the Templeton-Blackburn Alumni Reunion for every alum, the experience and reach of our national board and affiliate presidents matter. Please join us, share your ideas and help us carry the word to your members.",
  nov30: "Our T-BAR 2028 planning meeting is next Monday, January 4, and your voice as an EBN leader would mean a great deal. Please confirm and send any questions you would like us to cover.",
  dec1: "Our T-BAR 2028 planning meeting is tonight. Here is your Zoom link and the agenda. We would be glad to have you with us, and questions are open until one hour before we start.",
};
const leaderGreet = new Map(LEADERS.map((l) => [l.email, l.greet]));
const FOUNDERS = new Set(["chalkinc@aol.com", "lmcwhite2008@gmail.com"]);

function emailHtml(step: StepKey, name: string | null, token: string, items: { time?: string; title: string }[], answered: string | null, leader = false, email = "") {
  const first = leader ? (leaderGreet.get(email) ?? "EBN Leader") : (name ?? "").trim().split(/\s+/)[0];
  const link = `${SITE}/ebn/rsvp/${token}`;
  const btn = (href: string, label: string, gold = true) =>
    `<a href="${href}" style="display:inline-block;margin:4px 8px 4px 0;background:${gold ? "#d4a017" : "#04231b"};color:${gold ? "#04231b" : "#ffffff"};padding:12px 22px;border-radius:24px;font-weight:bold;text-decoration:none">${label}</a>`;
  const agenda = items.length
    ? `<p style="margin-top:20px"><b>Agenda</b> (full copy attached)</p><table style="border-collapse:collapse;font-size:14px">${items.map((i) => `<tr><td style="padding:3px 12px 3px 0;color:#667;white-space:nowrap">${esc(i.time)}</td><td style="padding:3px 0">${esc(i.title)}</td></tr>`).join("")}</table>`
    : `<p>The full agenda is attached.</p>`;
  const status = answered ? `<p style="background:#f3f7f4;padding:10px 14px;border-radius:8px">Thank you for confirming: <b>${esc(answered)}</b>. You can still change your answer or add questions with the same link.</p>` : "";
  return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#14271f;line-height:1.55">
<p style="color:#b8860b;font-weight:bold;text-transform:uppercase;letter-spacing:1px">Templeton-Blackburn Alumni Reunion 2028</p>
<p>Dear ${first ? esc(first) : "friend"}${FOUNDERS.has(email) ? ", Founding Member, EBN" : ""},</p>
${FOUNDERS.has(email) ? "<p>As a Founding Member of EBN, your vision built the foundation we stand on today, and it would mean a great deal to have you with us.</p>" : ""}
<p>${(leader ? LEADER_LEADS : LEADS)[step]}</p>
<p style="font-size:17px"><b>${MEETING.title}</b><br/>${MEETING.whenLabel}<br/>Virtual on Zoom</p>
${status}
<p>${btn(link, answered ? "Update my answer or add questions" : "Confirm attendance and ask a question")}${btn(MEETING.zoom, "Join on Zoom", false)}</p>
<p><b>Have a question for the committee?</b> Add it on your reply page by <b>${QUESTIONS_DEADLINE_LABEL}</b>, one hour before the meeting, so we can work it into the discussion.</p>
${agenda}
<p style="margin-top:20px">Learn more about T-BAR 2028: <a href="${SITE}/ebn/tbar" style="color:#04231b;font-weight:bold">${SITE}/ebn/tbar</a></p>
<p>With gratitude,<br/><b>Dr. Lyman Montgomery</b><br/>President, Akron/Canton Chapter<br/>Co-Chair, T-BAR 2028 Planning Committee</p>
<p style="font-size:12px;color:#667">${leader ? "You are receiving this as an EBN national board member or affiliate president." : "You are receiving this because you joined or volunteered for the T-BAR planning committee."} Reply to this email if you would rather not get meeting reminders.</p>
</div>`;
}

async function recipients(c: any) {
  const [s, m, v] = await Promise.all([
    c.from("ebn_volunteer_signups").select("name,email").eq("event_key", "tbar-committee").eq("review_status", "approved"),
    c.from("ebn_member_contacts").select("first_name,last_name,email").eq("t_bar_committee", true),
    c.from("ebn_tbar_surveys").select("name,email").eq("volunteer", true).not("email", "is", null),
  ]);
  return withLeaders(dedupeRecipients([
    ...(s.data ?? []),
    ...(m.data ?? []).map((r: any) => ({ email: r.email, name: [r.first_name, r.last_name].filter(Boolean).join(" ") })),
    ...(v.data ?? []),
  ]));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const parsed = schema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: "Bad request" }, 400);
    const p = parsed.data;
    const c = db();

    if (p.action === "get") {
      const { data } = await c.from("ebn_meeting_rsvps").select("name,attending,questions").eq("token", p.token).maybeSingle();
      if (!data) return json({ error: "This reply link is not valid." }, 404);
      return json({ first: (data.name ?? "").split(/\s+/)[0] || null, attending: data.attending, questions: data.questions ?? "", questionsOpen: questionsOpen(new Date()), meetingOver: Date.now() > Date.parse(MEETING.startsAt) + 3600e3 });
    }

    if (p.action === "reply") {
      const { data: row } = await c.from("ebn_meeting_rsvps").select("id,questions").eq("token", p.token).maybeSingle();
      if (!row) return json({ error: "This reply link is not valid." }, 404);
      if (Date.now() > Date.parse(MEETING.startsAt) + 3600e3) return json({ error: "This meeting has ended." }, 400);
      const q = (p.questions ?? "").trim();
      const open = questionsOpen(new Date());
      if (!open && q && q !== (row.questions ?? "")) return json({ error: `Questions closed at ${QUESTIONS_DEADLINE_LABEL}. Bring yours to the meeting.` }, 400);
      const { error } = await c.from("ebn_meeting_rsvps").update({ attending: p.attending, ...(open ? { questions: q || null } : {}), responded_at: new Date().toISOString() }).eq("id", row.id);
      if (error) throw error;
      return json({ ok: true });
    }

    if (p.action === "list") {
      const g = await requireAuth(req);
      if (!g.ok) return json({ error: g.error }, g.status);
      const { data: u } = await c.auth.admin.getUserById(g.userId!);
      if (!VIEWERS.has((u?.user?.email ?? "").toLowerCase())) return json({ allowed: false });
      const { data } = await c.from("ebn_meeting_rsvps").select("name,email,attending,questions,responded_at,sent_steps").eq("meeting_key", MEETING.key).order("responded_at", { ascending: false, nullsFirst: false });
      return json({ allowed: true, rows: data ?? [] });
    }

    if (p.action === "reschedule") {
      const g = await requireAuth(req, { requireAdmin: true });
      if (!g.ok) return json({ error: g.error }, g.status);
      const list = await recipients(c);
      if (list.length) await c.from("ebn_meeting_rsvps").upsert(list.map((r) => ({ meeting_key: MEETING.key, email: r.email, name: r.name })), { onConflict: "meeting_key,email", ignoreDuplicates: true });
      const ok = new Set(list.map((r) => r.email));
      const { data: rows } = await c.from("ebn_meeting_rsvps").select("id,email,name,token,sent_steps").eq("meeting_key", MEETING.key);
      let sent = 0; const failed: string[] = [];
      for (const r of (rows ?? []) as any[]) {
        if (!ok.has(r.email) || r.sent_steps.includes("resched")) continue;
        const { data: claimed } = await c.from("ebn_meeting_rsvps").update({ sent_steps: [...r.sent_steps, "resched"], attending: null }).eq("id", r.id).not("sent_steps", "cs", "{resched}").select("id");
        if (!claimed?.length) continue;
        const first = leaderGreet.get(r.email) ?? ((r.name ?? "").trim().split(/\s+/)[0] || "friend");
        const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#14271f;line-height:1.55">
<p>Dear ${esc(first)}${FOUNDERS.has(r.email) ? ", Founding Member, EBN" : ""},</p>
<p>Thank you so much for your enthusiasm and dedication to planning the Templeton-Blackburn Alumni Reunion (T-BAR 2028).</p>
<p>After hearing from many committee members and alumni who let us know they will be traveling for the holidays throughout December, <b>we are moving our virtual planning meeting from Tuesday, December 1 to Monday, January 4, 2027, from 7:00 PM to 8:00 PM Eastern on Zoom.</b></p>
<p>We want to make sure everyone can be fully present and rested as we kick off the new year and finalize our committee work.</p>
<p><b>New Meeting Details:</b><br/>Date and Time: Monday, January 4, 2027, 7:00 PM to 8:00 PM Eastern<br/>Location: Virtual on Zoom (<a href="${MEETING.zoom}">Direct Zoom Link</a>)<br/>Agenda: Forming chairs and portfolios, proposal milestones, and 2027 priorities.</p>
<p><b>Your Personal RSVP and Questions:</b><br/>Your personalized link remains active. You can confirm your availability for January 4 and submit questions in advance anytime up until 6:00 PM Eastern on the day of the meeting:<br/><a href="${SITE}/ebn/rsvp/${r.token}" style="font-weight:bold">Update My RSVP and Submit Questions</a></p>
<p>Have a safe, restful, and wonderful holiday season with your loved ones. We look forward to gathering together on Monday, January 4!</p>
<p>With gratitude,<br/><b>Dr. Lyman Montgomery</b><br/>President, Akron/Canton Chapter<br/>Co-Chair, T-BAR 2028 Planning Committee</p></div>`;
        try { await sendViaGmail({ to: r.email, replyTo: "ebnakroncanton@gmail.com", subject: "Rescheduled to Jan 4: T-BAR 2028 Planning Meeting", html }); sent++; }
        catch (e) { failed.push((e as Error).message.slice(0, 120)); await c.from("ebn_meeting_rsvps").update({ sent_steps: r.sent_steps }).eq("id", r.id); }
      }
      await sendViaGmail({ to: LYMAN, subject: `Jan 4 reschedule notice sent: ${sent} emails`, html: `<p>The reschedule notice went to <b>${sent}</b> people${failed.length ? `; ${failed.length} failed` : ""}. RSVPs were reset so everyone can confirm for January 4.</p>` }).catch(() => {});
      return json({ sent, failed: failed.length });
    }

    // One-time Dec 1 note: no meeting tonight, it moved to Jan 4. Once per person; only on Dec 1 Eastern.
    if (p.action === "cancel_reminder") {
      const fail = authenticateCronRequest(req);
      if (fail) return fail;
      if (Date.now() >= Date.parse("2026-12-02T05:00:00Z")) return json({ sent: 0, skipped: "past Dec 1" });
      const list = await recipients(c);
      if (list.length) await c.from("ebn_meeting_rsvps").upsert(list.map((r) => ({ meeting_key: MEETING.key, email: r.email, name: r.name })), { onConflict: "meeting_key,email", ignoreDuplicates: true });
      const ok = new Set(list.map((r) => r.email));
      const { data: rows } = await c.from("ebn_meeting_rsvps").select("id,email,name,token,sent_steps").eq("meeting_key", MEETING.key);
      let sent = 0; const failed: string[] = [];
      for (const r of (rows ?? []) as any[]) {
        if (!ok.has(r.email) || r.sent_steps.includes("cancel1201")) continue;
        const { data: claimed } = await c.from("ebn_meeting_rsvps").update({ sent_steps: [...r.sent_steps, "cancel1201"] }).eq("id", r.id).not("sent_steps", "cs", "{cancel1201}").select("id");
        if (!claimed?.length) continue;
        const first = leaderGreet.get(r.email) ?? ((r.name ?? "").trim().split(/\s+/)[0] || "friend");
        const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#14271f;line-height:1.55">
<p>Dear ${esc(first)}${FOUNDERS.has(r.email) ? ", Founding Member, EBN" : ""},</p>
<p>A quick reminder: <b>there is no T-BAR planning meeting tonight, Tuesday, December 1.</b> Tonight's meeting is cancelled, so please do not log on to Zoom.</p>
<p>Because so many of us are traveling for the holidays this month, the meeting is rescheduled:</p>
<p style="font-size:17px"><b>${MEETING.title}</b><br/>${MEETING.whenLabel}<br/>Virtual on Zoom (<a href="${MEETING.zoom}">same Zoom link</a>)</p>
<p>Please take a moment to let us know if you can join us on January 4. You can also send questions for the committee until ${QUESTIONS_DEADLINE_LABEL}.<br/><a href="${SITE}/ebn/rsvp/${r.token}" style="font-weight:bold">Confirm for January 4 or add a question</a></p>
<p>Thank you for your patience, and enjoy the holidays. We will see you in the new year.</p>
<p>With gratitude,<br/><b>Dr. Lyman Montgomery</b><br/>President, Akron/Canton Chapter<br/>Co-Chair, T-BAR 2028 Planning Committee</p></div>`;
        try { await sendViaGmail({ to: r.email, replyTo: "ebnakroncanton@gmail.com", subject: "Reminder: No T-BAR meeting tonight. We meet Monday, January 4 at 7 PM", html }); sent++; }
        catch (e) { failed.push((e as Error).message.slice(0, 120)); await c.from("ebn_meeting_rsvps").update({ sent_steps: r.sent_steps }).eq("id", r.id); }
      }
      await sendViaGmail({ to: LYMAN, subject: `No meeting tonight reminder sent: ${sent} emails`, html: `<p>The reminder that tonight's meeting is cancelled and moved to January 4 went to <b>${sent}</b> people${failed.length ? `; ${failed.length} failed` : ""}.</p>` }).catch(() => {});
      console.log(`meeting rsvp cancel reminder: sent ${sent}, failed ${failed.length}`);
      return json({ sent, failed: failed.length });
    }

    if (p.action === "test") {
      const g = await requireAuth(req, { requireAdmin: true });
      if (!g.ok) return json({ error: g.error }, g.status);
      const { data: row } = await c.from("ebn_meeting_rsvps").upsert({ meeting_key: "test", email: LYMAN, name: "Lyman Montgomery" }, { onConflict: "meeting_key,email" }).select("token").single();
      const [att, items] = await Promise.all([agendaPdf(), agendaItems(c)]);
      const leader = p.audience === "leaders";
      for (const s of STEPS) {
        await sendViaGmail({ to: LYMAN, replyTo: "ebnakroncanton@gmail.com", subject: `[TEST ${leader ? "Leaders " : ""}${s.label}] ${SUBJECTS[s.key]}`, html: emailHtml(s.key, "Lyman Montgomery", row!.token, items, null, leader, leader ? "chalkinc@aol.com" : ""), attachments: [att] });
      }
      return json({ ok: true, sent: STEPS.length });
    }

    // send: called by the schedule; does nothing outside a 9 AM Eastern send window.
    const fail = authenticateCronRequest(req);
    if (fail) return fail;
    const step = dueStep(new Date());
    if (!step) return json({ sent: 0, skipped: "outside send window" });

    const list = await recipients(c);
    const leaders = new Set(list.filter((r) => r.leader).map((r) => r.email));
    if (list.length) await c.from("ebn_meeting_rsvps").upsert(list.map((r) => ({ meeting_key: MEETING.key, email: r.email, name: r.name })), { onConflict: "meeting_key,email", ignoreDuplicates: true });
    const { data: rows } = await c.from("ebn_meeting_rsvps").select("id,email,name,token,attending,sent_steps").eq("meeting_key", MEETING.key);
    const due = (rows ?? []).filter((r: any) => !r.sent_steps.includes(step) && r.attending !== "no");
    const [att, items] = await Promise.all([agendaPdf(), agendaItems(c)]);
    let sent = 0;
    const failed: string[] = [];
    for (const r of due as any[]) {
      // Claim first so a retry never sends the same reminder twice.
      const { data: claimed } = await c.from("ebn_meeting_rsvps").update({ sent_steps: [...r.sent_steps, step] }).eq("id", r.id).not("sent_steps", "cs", `{${step}}`).select("id");
      if (!claimed?.length) continue;
      try {
        await sendViaGmail({ to: r.email, replyTo: "ebnakroncanton@gmail.com", subject: SUBJECTS[step], html: emailHtml(step, r.name, r.token, items, r.attending ? ATTENDING[r.attending as keyof typeof ATTENDING] : null, leaders.has(r.email), r.email), attachments: [att] });
        sent++;
      } catch (e) {
        failed.push((e as Error).message.slice(0, 120));
        await c.from("ebn_meeting_rsvps").update({ sent_steps: r.sent_steps }).eq("id", r.id);
      }
    }
    const all = rows ?? [];
    const count = (a: string) => all.filter((r: any) => r.attending === a).length;
    await sendViaGmail({
      to: LYMAN, subject: `T-BAR Dec 1 reminder sent (${STEPS.find((s) => s.key === step)!.label}): ${sent} emails`,
      html: `<div style="font-family:Arial,sans-serif;padding:16px"><p>The ${esc(STEPS.find((s) => s.key === step)!.label)} reminder went to <b>${sent}</b> people${failed.length ? `; ${failed.length} failed` : ""}. People who said they can't make it were skipped.</p><p>Replies so far: <b>${count("yes")}</b> yes, <b>${count("maybe")}</b> maybe, <b>${count("no")}</b> no, ${all.length - count("yes") - count("maybe") - count("no")} not yet.</p><p><a href="${SITE}/ebn/tbar#dec1-replies">See replies and questions</a></p></div>`,
    }).catch(() => {});
    console.log(`meeting rsvp ${step}: sent ${sent}, failed ${failed.length}`);
    return json({ step, sent, failed: failed.length });
  } catch (e) {
    console.error("ebn-meeting-rsvp", (e as Error).message);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});
