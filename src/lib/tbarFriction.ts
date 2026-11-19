/**
 * Frustrations in survey question 3 comments, sorted by keyword rules (free, no AI).
 * Each area carries the committee that owns it and the steps we plan to take.
 */
export type FrictionKey = "lodging" | "location" | "greek" | "parking" | "cost" | "students" | "timing" | "fun";
export type FrictionArea = { key: FrictionKey; title: string; owner: string; words: RegExp; actions: string[] };

export const FRICTION_AREAS: FrictionArea[] = [
  { key: "lodging", title: "Hotel prices and housing", owner: "Logistics",
    words: /hotel|lodging|housing|accommodation|price hike|room/i,
    actions: ["Lock negotiated room blocks early.", "Add hotel blocks in nearby towns with a shuttle.", "Publish hotel rates as soon as they are set."] },
  { key: "location", title: "Feelings about Athens and OU", owner: "Program & Legacy",
    words: /athens|kicked us out|taken advantage|begging|embarrass|ridiculous|ohio university|\bou\b|cancel/i,
    actions: ["Say it plainly: this is a Committee-led reunion, not an OU-led one. OU handles space, registrations and payment processing; the Committee decides.", "Share what OU provides (space, registration and payment processing) and what the Committee controls (program, events and decisions).", "Acknowledge the record: President Gonzalez's April 27, 2025 email blamed federal guidance and Ohio Senate Bill 1, but it went privately to individuals. Akron-Canton's own letter got no reply, so the Committee keeps asking for public accountability while alumni lead the reunion on our own terms.", "Center the weekend on honoring John Newton Templeton and Martha Jane Hunley Blackburn, the first Black graduates of OU, in a meaningful way."] },
  { key: "greek", title: "Too centered on Greek life", owner: "Program & Legacy",
    words: /greek|non greek|non-greek|separating|individual groups|inclusive/i,
    actions: ["Balance Greek events with open-to-all mixers.", "Add reunions for choirs, BSCPB and other groups.", "Mark each event 'everyone welcome' on the schedule."] },
  { key: "parking", title: "Parking and getting around", owner: "Logistics",
    words: /parking|shuttle/i,
    actions: ["Reserve alumni parking near main events.", "Run shuttles between hotels and events."] },
  { key: "cost", title: "Ticket and event costs", owner: "Registration and Attendee Services",
    words: /cost|price point|expensive|afford/i,
    actions: ["Promote General and Student tickets beside the Gala.", "Lead every ticket message with the monthly payment plan."] },
  { key: "students", title: "Too little time with current students", owner: "Alumni & Student Volunteers",
    words: /student|mentor|sb1|undergrad/i,
    actions: ["Plan an alumni and student mentoring hour.", "Share how alumni can support students after SB1."] },
  { key: "timing", title: "Timing, weather and overlap", owner: "Events",
    words: /cold|weather|overlap|interfere|semester/i,
    actions: ["August is the sweet spot: vacations are wrapping up, students are back on campus, and the weather is better for the picnic and tailgate.", "Keep daytime and evening events from overlapping so nobody has to choose.", "Plan a small-scale September moment to honor Templeton's actual graduation month."] },
  { key: "fun", title: "Not enough to do in the evenings", owner: "Entertainment",
    words: /entertainment|concert|talent show|step show|dj|comedy|party|mixer|things to do|evening/i,
    actions: ["Book one headline act (concert, comedy or step show) and announce it early.", "Add an adults-only evening mixer with a DJ.", "Publish the full schedule so no two events compete."] },
];

/**
 * Comments sent to the committee outside the survey (email, messages), shown in the
 * frustrations section without names. Kept here so they never inflate the survey totals.
 */
export const EXTRA_FRICTION_COMMENTS: string[] = [
  "I have attended every Black Alumni Reunion since graduating in 1989. I will forever cherish the beautiful memories and bonds formed at OU and those reunions - not to mention what we were able to accomplish in building a strong Black alumni base and a scholarship endowment. My love for my fellow Black alums remains but, unless and until Ohio University accounts for its cancellation of the 2025 reunion and its failure to stand up for Black students and alums, it is dead to me. Claiming that its actions were mandated by SB 1 is woefully insufficient and a rouse. Has there been such an accounting? Why are we now able to hold a reunion? The fact that the name is being changed and that it is being scheduled for the summer only reinforces my belief that OU stands firm in its decision and does not truly value us or our contributions to the university. I have no interest in sitting at a table where only crumbs are being served.",
];

/** Groups comments under each frustration area; one comment can fall in several. Empty areas are left out. */
export function groupFriction(comments: string[]): { area: FrictionArea; comments: string[] }[] {
  return FRICTION_AREAS
    .map((area) => ({ area, comments: comments.filter((c) => area.words.test(c)) }))
    .filter((g) => g.comments.length > 0)
    .sort((a, b) => b.comments.length - a.comments.length);
}
