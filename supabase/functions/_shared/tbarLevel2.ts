// Shared by the Level 2 form (re-exported from src/lib/tbarLevel2.ts) and the ebn-level2-import function.
// OUAA Sponsored Event Level 2 Support Application: same questions as
// https://www.ohio.edu/alumni/volunteers/forms/sponsored-event-support-application
export type FieldKind = "text" | "textarea" | "date" | "time" | "radio" | "checks" | "check";
export interface Field { key: string; label: string; kind: FieldKind; options?: string[]; help?: string }
export interface FormSection { title: string; fields: Field[] }
export type Answers = Record<string, string | string[] | boolean>;

const YN = ["Yes", "No"];
export const LEVEL2_SECTIONS: FormSection[] = [
  { title: "Applicant Information", fields: [
    { key: "network", label: "Alumni Network Name", kind: "text" },
    { key: "anr_name", label: "Name", kind: "text" },
    { key: "anr_email", label: "Email", kind: "text" },
    { key: "anr_confirm", label: "I am the Alumni Network Representative for this Alumni Network", kind: "check" },
  ]},
  { title: "Proposed Event Details", fields: [
    { key: "event_name", label: "Event Name", kind: "text" },
    { key: "event_style", label: "Event Style", kind: "radio", options: ["Virtual", "In-person"] },
    { key: "event_type", label: "Event Type", kind: "text" },
    { key: "event_description", label: "Event Description", kind: "textarea" },
    { key: "start_date", label: "Event Start Date", kind: "date" },
    { key: "start_time", label: "Event Start Time", kind: "time" },
    { key: "end_date", label: "Event End Date", kind: "date" },
    { key: "end_time", label: "Event End Time", kind: "time" },
    { key: "virtual_platform", label: "Virtual Platform", kind: "text", help: "Zoom, Microsoft Teams, social media, or another platform?" },
    { key: "venue_name", label: "Venue Name", kind: "text" },
    { key: "venue_address", label: "Venue Location/Address", kind: "textarea" },
    { key: "attendees", label: "Participation Goal/Anticipated Number of Attendees", kind: "text" },
  ]},
  { title: "Proposed Event Partnership", fields: [
    { key: "staff_present", label: "Do you want an OUAA staff member present?", kind: "radio", options: YN, help: "Based on availability." },
    { key: "partnership", label: "Will this be a partnership event?", kind: "radio", options: YN },
    { key: "partnership_explain", label: "Please briefly explain the proposed partnership.", kind: "textarea" },
    { key: "priorities", label: "Which of OUAA's priorities would this event most closely support?", kind: "checks",
      options: ["New Student Recruitment", "Early Engagement", "Mentorship and Professional Development", "Service to the Institution", "Scholarship Support/Philanthropy"] },
    { key: "priorities_explain", label: "Please explain how this event will support the above priorities.", kind: "textarea" },
  ]},
  { title: "Finance", fields: [
    { key: "registration_fee", label: "What is the registration fee?", kind: "text", help: "All registration fees collected go to the OUAA to offset event cost." },
    { key: "expenses", label: "Itemized list of all anticipated expenses and their amounts", kind: "textarea", help: "Example: $200 Food/Catering, $175 Venue" },
  ]},
  { title: "Vendor Information", fields: [
    { key: "vendor_name", label: "Main Vendor Name", kind: "text" },
    { key: "vendor_contact", label: "Main Vendor Sales Contact Name", kind: "text" },
    { key: "vendor_phone", label: "Main Vendor Phone Number", kind: "text" },
    { key: "vendor_email", label: "Main Vendor Email", kind: "text" },
    { key: "other_vendors", label: "Other vendors (name, sales contact, phone, email)", kind: "textarea", help: "Vendor documents are uploaded on the university form." },
  ]},
  { title: "Event Marketing and Promotion", fields: [
    { key: "promote_calendar", label: "Do you want to promote on the OUAA calendar?", kind: "radio", options: YN },
    { key: "email_invite", label: "Do you want an email announcement/invitation created?", kind: "radio", options: YN },
    { key: "poc_name", label: "Event Point of Contact Name", kind: "text" },
    { key: "poc_email", label: "Event Point of Contact Email", kind: "text" },
    { key: "capacity", label: "Event Capacity (if applicable)", kind: "text" },
    { key: "rsvp_deadline", label: "R.S.V.P./Registration Deadline", kind: "date" },
    { key: "optional_info", label: "Any Optional Information to Collect", kind: "textarea", help: "Example: entree choice" },
  ]},
  { title: "Event-in-a-Box", fields: [
    { key: "box", label: "Do you want to receive an event-in-a-box?", kind: "radio", options: YN },
    { key: "box_name", label: "Recipient Name", kind: "text" },
    { key: "box_address", label: "Address", kind: "text" },
    { key: "box_address2", label: "Address 2", kind: "text" },
    { key: "box_city", label: "City/Town", kind: "text" },
    { key: "box_state", label: "State/Province", kind: "text" },
    { key: "box_zip", label: "ZIP/Postal Code", kind: "text" },
    { key: "box_country", label: "Country", kind: "text" },
  ]},
  { title: "Summary and Confirmation", fields: [
    { key: "summary", label: "Summary of Application", kind: "checks", options: ["Yes, I will need event funding", "Yes, I will need an OUAA calendar listing", "Yes, I will need an official email sent from the OUAA", "Yes, I will need an Event-in-a-Box"] },
    { key: "confirm_12wk", label: "I confirm that I am the Alumni Network Representative for my Alumni Network and that I am submitting this application at least 12 weeks prior to the event date.", kind: "check" },
    { key: "confirm_accurate", label: "I confirm that this form is accurate and complete to the best of my knowledge.", kind: "check" },
  ]},
];

