import { describe, expect, it } from "vitest";
import { BOOKING_URL } from "./bookingDestination";

describe("approved booking destination", () => {
  it("opens Lyman's supplied Koalendar booking page", () => {
    expect(BOOKING_URL).toBe("https://koalendar.com/e/meet-with-lyman-montgomery");
  });
});
