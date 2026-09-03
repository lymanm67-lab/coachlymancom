// Polished HTML email template for Emily Johnson’s ROOTS Roundtables campaign.
// This is a branded, mobile-responsive layout with deep navy header, gold accents,
// and dual CTA blocks. It can be rendered as a standalone campaign starter or
// used directly by a preview page / edge function.

export const ROOTS_SUBJECT = "You look good on paper, BUT...";

/** Variant B subject: states the tension plainly instead of teasing it. */
export const ROOTS_SUBJECT_B = "Successful on paper, exhausted underneath";

export const ROOTS_PREVIEW_TEXT =
  "What if the real issue is not doing more, but healing the roots beneath it?";

export const ROOTS_PREVIEW_TEXT_B =
  "The problem is rarely effort. It is usually the roots underneath the effort.";

export type RootsVariant = "A" | "B";
export type RootsSegment = "default" | "growth-tools" | "dodd-provider";

/** Headline + opening hook per test variant. Everything else stays identical. */
const VARIANT_COPY: Record<RootsVariant, { subject: string; preview: string; hook: string }> = {
  A: {
    subject: ROOTS_SUBJECT,
    preview: ROOTS_PREVIEW_TEXT,
    hook: "Have you ever felt like you are doing everything you are supposed to do, yet somehow you still end up feeling like it is not enough?",
  },
  B: {
    subject: ROOTS_SUBJECT_B,
    preview: ROOTS_PREVIEW_TEXT_B,
    hook: "You can hit every goal on the list and still carry a quiet exhaustion that no win seems to touch.",
  },
};

/** One segment-specific paragraph so each list hears the invitation in its own language. */
const SEGMENT_COPY: Record<RootsSegment, string> = {
  default:
    "If you lead people, build something of your own, or carry more than most people see, this one is for you.",
  "growth-tools":
    "As a founder or consultant, you already know how to build the plan and work the plan. What rarely gets addressed is the internal soil that decides whether the growth actually lasts.",
  "dodd-provider":
    "As a provider, you spend your days carrying other people's hardest seasons. This is a rare hour where someone helps you tend to your own roots instead of everyone else's.",
};

export const ROOTS_VARIANTS: { value: RootsVariant; label: string; subject: string }[] = [
  { value: "A", label: "Variant A (curiosity hook)", subject: ROOTS_SUBJECT },
  { value: "B", label: "Variant B (direct hook)", subject: ROOTS_SUBJECT_B },
];

/** EBN is never included in partner-swap or partner-promo sends. */
export const ROOTS_EXCLUDE_TAGS = ["ebn-akron-canton", "ebn-out-of-state"];

export const ROOTS_SEGMENTS: {
  value: RootsSegment;
  label: string;
  tags: string[];
  excludeTags: string[];
}[] = [
  {
    value: "growth-tools",
    label: "Growth Tools partners (founders and consultants)",
    tags: ["growth-tools-partners"],
    excludeTags: ROOTS_EXCLUDE_TAGS,
  },
  {
    value: "dodd-provider",
    label: "DODD providers (main list)",
    tags: ["focusos-import"],
    excludeTags: [...ROOTS_EXCLUDE_TAGS, "growth-tools-partners"],
  },
];

export const ROOTS_SENDER_NAME = "Dr. Lyman A. Montgomery";

export const ROOTS_PRIMARY_CTA_URL = "https://plantandwater.me/relationship-roundtables";
export const ROOTS_SECONDARY_CTA_URL = "https://plantandwater.me";

// Inline-safe SVG root/plant motif used as a decorative header accent.
const ROOT_MOTIF_SVG = `
<svg width="96" height="96" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto 18px">
  <circle cx="48" cy="32" r="14" fill="#f0d78c" opacity="0.9"/>
  <path d="M48 46v16" stroke="#f0d78c" stroke-width="3" stroke-linecap="round"/>
  <path d="M48 58c-8 8-8 20-18 28M48 58c8 8 8 20 18 28" stroke="#f0d78c" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
  <path d="M48 70c-4 6-2 14-10 20M48 70c4 6 2 14 10 20" stroke="#f0d78c" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
</svg>`;

