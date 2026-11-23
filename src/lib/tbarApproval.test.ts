import { describe, expect, it } from "vitest";
import { NO_TBAR_EMAIL, TBAR_CHAIRS, chairNote, welcomeEmail } from "../../supabase/functions/ebn-hub/tbarApproval";

const DANITA = "dcornute24@gmail.com";
const LYMAN = "lymanm67@gmail.com";

describe("T-BAR committee approval emails", () => {
  it("never copies the people taken off T-BAR email", () => {
    for (const committee of Object.keys(TBAR_CHAIRS)) {
      const n = chairNote({ name: "Ann Example", committee, role: "member", meeting: null });
      expect(n.cc).not.toContain(DANITA);
    }
  });

  it("sends the Events note to the co-chairs, not to the Events chair", () => {
    const n = chairNote({ name: "Ann Example", committee: "Events", role: "member", meeting: null });
    expect(n.to).toBe(LYMAN);
    expect(n.cc).not.toContain(DANITA);
  });

  it("still names the real chair in the welcome email without promising she will reach out", () => {
    const w = welcomeEmail({ name: "Ann Example", committee: "Events", role: "member", meeting: null });
    expect(w.html).toContain("Danita Cornute");
    expect(w.html).not.toContain("who will reach out to you soon");
    expect(w.html).toContain("will connect you with the team");
  });

  it("keeps the usual chair wording for committees whose chair still gets email", () => {
    expect(NO_TBAR_EMAIL.has(TBAR_CHAIRS["Logistics"].email)).toBe(false);
    const w = welcomeEmail({ name: "Ann Example", committee: "Logistics", role: "member", meeting: null });
    expect(w.html).toContain("who will reach out to you soon");
    const n = chairNote({ name: "Ann Example", committee: "Logistics", role: "member", meeting: null });
    expect(n.to).toBe(TBAR_CHAIRS["Logistics"].email);
  });
});
