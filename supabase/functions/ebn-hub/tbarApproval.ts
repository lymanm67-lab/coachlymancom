// T-BAR committee approval emails. Chair contacts live here (server only) so they never ship to browsers.
// Keep committee names in sync with TBAR_COMMITTEES in src/lib/tbarCommittee.ts.

export const LYMAN = "lymanm67@gmail.com";
export const APRIL = "hartlaw1@sbcglobal.net";
export const DANITA = "dcornute24@gmail.com";

/** People Lyman took off T-BAR email on Nov 23, 2026. They keep their committee role on the page; no T-BAR email goes to them. */
export const NO_TBAR_EMAIL = new Set([DANITA]);
export const TBAR_PAGE = "https://hub.akroncantonbobcats.com/ebn/tbar";

/** Starting vacant seats; ebn_tbar_filled_chairs rows are subtracted at approval time. */
export const OPEN_CHAIRS = new Set([
  "Sponsorship and Fundraising", "Entertainment",
  "Registration and Attendee Services", "Alumni & Student Volunteers",
]);

/** Sitting chair for each committee whose seat was filled when the roster was written. */
export const TBAR_CHAIRS: Record<string, { name: string; email: string }> = {
  "Events": { name: "Danita Cornute", email: DANITA },
  // Event Setup & Decor sits under the Events chair, so its notices go to Danita too.
  "Event Setup & Decor": { name: "Danita Cornute", email: DANITA },
  "Vendor Contracts": { name: "April Hart, Esq.", email: APRIL },
  "Vendor Services": { name: "Denise Jenkins-Agurs", email: "denise@msdenisellc.com" },
  "Logistics": { name: "Dr. Lillian Williams", email: "lillianwilliams924@gmail.com" },
  "Student Engagement": { name: "Kenyetta Borden", email: "bordenk612@gmail.com" },
  "Program & Legacy": { name: "Joshua Cosper", email: "jcosper2@gmail.com" },
  "Legislative Affairs": { name: "Tracy Carter", email: "tcarter1614@sbcglobal.net" },
  "Communications, Marketing and Media": { name: "Kendra Hatcher King", email: "kendrahking@alum.northwestern.edu" },
  "Historian and Archivist": { name: "Vincent Briley", email: "vincentbriley@gmail.com" },
  "Registration and Attendee Services": { name: "Lynnette Henderson", email: "lynnettehenderson@gmail.com" },
  "Entertainment": { name: "Jeff Roberson", email: "jeffjroberson@gmail.com" },
};

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const first = (n: string) => n.trim().split(/\s+/)[0] || "Bobcat";
const btn = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:#0b3d24;color:#ffffff;padding:11px 18px;border-radius:6px;text-decoration:none;font-weight:700;margin:4px 6px 4px 0">${label}</a>`;
const wrap = (body: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#14271f"><p style="color:#b8860b;font-weight:bold;text-transform:uppercase;letter-spacing:1px">T-BAR 2028 Planning Committee</p>${body}<p style="margin-top:22px">Go Bobcats!<br/>Akron/Canton Ebony Bobcat Network</p></div>`;

export type Meeting = { date: string; time: string; zoom: string } | null;
export type Approval = { name: string; email?: string; committee: string; role: "member" | "chair"; meeting: Meeting };

const meetingBlock = (m: Meeting) => m
  ? `<p><strong>Next planning meeting:</strong> ${esc(m.date)} at ${esc(m.time)} Eastern on Zoom.</p>${btn(m.zoom, "Join on Zoom")}`
  : `<p>We'll email you the next planning meeting date and Zoom link.</p>`;

export function welcomeEmail(a: Approval) {
  const chair = TBAR_CHAIRS[a.committee];
  // A chair taken off T-BAR email is still the chair, but the co-chairs make the introduction.
  const chairReachesOut = chair && !NO_TBAR_EMAIL.has(chair.email);
  const isChair = a.role === "chair";
  const subject = isChair ? `You're the new T-BAR ${a.committee} chair` : `Welcome to the T-BAR ${a.committee} committee`;
  const seat = isChair
    ? `<p>You're approved as <strong>Chair of the ${esc(a.committee)} committee</strong>. Thank you for stepping up to lead this team. Dr. Lyman Montgomery and April Hart, Esq., Planning Committee Co-Chairs, will follow up with your next steps.</p>`
    : `<p>You're approved as a <strong>member of the ${esc(a.committee)} committee</strong>.</p>` + (chair
      ? chairReachesOut
        ? `<p>Your committee chair is <strong>${esc(chair.name)}</strong>, who will reach out to you soon.</p>`
        : `<p>Your committee chair is <strong>${esc(chair.name)}</strong>. Dr. Lyman Montgomery and April Hart, Esq., Planning Committee Co-Chairs, will connect you with the team.</p>`
      : `<p>This committee's chair seat is still open, so Dr. Lyman Montgomery and April Hart, Esq., Planning Committee Co-Chairs, are your contacts for now.</p>`);
  const html = wrap(`<p>Hi ${esc(first(a.name))},</p>
<p>Thank you for joining the planning team for the Templeton-Blackburn Alumni Reunion (T-BAR) 2028 at Ohio University.</p>
${seat}
${meetingBlock(a.meeting)}
<p>Committees, the timeline and survey results are on the T-BAR page.</p>${btn(TBAR_PAGE, "Open the T-BAR page")}
<p>Questions? Just reply to this email.</p>`);
  return { subject, html };
}

/** Note to the committee chair (or the co-chairs when the seat is open), CC Lyman and April. */
export function chairNote(a: Approval) {
  const chair = TBAR_CHAIRS[a.committee];
  const isChair = a.role === "chair";
  // Lyman took Danita off T-BAR email on Nov 23, 2026: she stays Chair, Events on the page, but no note goes to her.
  const notify = chair && !isChair && !NO_TBAR_EMAIL.has(chair.email) ? chair : null;
  const to = notify ? notify.email : LYMAN;
  const cc = [LYMAN, APRIL].filter((e) => e !== to).join(", ");
  const hello = notify ? first(notify.name) : "Lyman and April";
  const subject = isChair ? `New T-BAR chair: ${a.name}, ${a.committee}` : `New T-BAR member: ${a.name} joined ${a.committee}`;
  const what = isChair
    ? `<p><strong>${esc(a.name)}</strong> was approved as <strong>Chair of ${esc(a.committee)}</strong>. That chair seat is now closed on the T-BAR page.</p>`
    : `<p><strong>${esc(a.name)}</strong> was approved to join <strong>${esc(a.committee)}</strong> as a member.` + (chair ? "" : " This committee still needs a chair.") + `</p>`;
  const contact = a.email ? `<p><strong>Email:</strong> <a href="mailto:${esc(a.email)}">${esc(a.email)}</a></p>` : "";
  const html = wrap(`<p>Hi ${esc(hello)},</p>
${what}
${contact}
<p>They've been sent a welcome email with the next meeting details. Please welcome them at the next planning meeting${chair && !isChair ? " and loop them into your committee's work" : ""}.</p>
${btn(TBAR_PAGE, "See the committee roster")}`);
  return { to, cc, subject, html };
}
