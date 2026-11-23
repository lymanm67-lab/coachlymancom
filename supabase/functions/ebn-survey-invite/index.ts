import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { sendViaGmail } from "../_shared/gmailSend.ts";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { escapeHtml as esc } from "../_shared/escapeHtml.ts";
import { TBAR_COMMITTEES } from "../_shared/tbarCommittees.ts";

// Survey volunteers get one T-BAR committee invite. "submitted" runs right after a survey
// is sent (one row, once); "sweep" is the daily cron that catches anyone missed.
const OWNER = "lymanm67@gmail.com";
const SITE = "https://akroncantonbobcats.com";
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("submitted"), id: z.string().uuid() }),
  z.object({ action: z.literal("sweep") }),
  z.object({ action: z.literal("test") }),
]);

type Row = { id: string; name: string | null; email: string | null; phone: string | null; committees: string[] };

const wrap = (b: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#14271f"><p style="color:#b8860b;font-weight:bold;text-transform:uppercase;letter-spacing:1px">Templeton-Blackburn Alumni Reunion 2028</p>${b}<p style="font-size:12px;color:#667"><a href="${SITE}/ebn/tbar" style="color:#667">Alumni & Friends Updates</a></p></div>`;

function inviteHtml(r: Row) {
  const first = (r.name ?? "").trim().split(/\s+/)[0];
  const picks = r.committees?.length ? `<p>You said these areas interest you: <b>${r.committees.map(esc).join(", ")}</b>.</p>` : "";
  const join = (c: string) => `${SITE}/ebn/tbar-committee?committee=${encodeURIComponent(c)}${r.name ? `&name=${encodeURIComponent(r.name)}` : ""}${r.email ? `&email=${encodeURIComponent(r.email)}` : ""}`;
  // Every committee, picks first, each with its own one-click sign-up link.
  const ordered = [...TBAR_COMMITTEES].sort((a, b) => Number(r.committees?.includes(b.name)) - Number(r.committees?.includes(a.name)));
  const list = `<p style="margin-top:20px"><b>Committees you can join</b></p><ul style="padding-left:18px;line-height:1.5">${ordered.map((c) =>
    `<li style="margin-bottom:10px"><a href="${join(c.name)}" style="color:#04231b;font-weight:bold">${esc(c.name)}</a>${r.committees?.includes(c.name) ? ' <span style="color:#b8860b">(you picked this)</span>' : ""}<br/><span style="font-size:13px;color:#445">${esc(c.description.split(/(?<=\.)\s/)[0])}</span></li>`).join("")}</ul>`;
  return wrap(`<p>Dear ${first ? esc(first) : "friend"},</p>
<p>Thank you for taking the T-BAR interest survey and for raising your hand to help. We would love to have you on the planning committee for the 2028 Templeton-Blackburn Alumni Reunion.</p>${picks}
<p>It takes about 30 seconds to confirm your spot. Tap a committee below, or use this button:</p>
<p><a href="${SITE}/ebn/tbar-committee" style="display:inline-block;background:#d4a017;color:#04231b;padding:12px 22px;border-radius:24px;font-weight:bold;text-decoration:none">Join a committee</a></p>
${list}
<p>You can see the full plan here: <a href="${SITE}/ebn/tbar">${SITE}/ebn/tbar</a></p>
<p>With gratitude,<br/>The T-BAR Planning Committee</p>`);
}

async function invite(db: any, r: Row) {
  await sendViaGmail({ to: r.email!, subject: "Thank you for volunteering: join a T-BAR committee", html: inviteHtml(r), replyTo: "ebnakroncanton@gmail.com" });
  await db.from("ebn_tbar_surveys").update({ committee_invited_at: new Date().toISOString() }).eq("id", r.id);
}

const line = (r: Row) => `<li><b>${esc(r.name || "No name")}</b> (${esc(r.email)})${r.phone ? `, ${esc(r.phone)}` : ""}${r.committees?.length ? `: ${r.committees.map(esc).join(", ")}` : ""}</li>`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const parsed = schema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: "Bad request" }, 400);
    if (parsed.data.action !== "submitted") {
      const fail = authenticateCronRequest(req);
      if (fail) return fail;
    }
    // "test" sends Lyman a sample of both emails; no survey rows are touched.
    if (parsed.data.action === "test") {
      const sample: Row = { id: "test", name: "Sample Volunteer", email: OWNER, phone: "330-555-0100", committees: ["Event Setup & Decor", "Registration and Attendee Services"] };
      await sendViaGmail({ to: OWNER, subject: "[TEST] Thank you for volunteering: join a T-BAR committee", html: inviteHtml(sample), replyTo: "ebnakroncanton@gmail.com" });
      await sendViaGmail({ to: OWNER, subject: "[TEST] New T-BAR survey volunteer: Sample Volunteer", html: wrap(`<p>These survey volunteers were just sent a committee invite:</p><ul style="line-height:1.7">${line(sample)}</ul><p><a href="${SITE}/ebn/tbar#survey-results">See survey leads</a></p>`) });
      return json({ ok: true, test: true });
    }
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    let q = db.from("ebn_tbar_surveys").select("id,name,email,phone,committees")
      .eq("volunteer", true).not("email", "is", null).is("committee_invited_at", null);
    q = parsed.data.action === "submitted" ? q.eq("id", parsed.data.id) : q.order("created_at").limit(40);
    const { data: rows } = await q;
    if (!rows?.length) return json({ ok: true, invited: 0 });

    // Skip people already on the committee sign-up list.
    const emails = rows.map((r: Row) => r.email!.toLowerCase());
    const { data: signed } = await db.from("ebn_volunteer_signups").select("email").like("event_key", "tbar-%").in("email", emails);
    const already = new Set((signed ?? []).map((s: any) => String(s.email).toLowerCase()));

    const sent: Row[] = [];
    for (const r of rows as Row[]) {
      if (already.has(r.email!.toLowerCase())) {
        await db.from("ebn_tbar_surveys").update({ committee_invited_at: new Date().toISOString() }).eq("id", r.id);
        continue;
      }
      try { await invite(db, r); sent.push(r); } catch (e) { console.error("invite failed", r.id, e); }
    }
    if (sent.length) {
      const subj = parsed.data.action === "submitted"
        ? `New T-BAR survey volunteer: ${sent[0].name || "No name"}`
        : `T-BAR survey volunteers invited: ${sent.length}`;
      await sendViaGmail({ to: OWNER, subject: subj, html: wrap(`<p>These survey volunteers were just sent a committee invite:</p><ul style="line-height:1.7">${sent.map(line).join("")}</ul><p><a href="${SITE}/ebn/tbar#survey-results">See survey leads</a></p>`) });
    }
    return json({ ok: true, invited: sent.length });
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong" }, 500);
  }
});
