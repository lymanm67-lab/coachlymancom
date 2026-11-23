// The Alumni Bulletin is members-only. These pages stay open to everyone
// (links in emails and social posts must keep working). Everything else on
// the Hub needs a signed-in, approved member.
export const EBN_OPEN_PATHS = [
  "/ebn/rsvp/",          // Dec 1 meeting reply links (prefix: /ebn/rsvp/:token)
  "/ebn/tbar/survey",    // T-BAR interest survey
  "/ebn/tbar-committee", // T-BAR committee sign-up
  "/ebn/headshot",       // committee photo upload link
  "/ebn/login",          // sign in, create account, forgot password
  "/ebn/set-password",   // invite and reset links
  "/ebn/join",           // first-visit welcome page
] as const;

export function isEbnOpenPath(pathname: string): boolean {
  const p = (pathname.split(/[?#]/)[0] || "/").replace(/\/+$/, "") || "/";
  return EBN_OPEN_PATHS.some((o) => (o.endsWith("/") ? p.startsWith(o) && p.length > o.length : p === o));
}

/** Where sign-in sends someone back to; only Hub pages, never another site. */
export function safeEbnNext(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  if (next === "/" || next.startsWith("/ebn")) return next;
  return null;
}
