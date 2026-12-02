// The Alumni Bulletin is members-only. These pages stay open to everyone
// (links in emails and social posts must keep working). Everything else on
// the Hub needs a signed-in, approved member.
export const EBN_OPEN_PATHS: readonly string[] = [];

/** Called only with identity returned by auth.getUser and the server's membership RPC. */
export function canUsePrivateBulletin(email: string | undefined, level: string | null): boolean {
  return email?.toLowerCase() === "lymanm67@gmail.com" && level === "webmaster";
}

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
