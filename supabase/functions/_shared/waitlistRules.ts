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
