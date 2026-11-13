import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { sendViaGmail } from "../_shared/gmailSend.ts";

// Bobcat Hub volunteer sign-ups for the three annual service events.
const REPLY_TO = "ebnakroncanton@gmail.com";
const OWNER_EMAIL = "lymanm67@gmail.com";
const HUB = "https://www.akroncantonbobcats.com";

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const schema = z.object({
  event_key: z.enum(["people-feeding-people", "dads-of-distinction", "keep-akron-beautiful", "tbar-committee", "tbar-sponsor", "tbar-volunteer"]),
  name: z.string().trim().min(2, "name").max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(32).optional(),
  text_reminders: z.boolean().optional(),
  guests: z.coerce.number().int().min(0).max(20).optional(),
  notes: z.string().trim().max(600).optional(),
  committee: z.string().trim().max(120).optional(),
  requested_role: z.enum(["member", "chair"]).optional(),
});

// Starting vacant T-BAR chair seats; keep in sync with TBAR_COMMITTEES (chairOpen) in src/lib/tbarCommittee.ts.
// Seats an approver marks filled (ebn_tbar_filled_chairs) are removed at request time.
const OPEN_CHAIRS = new Set([
  "Sponsorship and Fundraising", "Entertainment", "Communications, Marketing and Media",
  "Registration and Attendee Services", "Volunteer Coordinator",
]);

async function sendEmail(to: string[], subject: string, html: string) {
  if (!to.length) return false;
  let ok = true;
  for (const addr of to) {
    try { await sendViaGmail({ to: addr, subject, html }); } catch (e) { console.error("gmail send failed", addr, e); ok = false; }
  }
  return ok;
}

const wrap = (body: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#14271f"><p style="color:#b8860b;font-weight:bold;text-transform:uppercase;letter-spacing:1px">Akron Canton EBN Affiliate</p>${body}<p style="font-size:12px;color:#667">Akron-Canton Bobcat Hub &middot; ${HUB}</p></div>`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const db = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const parsed = schema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: "Please fill in your name and a valid email address." }, 400);
    const p = parsed.data;

    // Same person, same event, twice in five minutes: treat the second one as a double click.
    const since = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const { count } = await db
      .from("ebn_volunteer_signups")
      .select("id", { count: "exact", head: true })
      .eq("event_key", p.event_key)
      .eq("email", p.email.toLowerCase())
      .gte("created_at", since);
    if (count && count > 0) return json({ ok: true, duplicate: true });

    // A signed-in member is tagged as one; an anonymous visitor is not.
    let userId: string | null = null;
    let level: string | null = null;
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    if (token) {
      const { data: u } = await db.auth.getUser(token);
      if (u?.user) {
        userId = u.user.id;
        const { data: r } = await db.rpc("ebn_level_rank", { _uid: u.user.id });
        const rank = Number(r ?? 0);
        level = rank >= 5 ? "webmaster" : rank === 4 ? "approver" : rank === 3 ? "editor" : rank === 2 ? "contributor" : rank === 1 ? "viewer" : null;
      }
    }

    // A chair request counts only while the seat is still open.
    let chairAllowed = false;
    if (p.event_key === "tbar-committee" && p.requested_role === "chair" && OPEN_CHAIRS.has(p.committee ?? "")) {
      const { data: filledRow } = await db.from("ebn_tbar_filled_chairs").select("committee").eq("committee", p.committee!).maybeSingle();
      chairAllowed = !filledRow;
    }

    const { data: row, error } = await db.from("ebn_volunteer_signups").insert({
      event_key: p.event_key,
      event_title: p.event_key === "people-feeding-people"
        ? "Thanksgiving: People Feeding People"
        : p.event_key === "dads-of-distinction"
          ? "Dads of Distinction Luncheon"
          : p.event_key === "tbar-committee"
            ? "T-BAR Committee"
            : p.event_key === "tbar-sponsor"
              ? "T-BAR 2028 Sponsor Interest"
              : p.event_key === "tbar-volunteer"
                ? "T-BAR 2028 Volunteer"
                : "Keep Akron Beautiful Clean Up",
      name: p.name,
      email: p.email.toLowerCase(),
      phone: p.phone || null,
      text_reminders: !!p.text_reminders,
      guests: p.guests ?? 0,
      notes: p.notes || null,
      committee: p.committee || null,
      requested_role: chairAllowed ? "chair" : "member",
      user_id: userId,
      member_level: level,
    }).select("*").single();
    if (error) return json({ error: "We could not save your sign-up. Please try again." }, 400);

    const { data: approvers } = await db.from("ebn_member_roles").select("email").in("level", ["approver", "webmaster"]);
    const to = [...new Set([OWNER_EMAIL, ...(approvers ?? []).map((a: any) => a.email).filter(Boolean)])];
    const lines = [
      `<p><b>${esc(row.name)}</b> (${esc(row.email)}) ${row.event_key === "tbar-sponsor" ? "is interested in sponsoring T-BAR 2028" : `wants to volunteer for <b>${esc(row.event_title)}</b>`}.</p>`,
      `<ul style="padding-left:18px;line-height:1.7">`,
      row.phone ? `<li>Mobile: ${esc(row.phone)}${row.text_reminders ? " (wants text reminders)" : ""}</li>` : "",
      `<li>Guests: ${row.guests}</li>`,
      row.member_level ? `<li>Hub member: ${esc(row.member_level)}</li>` : "",
      row.committee ? `<li>${row.event_key === "tbar-sponsor" ? "Sponsor level" : "Committee"}: ${esc(row.committee)}</li>` : "",
      row.event_key === "tbar-committee" ? `<li>Requested role: <b>${row.requested_role === "chair" ? "Chair (seat is vacant)" : "Member"}</b></li>` : "",
      row.notes ? `<li>Notes: ${esc(row.notes)}</li>` : "",
      `</ul>`,
      `<p><a href="${HUB}/admin/ebn/content">See all volunteer sign-ups</a></p>`,
    ].join("");
    const notified = await sendEmail(to, row.event_key === "tbar-sponsor" ? `T-BAR sponsor interest: ${row.name}` : `Volunteer for ${row.event_title}: ${row.name}`, wrap(lines));

    return json({ ok: true, notified });
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});
