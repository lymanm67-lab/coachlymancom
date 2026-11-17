export type CommitteeStatus = "officer" | "member" | "pending";
export type CommitteeMember = { name: string; role: string; status: CommitteeStatus; photo?: string; committee?: string };
export type ApprovedSignup = { name: string; committee: string | null; role?: string | null };

/** Card title for an approved chair: "Chair, <committee>". */
export const chairTitle = (committee: string) => "Chair, " + committee;

/** Compares names loosely so "Dr. Jane Doe", "jane doe" and "Jane H Doe" are the same person. */
export const nameKey = (name: string) =>
  name
    .toLowerCase()
    .replace(/\b(dr|esq|mr|mrs|ms)\b\.?/g, "")
    .replace(/[^a-z\s-]/g, "")
    .replace(/[\s-]+/g, " ")
    .trim()
    .split(" ")
    .filter((part, i, parts) => part.length > 1 || i === 0 || i === parts.length - 1)
    .join(" ");

/**
 * Adds approved committee sign-ups to the hand-kept roster.
 * Existing people are never duplicated; an approved invitee moves from pending to member,
 * and a sign-up approved as chair gets a chair card (officers already on the roster never change).
 */
export function mergeApprovedSignups(roster: CommitteeMember[], approved: ApprovedSignup[]): CommitteeMember[] {
  const out = roster.map((m) => ({ ...m }));
  const index = new Map(out.map((m, i) => [nameKey(m.name), i]));
  for (const a of approved) {
    const key = nameKey(a.name);
    if (!key) continue;
    const committee = a.committee?.trim() || undefined;
    const isChair = a.role === "chair" && !!committee;
    const at = index.get(key);
    if (at !== undefined) {
      const m = out[at];
      if (m.status === "officer") continue;
      if (isChair) Object.assign(m, { role: chairTitle(committee!), status: "officer", committee });
      else {
        if (m.status === "pending") m.status = "member";
        if (!m.committee && committee) m.committee = committee;
      }
      continue;
    }
    index.set(key, out.length);
    out.push(isChair
      ? { name: a.name.trim(), role: chairTitle(committee!), status: "officer", committee }
      : { name: a.name.trim(), role: "Member", status: "member", committee });
  }
  return out;
}

export type SeatRole = "member" | "chair";

/**
 * Committees on the T-BAR sign-up form. `chairOpen` marks seats that were vacant when the
 * roster was written; approvers close them from the T-BAR page (ebn_tbar_filled_chairs), and
 * the ebn-volunteer-signup function's OPEN_CHAIRS must list the same starting seats.
 */
export const TBAR_COMMITTEES: { name: string; description: string; chairOpen: boolean }[] = [
  { name: "Sponsorship and Fundraising", chairOpen: true, description: "Recruits sponsors, tracks sponsor benefits and pledges, and coordinates Urban Scholars gifts. This chair is open." },
  { name: "Vendor Contracts", chairOpen: false, description: "Works with food, merchandise and service vendors on applications, fees and agreements, helps secure hotel room blocks, and owns the budget, contract tracking and financial reports." },
  { name: "Vendor Services", chairOpen: false, description: "Builds the vendor fair interest list of food trucks, alumni-owned businesses and merchandise vendors, shares it with the Ohio University Alumni Association, which invites, approves and charges vendors, and helps plan the vendor area with Logistics, led by Chair Denise Jenkins-Agurs." },
  { name: "Events", chairOpen: false, description: "Builds the T-BAR event calendar, confirms dates and venues with Logistics and the university, oversees Event Setup & Decor, and checks each event from setup to close." },
  { name: "Event Setup & Decor", chairOpen: false, description: "Part of the Events committee, under the Events chair. Plans room layouts, decorations, centerpieces, stage and photo backdrops, and handles day-of setup and teardown for every T-BAR event, working with Logistics." },
  { name: "Entertainment", chairOpen: true, description: "Plans music, DJs and performers, and coordinates the step show and the weekend entertainment schedule, and leads photo and video coverage of the weekend. This chair is open." },
  { name: "Program & Legacy", chairOpen: false, description: "Leads legacy recognition and alumni honorees, the VIP Legacy Reception and the Urban Scholars Gala." },
  { name: "Logistics", chairOpen: false, description: "Plans the weekend schedule, event spaces, setup and safety with campus partners, makes sure every event is accessible to all guests, and oversees accommodations, transportation and parking." },
  { name: "Communications, Marketing and Media", chairOpen: false, description: "Owns messaging, outreach, the T-BAR website, updates and student media coverage, led by Chair Kendra Hatcher King." },
  { name: "Registration and Attendee Services", chairOpen: true, description: "Owns ticket types, confirmations, check-in, badges and attendee support. This chair is open." },
  { name: "Alumni & Student Volunteers", chairOpen: true, description: "Recruits, schedules and trains volunteers for every T-BAR event, working with Student Engagement and Logistics. This chair is open." },
  { name: "Historian and Archivist", chairOpen: false, description: "Gathers photos and stories of Templeton, Blackburn and Black alumni history for the VIP Legacy Reception, led by Chair Vincent Briley." },
  { name: "Student Engagement", chairOpen: false, description: "Connects current students with alumni, recruits student volunteers and works with Black student groups." },
  { name: "Legislative Affairs", chairOpen: false, description: "Works with state and local leaders on support, recognition and public partnerships for the reunion." },
];

/** Committees whose chair seat is still open, after removing seats an approver marked filled. */
export const openChairs = (filled: Iterable<string> = []): string[] => {
  const closed = new Set(filled);
  return TBAR_COMMITTEES.filter((c) => c.chairOpen && !closed.has(c.name)).map((c) => c.name);
};

/** Committee name behind an open-position title such as "Chair, Entertainment" or "Chair, Alumni & Student Volunteers". */
export const committeeOfRole = (role: string) => role.replace(/^(Chair|Lead), /, "");

/** Committee description without the "this chair is open" line once the seat is filled. */
export const committeeDescription = (name: string, filled: Iterable<string> = []) => {
  const c = TBAR_COMMITTEES.find((x) => x.name === name);
  if (!c) return "";
  return openChairs(filled).includes(name) ? c.description : c.description.replace(/\s*This (chair|lead role) is open\.$/, "");
};

/** Roles a person may ask for on a committee: Chair only when that seat is vacant. */
export function seatChoices(committee: string | null | undefined, filled: Iterable<string> = []): SeatRole[] {
  return committee && openChairs(filled).includes(committee) ? ["chair", "member"] : ["member"];
}

/** The role to save: a chair request on a filled (or unknown) committee becomes member. */
export const resolveSeat = (committee: string | null | undefined, wanted: SeatRole | null | undefined, filled: Iterable<string> = []): SeatRole =>
  wanted === "chair" && seatChoices(committee, filled).includes("chair") ? "chair" : "member";
