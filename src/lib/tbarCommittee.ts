export type CommitteeStatus = "officer" | "member" | "pending";
export type CommitteeMember = { name: string; role: string; status: CommitteeStatus; photo?: string; committee?: string };
export type ApprovedSignup = { name: string; committee: string | null };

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
 * Existing people are never duplicated; an approved invitee moves from pending to member.
 */
export function mergeApprovedSignups(roster: CommitteeMember[], approved: ApprovedSignup[]): CommitteeMember[] {
  const out = roster.map((m) => ({ ...m }));
  const index = new Map(out.map((m, i) => [nameKey(m.name), i]));
  for (const a of approved) {
    const key = nameKey(a.name);
    if (!key) continue;
    const committee = a.committee?.trim() || undefined;
    const at = index.get(key);
    if (at !== undefined) {
      const m = out[at];
      if (m.status === "pending") m.status = "member";
      if (!m.committee && committee && m.status === "member") m.committee = committee;
      continue;
    }
    index.set(key, out.length);
    out.push({ name: a.name.trim(), role: "Member", status: "member", committee });
  }
  return out;
}

export type SeatRole = "member" | "chair";

/**
 * Committees on the T-BAR sign-up form. `chairOpen` must match the open positions
 * on the T-BAR page (EBNTbar.tsx OPEN_POSITIONS) and OPEN_CHAIRS in the
 * ebn-volunteer-signup function, so Chair is offered only for vacant seats.
 */
export const TBAR_COMMITTEES: { name: string; description: string; chairOpen: boolean }[] = [
  { name: "Sponsorship and Fundraising", chairOpen: true, description: "Recruits sponsors, tracks sponsor benefits and pledges, and coordinates Urban Scholars gifts. This chair is open." },
  { name: "Vendor Contracts", chairOpen: false, description: "Works with food, merchandise and service vendors on applications, fees and agreements, helps secure hotel room blocks, and owns the budget, contract tracking and financial reports." },
  { name: "Events", chairOpen: false, description: "Builds the T-BAR event calendar, confirms dates and venues with Logistics and the university, and checks each event from setup to close." },
  { name: "Entertainment", chairOpen: true, description: "Plans music, DJs and performers, and coordinates the step show and the weekend entertainment schedule, and leads photo and video coverage of the weekend. This chair is open." },
  { name: "Program & Legacy", chairOpen: false, description: "Leads legacy recognition and alumni honorees, the VIP Legacy Reception and the Urban Scholars Gala." },
  { name: "Logistics", chairOpen: false, description: "Plans the weekend schedule, event spaces, setup and safety with campus partners, makes sure every event is accessible to all guests, and oversees accommodations, transportation and parking." },
  { name: "Communications, Marketing and Media", chairOpen: true, description: "Owns messaging, outreach, the T-BAR website, updates and student media coverage. This chair is open." },
  { name: "Registration and Attendee Services", chairOpen: true, description: "Owns ticket types, confirmations, check-in, badges and attendee support. This chair is open." },
  { name: "Volunteer Coordinator", chairOpen: true, description: "Recruits, schedules and trains volunteers for every T-BAR event, working with Student Engagement and Logistics. This lead role is open." },
  { name: "Historian and Archivist", chairOpen: false, description: "Gathers photos and stories of Templeton, Blackburn and Black alumni history for the VIP Legacy Reception, led by Chair Vincent Briley." },
  { name: "Student Engagement", chairOpen: false, description: "Connects current students with alumni, recruits student volunteers and works with Black student groups." },
  { name: "Legislative Affairs", chairOpen: false, description: "Works with state and local leaders on support, recognition and public partnerships for the reunion." },
];

/** Roles a person may ask for on a committee: Chair only when that seat is vacant. */
export function seatChoices(committee: string | null | undefined): SeatRole[] {
  const c = TBAR_COMMITTEES.find((x) => x.name === committee);
  return c?.chairOpen ? ["chair", "member"] : ["member"];
}

/** The role to save: a chair request on a filled (or unknown) committee becomes member. */
export const resolveSeat = (committee: string | null | undefined, wanted: SeatRole | null | undefined): SeatRole =>
  wanted === "chair" && seatChoices(committee).includes("chair") ? "chair" : "member";
