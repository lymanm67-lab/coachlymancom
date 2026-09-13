// Partner-share email template for Nathan Henry's (Precise Financial Solutions)
// "3-Step Guide to a Stronger, Smarter and Bankable Business".
// Two A/B variants for the main email plus a short follow-up reminder email.

export const NATHAN_GUIDE_URL = "https://gift.precisefinancialsolutionsinc.com/";

export type NathanVariant = "A" | "B";
export type NathanSegment = "default" | "growth-tools" | "dodd-provider";
export type NathanEmail = "main" | "followup";

export const NATHAN_EXCLUDE_TAGS = ["ebn-akron-canton", "ebn-out-of-state"];

export const NATHAN_SUBJECT_A =
  "Most business owners do not know how to financially run a business";
export const NATHAN_SUBJECT_B = "Is your business actually bankable?";
export const NATHAN_FOLLOWUP_SUBJECT = "Quick reminder before your next growth decision";

const VARIANT_COPY: Record<
  NathanVariant,
  { subject: string; preview: string; hook: string }
> = {
  A: {
    subject: NATHAN_SUBJECT_A,
    preview: "Debt, cash flow, and capital fail together. Here is how to get ahead of it.",
    hook: "One of the biggest misunderstandings I see in business.",
  },
  B: {
    subject: NATHAN_SUBJECT_B,
    preview: "A 5 minute guide to stabilize, optimize, and align your finances.",
    hook: "Lenders decide in minutes. Your numbers decide for you.",
  },
};

const SEGMENT_COPY: Record<NathanSegment, string> = {
  default:
    "If you are working to build a stronger, smarter, and truly bankable business, this framework was built for you.",
  "growth-tools":
    "As a founder or consultant, you can win the work and still get squeezed by timing. This guide is about making your numbers tell a story lenders and investors want to fund.",
  "dodd-provider":
    "As a provider or agency leader, payroll, reimbursement timing, and compliance all hit the same bank account. This guide shows how to stabilize cash flow before it forces a decision for you.",
};

export const NATHAN_VARIANTS: { value: NathanVariant; label: string; subject: string }[] = [
  { value: "A", label: "Variant A (the compounding decline story)", subject: NATHAN_SUBJECT_A },
  { value: "B", label: "Variant B (bankable business hook)", subject: NATHAN_SUBJECT_B },
];