export const LEVEL2_DEFAULTS: Answers = {
  network: "Akron/Canton Ebony Bobcat Network",
  event_name: "Templeton-Blackburn Alumni Reunion (T-BAR 2028)",
  event_style: "In-person",
  event_type: "Alumni reunion weekend",
  event_description: "A Fall 2028 reunion weekend in Athens honoring the 200th anniversary of John Newton Templeton's 1828 graduation, Ohio University's first Black graduate, and Martha Jane Hunley Blackburn (Class of 1916), OHIO's first Black woman graduate. The weekend will include a special tribute to Ohio University President Robert G. Wilson, who sponsored Templeton when he entered in 1824, as suggested by EBN Founding Member Dr. Patricia Akerman. Exact dates to be set by the reunion committee.",
  venue_address: "Athens, Ohio",
  attendees: "600 to 1,000",
  partnership: "Yes",
  partnership_explain: "Community partnership with Athens partners, including Visit Athens County, the Athens Area Chamber of Commerce, the Mount Zion Black Cultural Center, the Southeast Ohio History Center, the City of Athens and the Racial Equity Coalition of Appalachia.",
  priorities: ["Service to the Institution", "Scholarship Support/Philanthropy"],
};

export const mergeAnswers = (saved: Answers | null | undefined): Answers => ({ ...LEVEL2_DEFAULTS, ...(saved ?? {}) });

export function answerText(f: Field, a: Answers): string {
  const v = a[f.key];
  if (f.kind === "check") return v ? "Yes" : "No";
  if (Array.isArray(v)) return v.length ? v.join("; ") : "";
  return typeof v === "string" ? v : "";
}

// ---------- Reading an uploaded document into the form ----------
export const LEVEL2_FIELDS: Field[] = LEVEL2_SECTIONS.flatMap((s) => s.fields);
export const MAX_IMPORT_TEXT = 60_000;
export const MAX_IMPORT_IMAGES = 4;
export const MAX_IMPORT_IMAGE_CHARS = 6_000_000;

export interface ImportRequest { text: string; images: string[] }

/** Checks what the browser sent: document text, page photos (data URLs), or both. */
export function parseImportRequest(body: unknown): { ok: true; value: ImportRequest } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  const text = typeof b.text === "string" ? b.text.trim().slice(0, MAX_IMPORT_TEXT) : "";
  const images = Array.isArray(b.images) ? b.images.filter((x): x is string => typeof x === "string" && !!x) : [];
  if (!text && !images.length) return { ok: false, error: "The document looks empty. Try a different file." };
  if (images.length > MAX_IMPORT_IMAGES) return { ok: false, error: `Send at most ${MAX_IMPORT_IMAGES} pages as photos.` };
  for (const i of images) {
    if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(i)) return { ok: false, error: "Photos must be JPG, PNG or WebP." };
    if (i.length > MAX_IMPORT_IMAGE_CHARS) return { ok: false, error: "A page photo is too large." };
  }
  return { ok: true, value: { text, images } };
}

