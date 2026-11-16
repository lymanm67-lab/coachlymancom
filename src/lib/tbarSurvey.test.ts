import { describe, expect, it } from "vitest";
import { MAX_MEMORABLE, PRICE_QUESTIONS, SINGLE_QUESTIONS, contactProblem, tally, toggleMemorable } from "./tbarSurvey";

const base = { email: "", phone: "", volunteer: false, sponsor: false };

describe("T-BAR survey rules", () => {
  it("has 11 questions: 8 single choice, memorable picks, pricing and contact", () => {
    expect(Object.keys(SINGLE_QUESTIONS).length + 1 + 1 + 1).toBe(11);
  });

  it("lists every graduation decade from the 1940s through the 2020s", () => {
    const decades = SINGLE_QUESTIONS.connection.options;
    for (const d of ["1940s", "1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"]) {
      expect(decades.some((o) => o.startsWith(d))).toBe(true);
    }
    expect(decades).toContain("Friend, family or supporter");
  });

  it("asks about a John Newton Templeton recognition program", () => {
    expect(SINGLE_QUESTIONS.recognition.q).toContain("John Newton Templeton recognition program");
    expect(SINGLE_QUESTIONS.recognition.options).toHaveLength(4);
  });

  it("allows at most 2 memorable picks", () => {
    expect(MAX_MEMORABLE).toBe(2);
    let picks = toggleMemorable([], "Saturday Alumni Picnic");
    picks = toggleMemorable(picks, "Sunday worship");
    picks = toggleMemorable(picks, "Evening gala and awards");
    expect(picks).toEqual(["Saturday Alumni Picnic", "Sunday worship"]);
    expect(toggleMemorable(picks, "Sunday worship")).toEqual(["Saturday Alumni Picnic"]);
  });

  it("lets people skip contact details unless they offer to volunteer or sponsor", () => {
    expect(contactProblem(base)).toBeNull();
    expect(contactProblem({ ...base, volunteer: true })).not.toBeNull();
    expect(contactProblem({ ...base, sponsor: true })).not.toBeNull();
    expect(contactProblem({ ...base, sponsor: true, email: "a@b.co" })).toBeNull();
  });

  it("only accepts text reminders when a mobile number is given", () => {
    expect(contactProblem({ ...base, text_opt_in: true })).toBe("Add your mobile number to get text reminders.");
    expect(contactProblem({ ...base, text_opt_in: true, phone: "330-555-1234" })).toBeNull();
  });

  it("asks about the approved ticket prices", () => {
    expect(PRICE_QUESTIONS.basic_view.price).toBe("$28.80 to $68.80");
    expect(PRICE_QUESTIONS.all_access_view.price).toBe("$218.80 early bird, $290.80 regular");
    expect(PRICE_QUESTIONS.vip_view.price).toBe("$628, limited to 50 passes");
  });

  it("tallies shares of responses, counting multi picks per person", () => {
    const t = tally([["A", "B"], ["A"], null, "B"], ["A", "B", "C"]);
    expect(t).toEqual([
      { option: "A", count: 2, pct: 2 / 3 },
      { option: "B", count: 2, pct: 2 / 3 },
      { option: "C", count: 0, pct: 0 },
    ]);
  });
});

import { surveyKeyNumbers, tallyFromCounts, type SurveySummary } from "./tbarSurvey";

