// Only our own sites may be used as return/redirect destinations.
const ALLOWED_HOSTS = new Set([
  "coachlyman.com", "www.coachlyman.com",
  "hub.akroncantonbobcats.com", "akroncantonbobcats.com", "www.akroncantonbobcats.com",
  "coachlymancom.lovable.app", "localhost",
]);
export const DEFAULT_ORIGIN = "https://www.coachlyman.com";

function hostOk(h: string): boolean {
  return ALLOWED_HOSTS.has(h) || h.endsWith(".lovable.app") || h.endsWith(".lovableproject.com");
}

/** Returns the origin of `value` if it is one of our sites, else the fallback. */
export function safeOrigin(value: unknown, fallback = DEFAULT_ORIGIN): string {
  try {
    const u = new URL(String(value ?? ""));
    if ((u.protocol === "https:" || (u.protocol === "http:" && u.hostname === "localhost")) && hostOk(u.hostname)) return u.origin;
  } catch { /* fall through */ }
  return fallback;
}

/** Returns `value` unchanged if it is a full URL on one of our sites, else null. */
export function safeReturnUrl(value: unknown): string | null {
  if (!value) return null;
  try {
    const u = new URL(String(value));
    if (safeOrigin(u.origin, "") === u.origin) return u.toString();
  } catch { /* invalid */ }
  return null;
}
