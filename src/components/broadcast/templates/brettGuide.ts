// Partner-share email template for Brett Penager's "Be Larger Than" guide.
// Two A/B variants (long identity-shift story vs. short punchy playbook share)
// with segment-specific copy for Growth Tools partners and DODD providers.

export const BRETT_GUIDE_URL = "https://gift.belargerthan.com/lyman";

export type BrettVariant = "A" | "B";
export type BrettSegment = "default" | "growth-tools" | "dodd-provider";

export const BRETT_EXCLUDE_TAGS = ["ebn-akron-canton", "ebn-out-of-state"];

export const BRETT_SUBJECT_A = "The shift that comes before the strategy";
export const BRETT_SUBJECT_B = "Steal Brett's 3-Step Playbook";

const VARIANT_COPY: Record<
  BrettVariant,
  { subject: string; preview: string; hook: string; style: "long" | "short" }
> = {
  A: {
    subject: BRETT_SUBJECT_A,
    preview: "Most people try to grow by changing strategy. Real breakthrough starts deeper.",
    hook: "Quick share today.",
    style: "long",
  },
  B: {
    subject: BRETT_SUBJECT_B,
    preview: "A simple 3-step guide to build, own, and scale your business.",
    hook: "Happy Wednesday. Quick share today.",
    style: "short",
  },
};

const SEGMENT_COPY: Record<BrettSegment, string> = {
  default:
    "If you are in a season where you know there is more in you, more in your business, or more in your leadership, this may be a timely resource for you.",
  "growth-tools":
    "As a founder or consultant, you already know how to build the plan and work the plan. This guide speaks to the part most plans skip: who you become while you scale.",
  "dodd-provider":
    "As a provider or agency leader, you carry payroll, compliance, and people all at once. This guide is a reset on how you lead the operation instead of only reacting to it.",
};

export const BRETT_VARIANTS: { value: BrettVariant; label: string; subject: string }[] = [
  { value: "A", label: "Variant A (identity shift story)", subject: BRETT_SUBJECT_A },
  { value: "B", label: "Variant B (short playbook share)", subject: BRETT_SUBJECT_B },
];

