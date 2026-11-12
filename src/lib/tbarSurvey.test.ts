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
