// Branded HTML email inviting the list to a live podcast recording on Zoom.
// Open tracking and click tracking are handled by the broadcast sender, so the
// Zoom button below is rewritten into a tracked link at send time.

export type InviteVariant = "A" | "B";
export type InviteSegment = "growth-tools" | "dodd-provider";

export const PODCAST_INVITE_EXCLUDE_TAGS = ["ebn-akron-canton", "ebn-out-of-state"];

export const PODCAST_INVITE_SEGMENTS: {
  value: InviteSegment;
  label: string;
  tags: string[];
  excludeTags: string[];
}[] = [
  {
    value: "growth-tools",
    label: "Growth Tools partners (founders and consultants)",
    tags: ["growth-tools-partners"],
    excludeTags: PODCAST_INVITE_EXCLUDE_TAGS,
  },
  {
    value: "dodd-provider",
    label: "DODD providers (main list)",
    tags: ["focusos-import"],
    excludeTags: [...PODCAST_INVITE_EXCLUDE_TAGS, "growth-tools-partners"],
  },
];

const VARIANT_COPY: Record<
  InviteVariant,
  { subject: (guest: string) => string; preview: string; hook: string }
> = {
  A: {
    subject: (guest) => `You are invited: live recording with ${guest} tonight`,
    preview: "Join the live Zoom recording and hear the conversation before it publishes.",
    hook: "I am recording a new episode tonight, and you can sit in the room while it happens.",
  },
  B: {
    subject: (guest) => `Where does AI actually pay off in your business?`,
    preview: "A live conversation on finding the highest return use of AI in your business.",
    hook: "Most people are experimenting with AI. Very few know where it actually pays them back.",
  },
};

const SEGMENT_COPY: Record<InviteSegment, string> = {
  "growth-tools":
    "If you are building or scaling something of your own, this conversation is about reclaiming the hours you are losing to admin work and putting your attention back on the work only you can do.",
  "dodd-provider":
    "If you lead a provider organization, this conversation is about reducing the paperwork and repeatable work that pulls your team away from the people you serve.",
};

export type PodcastInviteInput = {
  variant: InviteVariant;
  segment: InviteSegment;
  guestName: string;
  guestTitle?: string;
  topic: string;
  dateLabel: string;
  zoomUrl: string;
  episodesUrl?: string;
};

export function podcastInviteSubject(variant: InviteVariant, guestName: string) {
  return VARIANT_COPY[variant].subject(guestName);
}

export function buildPodcastInviteHtml(input: PodcastInviteInput) {
  const v = VARIANT_COPY[input.variant];
  const segment = SEGMENT_COPY[input.segment];
  const episodesUrl = input.episodesUrl || "https://www.coachlyman.com/podcast/i-cant-to-i-will/episodes";

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${v.subject(input.guestName)}</title></head>
<body style="margin:0;padding:0;background:#eef1f7;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${v.preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f7;padding:24px 12px">
  <tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-radius:16px;overflow:hidden">
      <tr><td style="background:#0f1b3d;padding:26px 30px">
        <div style="color:#f0d78c;font-size:12px;letter-spacing:.16em;text-transform:uppercase">From I CANT to I WILL Podcast</div>
        <h1 style="margin:10px 0 0;color:#ffffff;font-size:24px;line-height:1.3">Live recording with ${input.guestName}</h1>
        <div style="margin-top:8px;color:#c8d2ea;font-size:14px">${input.dateLabel}</div>
      </td></tr>
      <tr><td style="padding:28px 30px">
        <p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#1f2937">Hi {{name}},</p>
        <p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#1f2937">${v.hook}</p>
        <p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#1f2937">My guest is <strong>${input.guestName}</strong>${
          input.guestTitle ? `, ${input.guestTitle}` : ""
        }. Our topic is <strong>${input.topic}</strong>.</p>
        <p style="margin:0 0 22px;font-size:16px;line-height:1.65;color:#1f2937">${segment}</p>
        <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px">
          <tr><td style="background:#f0d78c;border-radius:10px">
            <a href="${input.zoomUrl}" style="display:inline-block;padding:15px 28px;font-size:16px;font-weight:700;color:#0f1b3d;text-decoration:none">Join the live Zoom recording</a>
          </td></tr>
        </table>
        <div style="background:#f7f9fd;border-left:4px solid #0f1b3d;padding:16px 18px;border-radius:8px;margin:0 0 22px">
          <p style="margin:0 0 6px;font-size:14px;color:#0f1b3d;font-weight:700">What we will cover</p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#43506b">Where AI has the highest return in your business, what to hand off first, and the one step that moves you from I CANT figure this out to I WILL start here.</p>
        </div>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#43506b">Cannot make it live? Every episode is posted with its recording date and a downloadable audio file here: <a href="${episodesUrl}" style="color:#0f1b3d;font-weight:700">episode library</a>.</p>
        <p style="margin:0;font-size:16px;line-height:1.65;color:#1f2937">With focus and purpose,<br/><strong>Dr. Lyman A. Montgomery</strong></p>
      </td></tr>
      <tr><td style="padding:18px 30px;background:#f4f6fa;color:#64748b;font-size:12px">Dr. Lyman A. Montgomery · www.coachlyman.com</td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
}

export const PODCAST_INVITE_STARTER = {
  id: "podcast-live-invite",
  label: "Podcast live recording invite",
  description: "Invite the list to join a live Zoom recording, with tracked Zoom button and episode library link.",
  subject: podcastInviteSubject("A", "my guest"),
  tags: "growth-tools-partners,focusos-import",
  excludeTags: "ebn-akron-canton,ebn-out-of-state",
  mode: "html" as const,
  html_body: buildPodcastInviteHtml({
    variant: "A",
    segment: "growth-tools",
    guestName: "Hazel June",
    guestTitle: "AI systems strategist for coaches, authors, and speakers",
    topic: "Find Out Where AI Has the Highest ROI In Your Business",
    dateLabel: "Tonight at 7:00 PM Eastern",
    zoomUrl: "https://us06web.zoom.us/j/84380428170?pwd=CPDxjLhYFymnHXINoK5axDvh6J7o82.1",
  }),
  body: "",
};
