import type { Opportunity } from "./types";

const fmt = (d: Date) =>
  d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export const buildGoogleCalendarUrl = (opp: Opportunity, opts?: {
  start?: Date; durationMinutes?: number;
}) => {
  const start = opts?.start ?? (opp.booked_date ? new Date(opp.booked_date) : nextWeekdayAt(10));
  const end = new Date(start.getTime() + (opts?.durationMinutes ?? 60) * 60_000);

  const title = `PASS: ${opp.name}${opp.platform_type ? ` (${opp.platform_type.replace(/_/g, " ")})` : ""}`;
  const detailsLines = [
    `Opportunity: ${opp.name}`,
    opp.contact_name ? `Contact: ${opp.contact_name}` : null,
    opp.contact_email ? `Email: ${opp.contact_email}` : null,
    opp.contact_phone ? `Phone: ${opp.contact_phone}` : null,
    opp.website ? `Website: ${opp.website}` : null,
    opp.audience_description ? `Audience: ${opp.audience_description}` : null,
    opp.notes ? `\nNotes:\n${opp.notes}` : null,
  ].filter(Boolean);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: detailsLines.join("\n"),
    location: opp.location ?? "",
  });
  if (opp.contact_email) params.set("add", opp.contact_email);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

const nextWeekdayAt = (hour: number) => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  d.setHours(hour, 0, 0, 0);
  return d;
};
