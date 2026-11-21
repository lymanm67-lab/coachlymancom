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
  event_description: "A Fall 2028 reunion weekend in Athens honoring the 200th anniversary of John Newton Templeton's 1828 graduation, Ohio University's first Black graduate, and Martha Jane Hunley Blackburn (Class of 1916), OHIO's first Black woman graduate. Exact dates to be set by the reunion committee.",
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