export const NATHAN_SEGMENTS: {
  value: Exclude<NathanSegment, "default">;
  label: string;
  tags: string[];
  excludeTags: string[];
}[] = [
  {
    value: "growth-tools",
    label: "Growth Tools partners (founders and consultants)",
    tags: ["growth-tools-partners"],
    excludeTags: NATHAN_EXCLUDE_TAGS,
  },
  {
    value: "dodd-provider",
    label: "DODD providers (main list)",
    tags: ["focusos-import"],
    excludeTags: [...NATHAN_EXCLUDE_TAGS, "growth-tools-partners"],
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

function bullets(items: string[]): string {
  return `<ul style="margin:0 0 18px;padding:0 0 0 22px;font-family:${FONT};font-size:16px;line-height:1.7;color:#1f2937">${items
    .map((i) => `<li style="margin:0 0 8px">${escapeHtml(i)}</li>`)
    .join("")}</ul>`;
}

function stepStack(): string {
  const steps: [string, string][] = [
    ["Stabilize", "Reduce payment pressure, reorganize liabilities, and steady the foundation."],
    ["Optimize", "Improve DSCR and cash flow ratios, working capital cycles, and corporate credit."],
    ["Align", "Match the business to the right capital source for its stage and growth plan."],
  ];
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px">
  ${steps
    .map(
      ([title, body], i) => `<tr>
    <td style="padding:14px 16px;background:#f7f9fc;border-left:4px solid #f0d78c;${i < steps.length - 1 ? "border-bottom:8px solid #ffffff;" : ""}">
      <p style="margin:0 0 4px;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#0f1b3d">Step ${i + 1}: ${title}</p>
      <p style="margin:0;font-family:${FONT};font-size:15px;line-height:1.6;color:#475569">${body}</p>
    </td>
  </tr>`
    )
    .join("")}
</table>`;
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

export type NathanBuildOptions = {
  name?: string | null;
  variant?: NathanVariant;
  segment?: NathanSegment;
  email?: NathanEmail;
};

function shell(subject: string, preview: string, inner: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f6fa;-webkit-text-size-adjust:100%">
  <div style="display:none;font-size:1px;color:#f4f6fa;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden">${escapeHtml(preview)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f4f6fa">
    <tr>
      <td align="center" style="padding:24px 16px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background:#ffffff;border-radius:16px;overflow:hidden">
          <tr>
            <td style="background:#0f1b3d;padding:36px 32px 30px;text-align:center">
              <span style="display:block;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#f0d78c;margin-bottom:12px">Coach Lyman</span>
              <h1 style="margin:0 auto;font-family:${FONT};font-size:26px;line-height:1.25;font-weight:700;color:#ffffff;max-width:450px">${escapeHtml(subject)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:38px 32px 12px">${inner}</td>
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

export function buildNathanHenryHtml(
  nameOrOptions?: string | null | NathanBuildOptions
): string {
  const opts: NathanBuildOptions =
    nameOrOptions == null
      ? {}
      : typeof nameOrOptions === "string"
        ? { name: nameOrOptions }
        : nameOrOptions;
  const variant = opts.variant ?? "A";
  const copy = VARIANT_COPY[variant];
  const segmentLine = SEGMENT_COPY[opts.segment ?? "default"];
  const greeting = opts.name?.trim() ? `Hi ${escapeHtml(opts.name.trim())},` : "Hi there,";

  if (opts.email === "followup") {
    const inner = [
      p(greeting),
      p("Just a quick reminder about the guide from Nathan Henry that I shared earlier this week.", "font-size:18px;font-weight:600;color:#0f1b3d"),
      p("Nathan's guide outlines a simple framework built around three steps:"),
      stepStack(),
      p("It is a short, practical read with ideas you can apply immediately to improve visibility, efficiency, and focus in your business."),
      GOLD_LINE,
      ctaButton(NATHAN_GUIDE_URL, "Get the 3-Step Guide"),
      p(escapeHtml(segmentLine)),
      p("To your success,"),
      p("Dr. Lyman A. Montgomery", "font-weight:700"),
    ].join("\n");
    return shell(NATHAN_FOLLOWUP_SUBJECT, "Before your next growth decision", inner);
  }

  const longOpen = [
    p("One of the biggest misunderstandings I see comes from owners who believe they already know how to run and build a business successfully. Then debt management, cash flow, and capital strategy all start slipping at the same time."),
    p("When all three fail together, the business enters a compounding decline:"),
    bullets([
      "Debt payments drain cash.",
      "Cash shortages trigger missed payments.",
      "Credit deteriorates, so capital gets expensive or disappears.",
      "Operations slow or stop from lack of liquidity.",
      "The business becomes unbankable.",
      "Closure or bankruptcy becomes likely.",
    ]),
  ].join("\n");

  const shortOpen = [
    p("Lenders and investors decide quickly, and they decide from your numbers. If debt, cash flow, and capital strategy are drifting, the answer is already no before you ask."),
    p("That is why I wanted to introduce you to my friend Nathan Henry."),
  ].join("\n");

  const inner = [
    p(greeting),
    p(escapeHtml(copy.hook), "font-size:18px;font-weight:600;color:#0f1b3d"),
    variant === "A" ? longOpen : shortOpen,
    variant === "A" ? p("That is why I wanted to introduce you to my friend Nathan Henry.") : "",
    p("Nathan leads a team of merchant bankers focused on structured finance, capital formation, turnaround support, and full balance sheet architecture. They are bankers, not brokers, and his work is to help you become the kind of company lenders and investors want to fund."),
    p("His system helps owners turn operational chaos into lender ready clarity, predictable performance, and long term capital access. It comes down to three steps:"),
    stepStack(),
    p("In less than 5 minutes, his free guide walks you through how to:"),
    bullets([
      "Reduce payment pressure and reorganize liabilities",
      "Improve DSCR and cash flow ratios",
      "Clean up financial presentation and working capital cycles",
      "Strengthen corporate credit and build lender ready financials",
      "Match your business to the right capital source for your stage",
      "Avoid predatory or misaligned funding and build a capital roadmap",
    ]),
    GOLD_LINE,
    ctaButton(NATHAN_GUIDE_URL, "Download the Free 3-Step Guide"),
    p(escapeHtml(segmentLine)),
    p("I think it is one of the most valuable resources an entrepreneur can have on the shelf."),
    p("To your success,"),
    p("Dr. Lyman A. Montgomery", "font-weight:700"),
    p("P.S. A bankable business is not built the week you need money. It is built in the quarters before.", "font-size:15px;color:#475569"),
  ]
    .filter(Boolean)
    .join("\n");

  return shell(copy.subject, copy.preview, inner);
}

/** Suggested LinkedIn post to pair with the campaign. */
export const NATHAN_LINKEDIN_POST = `Many growth initiatives fail because the business tries to accelerate before it is ready.

Leaders focus on the next opportunity, client, hire, system, or acquisition. Sustainable growth usually depends on something less exciting: strong foundations.

I read a guide by Nathan Henry from Precise Financial Solutions that works through this with a simple framework:

Stabilize
Optimize
Align

Before the next big move, it asks whether the business is genuinely prepared for growth. A useful read for anyone leading a growing company.

Download the 3-Step Guide to a Stronger, Smarter and Bankable Business: ${NATHAN_GUIDE_URL}`;

/** Campaign starter object for the broadcast template gallery. */
export const NATHAN_STARTER = {
  id: "nathan-henry-bankable",
  label: "Nathan Henry bankable business guide",
  description:
    "Partner share for Nathan Henry's 3-Step Guide, with A/B variants, segment copy, and a follow-up reminder.",
  subject: NATHAN_SUBJECT_A,
  tags: "growth-tools-partners",
  excludeTags: "ebn-akron-canton,ebn-out-of-state",
  mode: "html" as const,
  html_body: buildNathanHenryHtml(),
  body: "",
};
