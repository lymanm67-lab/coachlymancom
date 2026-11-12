/**
 * T-BAR 2028 community survey: the 11 questions, answer rules and result tallies.
 * The public survey page and the committee results panel both read this file.
 */

/**
 * Prices shown when the survey launched (Nov 2026). Frozen so every answer rates the same offer;
 * the current T-BAR prices live in src/lib/tbar2028.ts.
 */
export const SURVEY_PRICES = {
  basic: { early: 28.8, regular: 48.8, onsite: 68.8 },
  allAccess: { early: 218.8, regular: 290.8, onsite: 340.8 },
  vip: 628, vipLimit: 50, vipScholarship: 100, vipOnSale: "March 1, 2027", allAccessSavingsPct: 37.5,
} as const;
const P = SURVEY_PRICES;
const money = (n: number) => `$${n.toFixed(2)}`;

export type SingleKey = "connection" | "attended" | "daytime" | "greek" | "party" | "lodging" | "payment_plan" | "recognition";
export type PriceKey = "basic_view" | "all_access_view" | "vip_view";

export const MAX_MEMORABLE = 2;

export const SINGLE_QUESTIONS: Record<SingleKey, { q: string; options: string[] }> = {
  connection: { q: "What is your Ohio University connection?", options: ["1940s alum", "1950s alum", "1960s alum", "1970s alum", "1980s alum", "1990s alum", "2000s alum", "2010s alum", "2020s alum or current student", "Friend, family or supporter"] },
  attended: { q: "Have you been to an Ohio University Black Alumni Reunion (BAR) before?", options: ["Yes, more than once", "Yes, once", "Not yet, T-BAR would be my first"] },
  daytime: {
    q: "Past Black Alumni Reunions (BAR) had the Saturday Alumni Picnic. T-BAR 2028 is paired with the HBCU football game. Which daytime setup do you prefer?",
    options: ["Traditional Alumni Picnic", "Game-day tailgate", "Picnic that rolls into the tailgate", "I would enjoy either"],
  },
  greek: {
    q: "Are you a member of a Divine Nine fraternity or sorority?",
    options: ["Alpha Phi Alpha", "Alpha Kappa Alpha", "Kappa Alpha Psi", "Omega Psi Phi", "Delta Sigma Theta", "Phi Beta Sigma", "Zeta Phi Beta", "Sigma Gamma Rho", "Iota Phi Theta", "Not a member"],
  },
  party: { q: "Who would you bring to Athens in August 2028?", options: ["Just me", "My spouse or partner", "My family and children", "A group of classmates or my line"] },
  lodging: {
    q: "Where would you stay?",
    options: ["A room in the official Athens hotel block", "A nearby town hotel, with a shuttle", "A campus residence hall, if offered", "A rental, or with friends", "I live nearby, no room needed"],
  },
  recognition: {
    q: "2028 marks 200 years since John Newton Templeton graduated from Ohio University. Would you like a John Newton Templeton recognition program at T-BAR 2028?",
    options: ["Yes, make it a highlight of the weekend", "Yes, a short tribute is enough", "Not sure", "No, keep the focus elsewhere"],
  },
  payment_plan: { q: "Would you use a monthly payment plan to lock in your ticket?", options: ["Yes, definitely", "Maybe, it depends on the plan", "No, I would pay in full"] },
};

export const MEMORABLE = {
  q: `What made past Black Alumni Reunions (BAR) most memorable for you? Pick up to ${MAX_MEMORABLE}.`,
  options: ["Saturday Alumni Picnic", "Greek stroll and step show", "Evening gala and awards", "Reconnecting with classmates", "Walking campus and Athens", "Sunday worship"],
};

export const PRICE_QUESTIONS: Record<PriceKey, { label: string; price: string; options: string[] }> = {
  basic_view: { label: "Basic event pass", price: `${money(P.basic.early)} to ${money(P.basic.onsite)}`, options: ["Good value", "Fair", "Too high"] },
  all_access_view: { label: "All Access pass", price: `${money(P.allAccess.early)} early bird, ${money(P.allAccess.regular)} regular`, options: ["Definitely", "Likely", "Maybe", "Unlikely"] },
  vip_view: { label: "VIP Legacy Pass", price: `$${P.vip}, limited to ${P.vipLimit} passes`, options: ["Interested", "Maybe", "Pass"] },
};

export type SurveyAnswers = Partial<Record<SingleKey | PriceKey, string>> & {
  memorable: string[];
  change_note: string;
  name: string;
  email: string;
  phone: string;
  volunteer: boolean;
  sponsor: boolean;
};

export const emptyAnswers = (): SurveyAnswers => ({ memorable: [], change_note: "", name: "", email: "", phone: "", volunteer: false, sponsor: false });

/** Adds or removes a memorable pick, never holding more than MAX_MEMORABLE. */
export function toggleMemorable(current: string[], pick: string): string[] {
  if (current.includes(pick)) return current.filter((x) => x !== pick);
  if (current.length >= MAX_MEMORABLE) return current;
  return [...current, pick];
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns a plain-language problem with the contact step, or null when it is fine. */
export function contactProblem(a: Pick<SurveyAnswers, "email" | "phone" | "volunteer" | "sponsor">): string | null {
  const email = a.email.trim();
  if ((a.volunteer || a.sponsor) && !email) return "Add your email so the committee can reach you.";
  if (email && !EMAIL.test(email)) return "Please enter a valid email address.";
  if (a.phone.trim() && a.phone.replace(/\D/g, "").length < 10) return "A mobile number needs 10 digits, or leave it blank.";
  return null;
}

export type Tally = { option: string; count: number; pct: number }[];

/** Counts each option (in question order, plus any unknown answers) with its share of responses. */
export function tally(values: (string | string[] | null | undefined)[], options: string[]): Tally {
  const counts = new Map<string, number>(options.map((o) => [o, 0]));
  let responses = 0;
  for (const v of values) {
    const list = Array.isArray(v) ? v : v ? [v] : [];
    if (list.length) responses += 1;
    for (const x of list) counts.set(x, (counts.get(x) ?? 0) + 1);
  }
  return [...counts].map(([option, count]) => ({ option, count, pct: responses ? count / responses : 0 }));
}
