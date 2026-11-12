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
