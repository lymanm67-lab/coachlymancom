// Waitlist sign-up rules shared by the webinar-waitlist function and browser tests.
export type WaitlistInput = { slug: string; firstName: string; email: string };
export type WaitlistParse = { ok: true; value: WaitlistInput } | { ok: false; error: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SLUG = /^[a-z0-9-]{1,80}$/;

/** Check and tidy a waitlist sign-up: trimmed first name (1-60 chars), lowercased email, known slug shape. */
export function parseWaitlist(raw: unknown): WaitlistParse {
  const b = (raw ?? {}) as Record<string, unknown>;
  const slug = String(b.slug ?? "").trim().toLowerCase();
  const firstName = String(b.firstName ?? "").replace(/[\r\n\t]+/g, " ").trim();
  const email = String(b.email ?? "").trim().toLowerCase();
  if (!SLUG.test(slug)) return { ok: false, error: "Unknown webinar." };
  if (!firstName) return { ok: false, error: "Please enter your first name." };
  if (firstName.length > 60) return { ok: false, error: "First name is too long." };
  if (email.length > 255 || !EMAIL.test(email)) return { ok: false, error: "Please enter a valid email." };
  return { ok: true, value: { slug, firstName, email } };
}

/** Split waitlist "seats are open" emails 50/50 by a stable hash of the email. */
export function inviteVariant(email: string): "A" | "B" {
  let h = 0;
  for (const ch of email.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 2 === 0 ? "A" : "B";
}

const EVENT_NAMES: Record<string, { name: string; when: string }> = {
  "i-will-day-1": { name: "From I CAN'T to I WILL 3 Day Challenge", when: "Thursday, December 3 through Saturday, December 5, at 12:00 PM or 7:00 PM Eastern" },
  "dodd-compliance-webinar": { name: "DODD Compliance Made Simple", when: "Thursday, January 7, 2027 at 11:00 AM Eastern" },
};

/** Subject and opening line for the one-time "seats are open" email; versions differ in subject and hook only. */
export function inviteCopy(slug: string, fallbackTitle: string, variant: "A" | "B") {
  const e = EVENT_NAMES[slug] ?? { name: fallbackTitle, when: "" };
  return variant === "A"
    ? { subject: `Seats are open: ${e.name}`, hook: `You asked us to tell you first. Seats for ${e.name} are open now, and they are free.`, ...e }
    : { subject: `Your free seat is waiting`, hook: `Good news. The ${e.name} is ready for you, and your free seat is one click away.`, ...e };
}
