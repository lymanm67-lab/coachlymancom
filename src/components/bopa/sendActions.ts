// Helpers for one-click send actions from BOPA pitch drafts.
// Pure frontend: opens the user's mail/sms client via mailto:/sms: URIs.

const TYPE_SUBJECTS: Record<string, string> = {
  "outreach-email": "Quick idea for {name}",
  "dm-script": "Hello from Coach Lyman",
  "follow-up": "Following up — {name}",
  "guest-pitch": "Podcast guest idea for {name}",
  "webinar-proposal": "Webinar collaboration with {name}",
  "audience-fit-summary": "Audience fit notes — {name}",
};

export const buildSubject = (draftType: string, opportunityName: string): string => {
  const tpl = TYPE_SUBJECTS[draftType] ?? "Hello from Coach Lyman";
  return tpl.replace("{name}", opportunityName);
};

// Strip a leading "Subject: ..." line from AI-generated content if present,
// and use it as the email subject instead. Returns { subject, body }.
export const splitSubjectAndBody = (
  content: string,
  fallbackSubject: string,
): { subject: string; body: string } => {
  const lines = content.trimStart().split(/\r?\n/);
  const first = lines[0] ?? "";
  const m = first.match(/^\s*subject\s*:\s*(.+?)\s*$/i);
  if (m) {
    const body = lines.slice(1).join("\n").replace(/^\s*\n/, "");
    return { subject: m[1], body };
  }
  return { subject: fallbackSubject, body: content };
};

export const buildMailtoUrl = (
  toEmail: string | null | undefined,
  subject: string,
  body: string,
): string => {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const qs = params.toString().replace(/\+/g, "%20");
  return `mailto:${toEmail ?? ""}?${qs}`;
};

export const buildSmsUrl = (
  toPhone: string | null | undefined,
  body: string,
): string => {
  const params = new URLSearchParams();
  if (body) params.set("body", body);
  const qs = params.toString().replace(/\+/g, "%20");
  // iOS uses sms:NUMBER&body=..., Android uses sms:NUMBER?body=...
  // The ?body= form works on both modern platforms.
  return `sms:${(toPhone ?? "").replace(/\s+/g, "")}?${qs}`;
};

export const openInNewTab = (url: string) => {
  // Use location assignment for mailto:/sms: so the OS handler picks it up reliably.
  window.location.href = url;
};
