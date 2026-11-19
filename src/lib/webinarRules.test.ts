import { describe, it, expect } from "vitest";
import { dueReminders, reminderCopy, smsNumber, watchTags, dropOff, webinarReport } from "./webinarRules";

const w = { duration_minutes: 60, replay_hours: 48, reminders_enabled: true, sms_enabled: true };
const S = "2026-11-20T00:00:00.000Z"; // 7 PM New York
const reg = (over: Partial<any> = {}) => ({ created_at: "2026-11-17T12:00:00Z", session_start: S, joined_at: null, reminders_stopped: false, phone: "330-555-1234", ...over });
const kinds = (now: string, r = reg(), sent = new Set<string>()) => dueReminders(r, w, new Date(now), sent).map((x) => `${x.kind}:${x.channel}`);

describe("webinar reminders", () => {
  it("confirmation goes out right after sign-up", () => {
    expect(kinds("2026-11-17T12:01:00Z")).toEqual(["confirm:email"]);
  });
  it("24 hour reminder only inside the day before", () => {
    const sent = new Set(["confirm:email"]);
    expect(kinds("2026-11-19T01:00:00Z", reg(), sent)).toEqual(["24h:email"]);
    expect(kinds("2026-11-18T23:00:00Z", reg(), sent)).toEqual([]);
  });
  it("no 24 hour reminder for someone who signed up the same day", () => {
    expect(kinds("2026-11-19T18:00:00Z", reg({ created_at: "2026-11-19T17:00:00Z" }), new Set(["confirm:email"]))).toEqual([]);
  });
  it("1 hour reminder by email and text when texting is on", () => {
    expect(kinds("2026-11-19T23:10:00Z", reg(), new Set(["confirm:email", "24h:email"]))).toEqual(["1h:email", "1h:sms"]);
  });
  it("we're live only for people not in the room yet, first 15 minutes", () => {
    const sent = new Set(["confirm:email", "24h:email", "1h:email", "1h:sms"]);
    expect(kinds("2026-11-20T00:05:00Z", reg(), sent)).toEqual(["live:email", "live:sms"]);
    expect(kinds("2026-11-20T00:05:00Z", reg({ joined_at: "2026-11-20T00:01:00Z" }), sent)).toEqual([]);
    expect(kinds("2026-11-20T00:20:00Z", reg(), sent)).toEqual([]);
  });
  it("missed it replay after the session, then replay ending 12 hours before close", () => {
    const sent = new Set(["confirm:email", "live:email"]);
    expect(kinds("2026-11-20T01:30:00Z", reg(), sent)).toEqual(["missed:email"]);
    sent.add("missed:email");
    expect(kinds("2026-11-21T12:00:00Z", reg(), sent)).toEqual([]);
    expect(kinds("2026-11-21T12:50:00Z", reg(), sent)).toEqual([]);
    expect(kinds("2026-11-21T13:30:00Z", reg(), sent)).toEqual(["ending:email"]);
  });
  it("people who watched get no replay emails", () => {
    expect(kinds("2026-11-20T01:30:00Z", reg({ joined_at: S }), new Set(["confirm:email"]))).toEqual([]);
  });
  it("stopped reminders and turned-off webinars send nothing", () => {
    expect(kinds("2026-11-17T12:01:00Z", reg({ reminders_stopped: true }))).toEqual([]);
    expect(dueReminders(reg(), { ...w, reminders_enabled: false }, new Date("2026-11-17T12:01:00Z"), new Set())).toEqual([]);
  });
  it("texts only to valid numbers", () => {
    expect(smsNumber("(330) 555-1234")).toBe("+13305551234");
    expect(smsNumber("12")).toBeNull();
    expect(kinds("2026-11-19T23:10:00Z", reg({ phone: null }), new Set(["confirm:email", "24h:email"]))).toEqual(["1h:email"]);
  });
  it("A and B versions differ in subject and opening line", () => {
    const d = { first: "Ann", title: "Clarity", when: "7:00 PM", link: "x" };
    const a = reminderCopy("confirm", "A", d), b = reminderCopy("confirm", "B", d);
    expect(a.subject).not.toBe(b.subject);
    expect(a.opening).not.toBe(b.opening);
  });
});

describe("watch tags and reports", () => {
  const row = (o: Partial<any> = {}) => ({ joined_at: null, max_position: 0, watch_seconds: 0, offer_clicked_at: null, purchased_at: null, ab_variant: "A", ...o });
  it("tags follow how far someone went", () => {
    expect(watchTags(row(), 2700)).toEqual(["registered"]);
    expect(watchTags(row({ joined_at: S, max_position: 1200, watch_seconds: 1200 }), 2700)).toEqual(["registered", "attended"]);
    expect(watchTags(row({ joined_at: S, max_position: 2800, watch_seconds: 2800, offer_clicked_at: S, purchased_at: S }), 2700))
      .toEqual(["registered", "attended", "stayed_to_offer", "clicked", "bought"]);
  });
  it("drop-off shows percent still watching", () => {
    const rows = [row({ joined_at: S, max_position: 3600 }), row({ joined_at: S, max_position: 600 })];
    const d = dropOff(rows, 3600, 10);
    expect(d[0]).toBe(100);
    expect(d[2]).toBe(50);
  });
  it("report counts show-up rate with one decimal and per A/B version", () => {
    const rows = [row({ joined_at: S, watch_seconds: 600 }), row(), row({ ab_variant: "B" })];
    const r = webinarReport(rows, null);
    expect(r.showUpRate).toBe(33.3);
    expect(r.avgWatchMinutes).toBe(10);
    expect(r.variants[0]).toEqual({ variant: "A", registered: 2, attended: 1, showUpRate: 50 });
  });
});