/** JSON schema the AI must answer with: one string per question, "" when the document doesn't say. */
export const LEVEL2_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: LEVEL2_FIELDS.map((f) => f.key),
  properties: Object.fromEntries(LEVEL2_FIELDS.map((f) => [f.key, { type: "string" }])),
} as const;

export function level2Instructions(): string {
  const lines = LEVEL2_FIELDS.map((f) => {
    const how = f.kind === "radio" ? ` Answer exactly one of: ${f.options!.join(" | ")}.`
      : f.kind === "checks" ? ` Answer any of these, separated by "; ": ${f.options!.join(" | ")}.`
      : f.kind === "check" ? ` Answer "Yes" only if the document clearly says so.`
      : f.kind === "date" ? " Answer as YYYY-MM-DD."
      : f.kind === "time" ? " Answer as 24-hour HH:MM."
      : "";
    return `- ${f.key}: ${f.label}.${how}`;
  });
  return [
    "You fill in the Ohio University Alumni Association Sponsored Event Level 2 Support Application from a document the committee uploaded.",
    "Use only facts written in the document. Never guess or invent. Leave a question as an empty string when the document does not answer it.",
    "Write plain text with no markdown and no long dashes.",
    "Questions:",
    ...lines,
  ].join("\n");
}

const clean = (v: unknown, max = 4000) =>
  (typeof v === "string" ? v : "").replace(/\s+[\u2013\u2014]\s+/g, ", ").replace(/[\u2013\u2014]/g, "-").replace(/\*\*?|__/g, "").trim().slice(0, max);

/** Turns the AI's raw answer into form answers, dropping anything that doesn't fit a question. */
export function normalizeImport(raw: Record<string, unknown>): Answers {
  const out: Answers = {};
  for (const f of LEVEL2_FIELDS) {
    const v = clean(raw[f.key]);
    if (!v) continue;
    if (f.kind === "radio") { const o = f.options!.find((x) => x.toLowerCase() === v.toLowerCase()); if (o) out[f.key] = o; }
    else if (f.kind === "checks") {
      const picks = v.split(";").map((x) => x.trim().toLowerCase());
      const list = f.options!.filter((o) => picks.includes(o.toLowerCase()));
      if (list.length) out[f.key] = list;
    }
    else if (f.kind === "check") { if (/^yes$/i.test(v)) out[f.key] = true; }
    else if (f.kind === "date") { if (/^\d{4}-\d{2}-\d{2}$/.test(v)) out[f.key] = v; }
    else if (f.kind === "time") { const m = /^(\d{1,2}):(\d{2})$/.exec(v); if (m && +m[1] < 24 && +m[2] < 60) out[f.key] = `${m[1].padStart(2, "0")}:${m[2]}`; }
    else out[f.key] = f.kind === "text" ? v.slice(0, 500) : v;
  }
  return out;
}

const isBlank = (v: Answers[string] | undefined) => v === undefined || v === false || v === "" || (Array.isArray(v) && v.length === 0) || (typeof v === "string" && !v.trim());

/** Fills only the questions that are still empty; answers already in the form stay. Returns the keys it filled. */
export function fillBlanks(current: Answers, found: Answers): { answers: Answers; filled: string[] } {
  const answers = { ...current };
  const filled: string[] = [];
  for (const [k, v] of Object.entries(found)) {
    if (isBlank(answers[k]) && !isBlank(v)) { answers[k] = v; filled.push(k); }
  }
  return { answers, filled };
}

/**
 * Three-way merge for the shared copy: questions I changed since loading keep my answer,
 * everything else takes the latest saved answer, so a co-chair's newer work is never erased.
 * `conflicts` lists questions both people changed to different answers (mine is kept).
 */
export function mergeSaved(base: Answers, mine: Answers, theirs: Answers): { answers: Answers; conflicts: string[] } {
  const same = (x: unknown, y: unknown) => JSON.stringify(x ?? null) === JSON.stringify(y ?? null);
  const answers: Answers = { ...theirs };
  const conflicts: string[] = [];
  for (const k of new Set([...Object.keys(base), ...Object.keys(mine), ...Object.keys(theirs)])) {
    if (same(mine[k], base[k])) continue;
    if (!same(theirs[k], base[k]) && !same(theirs[k], mine[k])) conflicts.push(k);
    if (mine[k] === undefined) delete answers[k]; else answers[k] = mine[k];
  }
  return { answers, conflicts };
}
