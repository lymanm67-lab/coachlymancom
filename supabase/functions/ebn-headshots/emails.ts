// Headshot request emails for T-BAR committee members without a photo on the T-BAR page.
export const LYMAN = "lymanm67@gmail.com";
export const HUB = "https://hub.akroncantonbobcats.com";

/** Send dates (New York) for each email: first request, follow-up, last reminder. */
export const SCHEDULE: Record<string, 1 | 2 | 3> = { "2026-11-17": 1, "2026-12-01": 2, "2026-12-08": 3 };

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const firstName = (name: string) => name.replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, "").split(" ")[0];

const SUBJECTS = {
  1: "Your photo for the T-BAR 2028 committee page",
  2: "Reminder: your T-BAR committee photo",
  3: "Last reminder: your T-BAR committee photo",
} as const;

const OPENERS = {
  1: "Thank you for serving on the Templeton-Blackburn Alumni Reunion (T-BAR) 2028 committee. We want everyone who visits the T-BAR page to see the faces behind the reunion, and yours is one we would love to add.",
  2: "A quick follow-up: we still don't have your photo for the T-BAR 2028 committee page, and we would love to add you alongside your fellow committee members.",
  3: "This is our last reminder about your photo for the T-BAR 2028 committee page. If you can send one this week, we will add it right away.",
} as const;

export function headshotEmail(stage: 1 | 2 | 3, name: string, token: string) {
  const link = `${HUB}/ebn/headshot?t=${token}`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#14271f">
<p style="color:#00694E;font-weight:bold;text-transform:uppercase;letter-spacing:1px">T-BAR 2028 Committee</p>
<p>Hi ${esc(firstName(name))},</p>
<p>${OPENERS[stage]}</p>
<p><strong>Two easy ways to send it:</strong></p>
<ol>
<li>Upload it here: <a href="${link}">${link}</a></li>
<li>Or just reply to this email with your photo attached.</li>
</ol>
<p><strong>What works best:</strong> a clear photo of your face and shoulders, facing the camera, in good light. A phone photo is fine.</p>
<p style="text-align:center;margin:24px 0"><a href="${link}" style="background:#00694E;color:#ffffff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Upload my photo</a></p>
<p>Your photo appears on the T-BAR page only after Dr. Montgomery reviews it.</p>
<p>With gratitude,<br/>Dr. Lyman Montgomery<br/>Co-Chair, T-BAR 2028 Planning Committee</p>
<p style="font-size:12px;color:#667"><a href="${HUB}/ebn/tbar" style="color:#667">Akron-Canton Alumni Bulletin</a></p>
</div>`;
  return { subject: SUBJECTS[stage], html };
}

export function receivedNote(name: string) {
  return {
    subject: `New T-BAR headshot from ${name}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#14271f"><p>${esc(name)} just uploaded a headshot for the T-BAR committee page.</p><p>Review it in My Hub, T-BAR section, "Committee headshots": <a href="${HUB}/ebn/my-hub">${HUB}/ebn/my-hub</a></p></div>`,
  };
}