describe("T-BAR public survey dashboard", () => {
  it("never shows typed-in answers that are not survey options", () => {
    const t = tallyFromCounts({ "Yes, once": 3, "<a href=x>spam</a>": 9 }, SINGLE_QUESTIONS.attended.options);
    expect(t.map((x) => x.option)).toEqual(SINGLE_QUESTIONS.attended.options);
    expect(t.find((x) => x.option === "Yes, once")?.pct).toBe(1);
  });

  it("uses the number of people who answered as the base for pick-several questions", () => {
    const t = tallyFromCounts({ "Sunday worship": 2, "Saturday Alumni Picnic": 4 }, ["Saturday Alumni Picnic", "Sunday worship"], 4);
    expect(t[0].pct).toBe(1);
    expect(t[1].pct).toBe(0.5);
  });

  it("builds key numbers from totals", () => {
    const s: SurveySummary = {
      total: 10, updated_at: null, volunteers: 3, sponsors: 1, comments: 2, memorable_responses: 0, memorable: {},
      answers: {
        attended: { "Not yet, T-BAR would be my first": 4, "Yes, once": 6 },
        recognition: { "Yes, make it a highlight of the weekend": 5, "Yes, a short tribute is enough": 3, "Not sure": 2 },
        payment_plan: { "Yes, definitely": 2, "Maybe, it depends on the plan": 3, "No, I would pay in full": 5 },
        daytime: { "Game-day tailgate": 3, "Picnic that rolls into the tailgate": 2, "Traditional Alumni Picnic": 1, "I would enjoy either": 4 },
      },
    };
    const k = Object.fromEntries(surveyKeyNumbers(s).map((x) => [x.label, x]));
    expect(k["Responses"].value).toBe("10");
    expect(k["First reunion"].value).toBe("40.0%");
    expect(k["Templeton program"].value).toBe("80.0%");
    expect(k["Payment plan"].value).toBe("50.0%");
    // "Either" answers are not counted as a tailgate preference.
    expect(k["Want a tailgate"].value).toBe("50.0%");
    expect(k["Want a tailgate"].sub).toBe("Picked the tailgate or picnic into tailgate. 10.0% want the picnic only, 40.0% are fine either way.");
    expect(k["Ready to help"].value).toBe("3");
  });
});

import { QUESTION_NUMBER as QN } from "./tbarSurvey";
describe("question numbers on results", () => {
  it("match the order on the survey page", () => {
    expect([QN.connection, QN.attended, QN.memorable, QN.daytime, QN.recognition, QN.greek, QN.party, QN.lodging, QN.pricing, QN.payment_plan, QN.contact])
      .toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });
});

import { shareInWords, surveyStory } from "./tbarSurvey";
describe("survey story", () => {
  it("says shares in plain words", () => {
    expect(shareInWords(0.795)).toBe("4 in 5");
    expect(shareInWords(0.39)).toBe("2 in 5");
    expect(shareInWords(0.5)).toBe("half");
    expect(shareInWords(0.03)).toBe("fewer than 1 in 10");
  });

  const base: SurveySummary = { total: 100, updated_at: null, volunteers: 25, sponsors: 4, comments: 0, memorable_responses: 0, memorable: {}, answers: {} };

  it("calls payment plans a must once half or more would use one", () => {
    const yes = surveyStory({ ...base, answers: { payment_plan: { "Yes, definitely": 22, "Maybe, it depends on the plan": 58, "No, I would pay in full": 20 } } });
    const p = yes.find((x) => x.key === "afford")!;
    expect(p.big).toBe("80%");
    expect(p.headline).toBe("4 in 5 would use or consider a monthly payment plan.");
    expect(p.meaning).toMatch(/^Offer monthly payment plans/);
    const no = surveyStory({ ...base, answers: { payment_plan: { "Yes, definitely": 10, "No, I would pay in full": 90 } } });
    expect(no.find((x) => x.key === "afford")!.meaning).toMatch(/^Most people plan to pay in full/);
  });

  it("expects a VIP sellout when interested plus maybe reaches the 50 passes", () => {
    const sold = surveyStory({ ...base, answers: { vip_view: { Interested: 20, Maybe: 30, Pass: 50 } } }).find((x) => x.key === "vip")!;
    expect(sold.big).toBe("50%");
    expect(sold.meaning).toMatch(/^50 people said interested or maybe, more than the 50 passes/);
    const short = surveyStory({ ...base, answers: { vip_view: { Interested: 10, Maybe: 20, Pass: 70 } } }).find((x) => x.key === "vip")!;
    expect(short.meaning).toMatch(/^30 people said interested or maybe so far, toward 50 passes/);
  });

  it("leaves out takeaways with no answers and counts volunteers from totals", () => {
    const s = surveyStory(base);
    expect(s.map((x) => x.key)).toEqual(["help"]);
    expect(s[0].headline).toBe("25 volunteers and 4 possible sponsors have stepped up.");
    expect(s[0].meaning).toMatch(/^That is 25% of everyone who answered/);
  });
});
