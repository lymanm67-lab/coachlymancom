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
  /** Committees a volunteer would like to join (names from TBAR_COMMITTEES). */
  committees: string[];
  sponsor: boolean;
  /** Explicit permission to receive T-BAR reminder texts; needs a mobile number. */
  text_opt_in: boolean;
};

export const emptyAnswers = (): SurveyAnswers => ({ memorable: [], change_note: "", name: "", email: "", phone: "", volunteer: false, committees: [], sponsor: false, text_opt_in: false });

/** Adds or removes a memorable pick, never holding more than MAX_MEMORABLE. */
export function toggleMemorable(current: string[], pick: string): string[] {
  if (current.includes(pick)) return current.filter((x) => x !== pick);
  if (current.length >= MAX_MEMORABLE) return current;
  return [...current, pick];
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns a plain-language problem with the contact step, or null when it is fine. */
export function contactProblem(a: Pick<SurveyAnswers, "email" | "phone" | "volunteer" | "sponsor"> & { text_opt_in?: boolean }): string | null {
  const email = a.email.trim();
  if ((a.volunteer || a.sponsor) && !email) return "Add your email so the committee can reach you.";
  if (email && !EMAIL.test(email)) return "Please enter a valid email address.";
  if (a.text_opt_in && !a.phone.trim()) return "Add your mobile number to get text reminders.";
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

/** Totals-only survey summary returned by the owner-only ebn_tbar_survey_summary lookup. */
export type SurveySummary = {
  total: number;
  updated_at: string | null;
  volunteers: number;
  sponsors: number;
  comments: number;
  memorable_responses: number;
  memorable: Record<string, number>;
  answers: Partial<Record<SingleKey | PriceKey, Record<string, number>>>;
};

/**
 * Turns server counts into a tally. Only the survey's own options are shown, so
 * typed-in text can never appear on the public dashboard. Shares use `responses`
 * when given (pick-several questions), otherwise everyone who answered.
 */
export function tallyFromCounts(counts: Record<string, number> | undefined, options: string[], responses?: number): Tally {
  const c = counts ?? {};
  const base = responses ?? options.reduce((sum, o) => sum + (c[o] ?? 0), 0);
  return options.map((option) => ({ option, count: c[option] ?? 0, pct: base ? (c[option] ?? 0) / base : 0 }));
}

const share = (t: Tally, picks: string[]) => t.filter((x) => picks.includes(x.option)).reduce((s, x) => s + x.pct, 0);

/** q = the survey question number the figure comes from, or null for overall totals. */
export type KeyNumber = { label: string; value: string; sub: string; q: number | null };

/** Headline numbers for the top of the results dashboard. */
/** Question numbers as they appear on the survey page (question 11 is contact details). */
export const QUESTION_NUMBER = {
  connection: 1, attended: 2, memorable: 3, daytime: 4, recognition: 5, greek: 6,
  party: 7, lodging: 8, pricing: 9, payment_plan: 10, contact: 11,
} as const;

export function surveyKeyNumbers(s: SurveySummary): KeyNumber[] {
  const pct = (n: number) => `${(Math.round(n * 1000) / 10).toFixed(1)}%`;
  const attended = tallyFromCounts(s.answers.attended, SINGLE_QUESTIONS.attended.options);
  const recognition = tallyFromCounts(s.answers.recognition, SINGLE_QUESTIONS.recognition.options);
  const plan = tallyFromCounts(s.answers.payment_plan, SINGLE_QUESTIONS.payment_plan.options);
  const daytime = tallyFromCounts(s.answers.daytime, SINGLE_QUESTIONS.daytime.options);
  const vip = tallyFromCounts(s.answers.vip_view, PRICE_QUESTIONS.vip_view.options);
  // "I would enjoy either" is not a preference, so the card reports who wants a tailgate in the day.
  const tailgate = share(daytime, ["Game-day tailgate", "Picnic that rolls into the tailgate"]);
  const picnicOnly = share(daytime, ["Traditional Alumni Picnic"]);
  const either = share(daytime, ["I would enjoy either"]);
  const anyDay = daytime.some((x) => x.count > 0);
  return [
    { label: "Responses", value: s.total.toLocaleString("en-US"), sub: "Surveys returned so far", q: null },
    { label: "First reunion", value: pct(share(attended, ["Not yet, T-BAR would be my first"])), sub: "Would be coming for the first time", q: QUESTION_NUMBER.attended },
    { label: "Templeton program", value: pct(share(recognition, ["Yes, make it a highlight of the weekend", "Yes, a short tribute is enough"])), sub: "Want a John Newton Templeton recognition", q: QUESTION_NUMBER.recognition },
    { label: "Payment plan", value: pct(share(plan, ["Yes, definitely", "Maybe, it depends on the plan"])), sub: "Would or might use monthly payments", q: QUESTION_NUMBER.payment_plan },
    { label: "VIP interest", value: pct(share(vip, ["Interested", "Maybe"])), sub: "Interested or maybe on the VIP Legacy Pass", q: QUESTION_NUMBER.pricing },
    { label: "Want a tailgate", value: pct(tailgate), sub: anyDay ? `Picked the tailgate or picnic into tailgate. ${pct(picnicOnly)} want the picnic only, ${pct(either)} are fine either way.` : "No answers yet", q: QUESTION_NUMBER.daytime },
    { label: "Ready to help", value: s.volunteers.toLocaleString("en-US"), sub: `Volunteers, plus ${s.sponsors} possible sponsors`, q: QUESTION_NUMBER.contact },
  ];
}

/** Plain "X in Y" wording for a share, e.g. 0.79 -> "4 in 5", 0.5 -> "half". */
export function shareInWords(p: number): string {
  if (p <= 0) return "none";
  if (p >= 0.995) return "everyone";
  if (p < 0.05) return "fewer than 1 in 10";
  const tenths = Math.max(1, Math.min(9, Math.round(p * 10)));
  if (tenths === 5) return "half";
  const g = tenths % 2 === 0 ? 2 : 1;
  return `${tenths / g} in ${10 / g}`;
}

export type StorySlice = { label: string; value: number };
/** One takeaway on the "What the data tells us" card: a headline, what it means, and a pie. */
export type StoryPillar = { key: string; title: string; big: string; headline: string; meaning: string; q: number | null; slices: StorySlice[] };

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const slicesOf = (t: Tally, rename: Record<string, string> = {}): StorySlice[] => t.map((x) => ({ label: rename[x.option] ?? x.option, value: x.count }));

/**
 * The story the numbers tell, rebuilt from live totals so the wording changes as surveys arrive.
 * Pillars with no answers yet are left out.
 */
export function surveyStory(s: SurveySummary): StoryPillar[] {
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  const plan = tallyFromCounts(s.answers.payment_plan, SINGLE_QUESTIONS.payment_plan.options);
  const vip = tallyFromCounts(s.answers.vip_view, PRICE_QUESTIONS.vip_view.options);
  const recognition = tallyFromCounts(s.answers.recognition, SINGLE_QUESTIONS.recognition.options);
  const daytime = tallyFromCounts(s.answers.daytime, SINGLE_QUESTIONS.daytime.options);
  const attended = tallyFromCounts(s.answers.attended, SINGLE_QUESTIONS.attended.options);

  const planYes = share(plan, ["Yes, definitely", "Maybe, it depends on the plan"]);
  const vipOpen = share(vip, ["Interested", "Maybe"]);
  const vipPeople = vip.filter((x) => x.option !== "Pass").reduce((n, x) => n + x.count, 0);
  const honor = share(recognition, ["Yes, make it a highlight of the weekend", "Yes, a short tribute is enough"]);
  const highlight = share(recognition, ["Yes, make it a highlight of the weekend"]);
  const tailgate = share(daytime, ["Game-day tailgate", "Picnic that rolls into the tailgate"]);
  const first = share(attended, ["Not yet, T-BAR would be my first"]);
  const has = (t: Tally) => t.some((x) => x.count > 0);

  const pillars: (StoryPillar | null)[] = [
    has(plan) ? {
      key: "afford", title: "Affordability drives turnout", big: pct(planYes), q: QUESTION_NUMBER.payment_plan,
      headline: `${cap(shareInWords(planYes))} would use or consider a monthly payment plan.`,
      meaning: planYes >= 0.5
        ? "Offer monthly payment plans from the first day tickets go on sale. For many Bobcats, that is what makes the trip possible."
        : "Most people plan to pay in full, so payment plans are a helpful extra rather than a must.",
      slices: slicesOf(plan, { "Yes, definitely": "Yes", "Maybe, it depends on the plan": "Maybe", "No, I would pay in full": "Pay in full" }),
    } : null,
    has(vip) ? {
      key: "vip", title: "Real demand for VIP", big: pct(vipOpen), q: QUESTION_NUMBER.pricing,
      headline: `${pct(vipOpen)} are open to the $${SURVEY_PRICES.vip} VIP Legacy Pass.`,
      meaning: vipPeople >= SURVEY_PRICES.vipLimit
        ? `${vipPeople} people said interested or maybe, more than the ${SURVEY_PRICES.vipLimit} passes available. Expect VIP to sell out early once sales open ${SURVEY_PRICES.vipOnSale}.`
        : `${vipPeople} people said interested or maybe so far, toward ${SURVEY_PRICES.vipLimit} passes. Each VIP pass sends $${SURVEY_PRICES.vipScholarship} to scholarships, so it is worth promoting.`,
      slices: slicesOf(vip),
    } : null,
    has(recognition) ? {
      key: "legacy", title: "Tradition meets game day", big: pct(honor), q: QUESTION_NUMBER.recognition,
      headline: `${cap(shareInWords(honor))} want John Newton Templeton honored at T-BAR 2028.`,
      meaning: `${highlight >= 0.5 ? "Make the Templeton bicentennial a centerpiece of the weekend." : honor >= 0.5 ? "Plan a Templeton tribute: most want one, as a highlight or a short moment." : "Interest is mixed, so keep the tribute short."}${has(daytime) ? ` In the daytime, ${pct(tailgate)} want a game-day tailgate.` : ""}`,
      slices: slicesOf(recognition, { "Yes, make it a highlight of the weekend": "Make it a highlight", "Yes, a short tribute is enough": "Short tribute", "No, keep the focus elsewhere": "No" }),
    } : null,
    has(attended) ? {
      key: "new", title: "New faces are coming", big: pct(first), q: QUESTION_NUMBER.attended,
      headline: `${pct(first)} would be coming to their first reunion.`,
      meaning: first >= 0.3
        ? "T-BAR is reaching alumni who have never been back. Plan a warm welcome for first-timers and explain how the weekend works."
        : "Most are returning reunion-goers, so keep the traditions they love front and center.",
      // First-timers lead so the highlighted slice matches the headline number.
      slices: slicesOf([...attended].reverse(), { "Yes, more than once": "More than once", "Yes, once": "Once", "Not yet, T-BAR would be my first": "First time" }),
    } : null,
    s.total ? {
      key: "help", title: "Momentum before tickets", big: s.volunteers.toLocaleString("en-US"), q: QUESTION_NUMBER.contact,
      headline: `${s.volunteers} ${s.volunteers === 1 ? "volunteer" : "volunteers"} and ${s.sponsors} possible ${s.sponsors === 1 ? "sponsor" : "sponsors"} have stepped up.`,
      meaning: `That is ${pct(s.volunteers / s.total)} of everyone who answered, before a single ticket is sold. Follow up with each one while interest is high.`,
      slices: [{ label: "Volunteered", value: s.volunteers }, { label: "Not yet", value: Math.max(0, s.total - s.volunteers) }],
    } : null,
  ];
  return pillars.filter((p): p is StoryPillar => p !== null);
}