export const BRETT_SEGMENTS: {
  value: BrettSegment;
  label: string;
  tags: string[];
  excludeTags: string[];
}[] = [
  {
    value: "growth-tools",
    label: "Growth Tools partners (founders and consultants)",
    tags: ["growth-tools-partners"],
    excludeTags: BRETT_EXCLUDE_TAGS,
  },
  {
    value: "dodd-provider",
    label: "DODD providers (main list)",
    tags: ["focusos-import"],
    excludeTags: [...BRETT_EXCLUDE_TAGS, "growth-tools-partners"],
  },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const FONT = "'Plus Jakarta Sans',Helvetica,Arial,sans-serif";

function p(text: string, extra = ""): string {
  return `<p style="margin:0 0 18px;font-family:${FONT};font-size:16px;line-height:1.7;color:#1f2937;${extra}">${text}</p>`;
}

function ctaButton(url: string, label: string): string {
  return `
<table role="presentation" width="100%" style="margin:0 0 20px">
  <tr>
    <td align="center">
      <table role="presentation" style="border-radius:8px;background:#f0d78c">
        <tr>
          <td align="center" style="padding:16px 30px">
            <a href="${escapeHtml(url)}" target="_blank" style="display:inline-block;font-family:${FONT};font-size:16px;font-weight:700;color:#0f1b3d;text-decoration:none;letter-spacing:0.02em">${label}</a>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>`;
}

const GOLD_LINE = `
<table role="presentation" width="64" style="margin:0 auto 20px">
  <tr><td height="3" style="font-size:0;line-height:0;background:#f0d78c;border-radius:2px">&nbsp;</td></tr>
</table>`;

export type BrettBuildOptions = {
  name?: string | null;
  variant?: BrettVariant;
  segment?: BrettSegment;
};

export function buildBrettGuideHtml(
  nameOrOptions?: string | null | BrettBuildOptions
): string {
  const opts: BrettBuildOptions =
    nameOrOptions == null
      ? {}
      : typeof nameOrOptions === "string"
        ? { name: nameOrOptions }
        : nameOrOptions;
  const copy = VARIANT_COPY[opts.variant ?? "A"];
  const segmentLine = SEGMENT_COPY[opts.segment ?? "default"];
  const greeting = opts.name?.trim() ? `Hi ${escapeHtml(opts.name.trim())},` : "Hi there,";

  const longBody = [
    p("My friend Brett Penager, founder of Be Larger Than, created a practical guide for entrepreneurs, business owners, and leaders who want to successfully build, grow, and scale their business."),
    p("What I appreciate about Brett's work is that he does not just focus on tactics. He focuses on the person behind the business."),
    p("Many people try to grow by changing only their strategy, but real breakthrough often requires a deeper shift in identity, mindset, leadership, and action."),
    p("That connects strongly with my From I CANT to I WILL framework because so many people are not stuck because they lack ability. They are stuck behind hesitation, uncertainty, fear, old patterns, or an underdeveloped view of what they are capable of becoming."),
    p("Brett's guide is designed to help you think bigger, lead better, and take stronger ownership of the business and life you are building."),
    GOLD_LINE,
    ctaButton(BRETT_GUIDE_URL, "Grab Brett's Free Guide"),
    p(escapeHtml(segmentLine)),
  ].join("\n");

  const shortBody = [
    p("My friend Brett created a handy guide for entrepreneurs who want to successfully build and scale their business."),
    p("After repeated failures, many people only change their tactics, not themselves. My favorite step in his guide helps you upgrade your identity before you change your strategy."),
    p("I thought you might like it. Click below to grab the guide."),
    GOLD_LINE,
    ctaButton(BRETT_GUIDE_URL, "Get the 3-Step Guide"),
    p(escapeHtml(segmentLine)),
  ].join("\n");

  const signoff =
    copy.style === "long"
      ? `${p("With focus and purpose,")}${p("Dr. Lyman A. Montgomery", "font-weight:700")}${p("P.S. Sometimes the next breakthrough does not begin with a bigger strategy. Sometimes it begins with becoming the person who can carry the next level.", "font-size:15px;color:#475569")}`
      : `${p("Dr. Lyman A. Montgomery", "font-weight:700")}${p("P.S. I am not sure how long Brett is going to keep this available. Grab it now before it goes away.", "font-size:15px;color:#475569")}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(copy.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f6fa;-webkit-text-size-adjust:100%">
  <div style="display:none;font-size:1px;color:#f4f6fa;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden">${escapeHtml(copy.preview)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f4f6fa">
    <tr>
      <td align="center" style="padding:24px 16px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background:#ffffff;border-radius:16px;overflow:hidden">
          <tr>
            <td style="background:#0f1b3d;padding:36px 32px 30px;text-align:center">
              <span style="display:block;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#f0d78c;margin-bottom:12px">Coach Lyman</span>
              <h1 style="margin:0 auto;font-family:${FONT};font-size:26px;line-height:1.25;font-weight:700;color:#ffffff;max-width:430px">${escapeHtml(copy.subject)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:38px 32px 8px">
              ${p(greeting)}
              ${p(escapeHtml(copy.hook), "font-size:18px;font-weight:600;color:#0f1b3d")}
              ${copy.style === "long" ? longBody : shortBody}
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 28px">
              ${signoff}
            </td>
          </tr>
          <tr>
            <td style="background:#f4f6fa;padding:24px 32px;text-align:center">
              <p style="margin:0 0 4px;font-family:${FONT};font-size:13px;font-weight:700;letter-spacing:0.05em;color:#0f1b3d">Dr. Lyman A. Montgomery</p>
              <p style="margin:0 0 4px;font-family:${FONT};font-size:12px;color:#64748b">Focused Driven</p>
              <p style="margin:0 0 12px;font-family:${FONT};font-size:12px;color:#64748b">From I CANT to I WILL</p>
              <p style="margin:0;font-family:${FONT};font-size:11px;line-height:1.5;color:#94a3b8">You are receiving this because you are part of the Focused Driven community. You can unsubscribe at any time.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** Campaign starter object for the broadcast template gallery. */
export const BRETT_STARTER = {
  id: "brett-be-larger-than",
  label: "Brett Penager guide partner share",
  description: "Partner share for Brett Penager's Be Larger Than guide, with A/B variants and segment copy.",
  subject: BRETT_SUBJECT_A,
  tags: "growth-tools-partners,focusos-import",
  excludeTags: "ebn-akron-canton,ebn-out-of-state",
  mode: "html" as const,
  html_body: buildBrettGuideHtml(),
  body: "",
};