// Gold accent divider.
const GOLD_LINE = `
<table role="presentation" width="64" style="margin:0 auto 18px">
  <tr><td height="3" style="font-size:0;line-height:0;background:#f0d78c;border-radius:2px">&nbsp;</td></tr>
</table>`;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function ctaButton(url: string, label: string, align: "center" | "left" = "center"): string {
  return `
<table role="presentation" width="100%" style="margin:0 0 18px">
  <tr>
    <td align="${align}">
      <table role="presentation" style="border-radius:8px;background:#f0d78c;box-shadow:0 8px 24px -10px rgba(15,27,61,0.25)">
        <tr>
          <td align="center" style="padding:16px 32px">
            <a href="${escapeHtml(url)}" target="_blank" style="display:inline-block;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;font-weight:700;color:#0f1b3d;text-decoration:none;letter-spacing:0.02em">${label}</a>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>`;
}

function textLink(url: string, label: string): string {
  return `<a href="${escapeHtml(url)}" target="_blank" style="color:#0f1b3d;text-decoration:underline;font-weight:600">${label}</a>`;
}

export type RootsBuildOptions = {
  name?: string | null;
  variant?: RootsVariant;
  segment?: RootsSegment;
};

/** Build the full ROOTS Roundtables HTML email for a variant + audience segment. */
export function buildRootsRoundtablesHtml(
  nameOrOptions?: string | null | RootsBuildOptions
): string {
  const opts: RootsBuildOptions =
    nameOrOptions == null
      ? {}
      : typeof nameOrOptions === "string"
        ? { name: nameOrOptions }
        : nameOrOptions;
  const copy = VARIANT_COPY[opts.variant ?? "A"];
  const segmentLine = SEGMENT_COPY[opts.segment ?? "default"];
  const greeting = opts.name?.trim() ? `Hi ${escapeHtml(opts.name.trim())},` : "Hi there,";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${escapeHtml(copy.subject)}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background:#f4f6fa;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%">
  <!-- Hidden preview text / preheader -->
  <div style="display:none;font-size:1px;color:#f4f6fa;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;mso-hide:all">${escapeHtml(copy.preview)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f4f6fa">
    <tr>
      <td align="center" style="padding:24px 16px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 12px 40px -16px rgba(15,27,61,0.18)">
          <!-- Header -->
          <tr>
            <td style="background:#0f1b3d;padding:38px 32px 32px;text-align:center">
              ${ROOT_MOTIF_SVG}
              <span style="display:block;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#f0d78c;margin-bottom:12px">Coach Lyman</span>
              <h1 style="margin:0;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:26px;line-height:1.25;font-weight:700;color:#ffffff;max-width:420px;margin-left:auto;margin-right:auto">${escapeHtml(copy.subject)}</h1>
            </td>
          </tr>

          <!-- Hero block -->
          <tr>
            <td style="padding:40px 32px 28px">
              <p style="margin:0 0 18px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">${greeting}</p>

              <p style="margin:0 0 18px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:18px;line-height:1.65;font-weight:600;color:#0f1b3d">${escapeHtml(copy.hook)}</p>

              <p style="margin:0 0 14px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">You are successful at work, but your relationships are holding on by a thread.</p>

              <p style="margin:0 0 14px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">Your life looks successful on paper, but your heart feels unfulfilled.</p>

              <p style="margin:0 0 22px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">${escapeHtml(segmentLine)}</p>

              ${GOLD_LINE}

              <p style="margin:0 0 18px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">I recently came across a unique opportunity from my friend Emily Johnson that I think you will really appreciate.</p>
            </td>
          </tr>

          <!-- Introducing Emily -->
          <tr>
            <td style="padding:0 32px 28px">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f8fafc;border-left:4px solid #f0d78c;border-radius:12px;padding:22px">
                <tr>
                  <td>
                    <p style="margin:0 0 14px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">Emily is the founder of ${textLink(ROOTS_SECONDARY_CTA_URL, "Plant + Water")}, and her work helps high achievers and exhausted leaders uncover the deeper ROOTS beneath achievement, relationship pain, and empty success so they can move forward with greater peace, wisdom, and alignment.</p>

                    <p style="margin:0;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">Emily is a licensed counselor with over 20 years of experience helping high achievers and exhausted leaders understand why sustaining growth can feel so difficult, even when they are doing “all the right things.”</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- First CTA -->
          <tr>
            <td style="padding:0 32px 28px">
              <p style="margin:0 0 18px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937;text-align:center">That is exactly why she created her ROOTS Roundtables, a meaningful resource for high achievers, exhausted leaders, and people who want to grow from the inside out.</p>
              ${ctaButton(ROOTS_PRIMARY_CTA_URL, "Save Your Free Seat")}
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:0 32px 28px">
              <p style="margin:0 0 18px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">Emily’s ROOTS Roundtables are free 60-minute conversations designed to help you uncover the deeper root of relationship pain and discover peace when relationships do not go as planned.</p>

              <p style="margin:0 0 18px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">These are safe, guided conversations created to help you uncover the deeper ROOTS beneath your relationship pain and restore the soil beneath every relationship or unfinished story.</p>

              <p style="margin:0 0 22px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">Rather than focusing on how to fix another person, repair every relationship, or force a particular outcome, these Roundtables invite you to explore what may be happening beneath the surface in you so you can become more emotionally and relationally rooted.</p>

              <p style="margin:0 0 22px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">Whether you are navigating marriage, parenting, divorce, coparenting, family tension, friendship changes, relational loss, or a season of waiting, Emily helps you cultivate the peace, wisdom, and rootedness to grow faithfully, whether your circumstances change or not.</p>

              <p style="margin:0 0 22px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937;font-weight:600">So pull up a seat and join her for The Relationship Roundtable Series.</p>

              <p style="margin:0 0 24px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">Because when the roots become healthier, so can the way we lead, love, relate, respond, and increase.</p>
            </td>
          </tr>

          <!-- Topics -->
          <tr>
            <td style="padding:0 32px 28px">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#0f1b3d;border-radius:12px;padding:26px">
                <tr>
                  <td>
                    <p style="margin:0 0 18px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;font-weight:700;color:#f0d78c">Upcoming Roundtable topics include:</p>
                    <ul style="margin:0;padding:0;list-style:none">
                      <li style="margin:0 0 10px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#ffffff">The ROOTS of Grief and Great Loss</li>
                      <li style="margin:0 0 10px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#ffffff">The ROOTS of Family Estrangement and Divorce</li>
                      <li style="margin:0 0 10px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#ffffff">The ROOTS of High Conflict Coparenting and Parental Alienation</li>
                      <li style="margin:0;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#ffffff">The ROOTS of Betrayal and Broken Trust</li>
                    </ul>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Second CTA -->
          <tr>
            <td style="padding:0 32px 40px">
              ${GOLD_LINE}
              <p style="margin:0 0 18px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937;text-align:center">Save your free seat here:</p>
              ${ctaButton(ROOTS_PRIMARY_CTA_URL, "Save Your Free Seat")}
              <p style="margin:0;text-align:center;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:14px;line-height:1.6;color:#64748b">Or learn more about Emily and Plant + Water at ${textLink(ROOTS_SECONDARY_CTA_URL, "plantandwater.me")}</p>
            </td>
          </tr>

          <!-- Sign-off -->
          <tr>
            <td style="padding:0 32px 28px">
              <p style="margin:0 0 8px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">I hope this encourages you as much as I believe it will.</p>
              <p style="margin:0;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937">Best,</p>
              <p style="margin:8px 0 0;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.7;color:#1f2937;font-weight:700">Dr. Lyman A. Montgomery</p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f4f6fa;padding:24px 32px;text-align:center">
              <p style="margin:0 0 4px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:0.05em;color:#0f1b3d">Dr. Lyman A. Montgomery</p>
              <p style="margin:0 0 4px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:12px;color:#64748b">Focused Driven</p>
              <p style="margin:0 0 12px;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:12px;color:#64748b">From I CANT to I WILL</p>
              <p style="margin:0;font-family:'Plus Jakarta Sans',Helvetica,Arial,sans-serif;font-size:11px;line-height:1.5;color:#94a3b8">You are receiving this because you are part of the Focused Driven community. If you no longer wish to receive these emails, you can unsubscribe at any time.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** Standalone campaign starter object for the broadcast template gallery. */
export const ROOTS_STARTER = {
  id: "roots-roundtables",
  label: "ROOTS Roundtables partner invite",
  description: "Emily Johnson’s free Relationship Roundtable Series with warm, faith-friendly tone and dual CTAs.",
  subject: ROOTS_SUBJECT,
  tags: "growth-tools-partners,focusos-import",
  excludeTags: "ebn-akron-canton,ebn-out-of-state",

  mode: "html" as const,
  html_body: buildRootsRoundtablesHtml(),
  body: "", // not used when html_body is provided
};
