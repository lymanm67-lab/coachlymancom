export const EBN_VISITED_KEY = "ebn-visited";

export interface FrontDoorInput {
  visited: boolean;
  joined: boolean;
  signedIn: boolean;
  hash: string;
  search: string;
  userAgent: string;
}

/** Send only true first-time visitors on the hub home to the join splash. */
export function shouldShowFrontDoor(i: FrontDoorInput): boolean {
  if (i.visited || i.joined || i.signedIn) return false;
  if (i.hash) return false; // jump links like #join-chapter go straight there
  if (new URLSearchParams(i.search).has("hub")) return false; // explicit "skip splash"
  if (/bot|crawl|spider|slurp|facebookexternalhit|preview/i.test(i.userAgent)) return false;
  return true;
}

export function markEbnVisited() {
  try { localStorage.setItem(EBN_VISITED_KEY, "1"); } catch { /* private mode */ }
}

export function hasEbnVisited() {
  try { return localStorage.getItem(EBN_VISITED_KEY) === "1"; } catch { return true; }
}
