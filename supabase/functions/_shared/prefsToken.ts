// Signed email-preference links: only someone holding the link we emailed
// (or the signed-in owner / an admin) can change that address's settings.
import { signCallback, verifyCallback } from "./callbackSig.ts";

const norm = (email: string) => String(email || "").trim().toLowerCase();

export function prefsKey(email: string): Promise<string> {
  return signCallback("email-prefs", norm(email));
}

export function verifyPrefsKey(email: string, key: string | null | undefined): Promise<boolean> {
  return verifyCallback("email-prefs", norm(email), key ?? null);
}

export async function prefsUrl(origin: string, email: string): Promise<string> {
  const e = norm(email);
  return `${origin}/email/preferences?email=${encodeURIComponent(e)}&k=${await prefsKey(e)}`;
}

/** Rewrites every preference-center link in the HTML into a signed link for this recipient. */
export async function signPrefsLinks(html: string, email: string): Promise<string> {
  const e = norm(email);
  const k = await prefsKey(e);
  return html.replace(
    /(https?:\/\/[^"'\s<>]*\/email\/preferences)\?email=[^"'\s<>&]*(?:&(?:amp;)?k=[0-9a-f]*)?/gi,
    (_m, base) => `${base}?email=${encodeURIComponent(e)}&k=${k}`,
  );
}
