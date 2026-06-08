## Goal
Ship 36 full-content monthly newsletters: 12 Faith, 12 Compliance, 12 Coaching, each dated Jul 2025 through Jun 2026. Static (in code), no DB, no email send.

## New files

1. `src/data/newsletters.ts`
   - Typed array of 36 issues. Each: `slug`, `title`, `pillar` ('faith' | 'compliance' | 'coaching'), `publishedAt` (1st of month), `excerpt`, `bodyMarkdown` (600-900 words), `cta` (label + href).
   - Helpers: `getNewsletterBySlug`, `getNewslettersByPillar`, `getRelatedNewsletters` (same pillar, prev/next).
   - Slug pattern: `{pillar}-{yyyy-mm}-{kebab-title}`.

2. `src/pages/Newsletter.tsx` (archive at `/newsletter`)
   - Hero with pillar filter tabs (All / Faith / Compliance / Coaching).
   - Grouped by month, card grid; pillar color chip (Amber/Teal/Gold).
   - Helmet: title, description, canonical `https://www.coachlyman.com/newsletter`.

3. `src/pages/NewsletterIssue.tsx` (detail at `/newsletter/:slug`)
   - Markdown body render (reuse existing renderer used by Blog if present, else minimal `react-markdown`-style or inline parser already in repo).
   - Pillar badge, published date, "From the Desk of Dr. Lyman" sign-off block, CTA button.
   - Prev/next within same pillar; "More from {Pillar}" 3-card strip.
   - Helmet: per-route title (<60 chars), description (<160), canonical, Article JSON-LD with `datePublished`, `author: Dr. Lyman Montgomery`.
   - 404 fallback if slug not found.

## Edits

4. `src/routes/publicRoutes.tsx`
   - Add lazy routes for `/newsletter` and `/newsletter/:slug`.

5. `src/pages/Blog.tsx`
   - Render a "Monthly Newsletter" section above existing DB posts, listing the 36 newsletters as cards (sorted newest first) linking to `/newsletter/:slug`. Replace existing sidebar single-issue link with link to `/newsletter` archive.

6. `src/components/Footer.tsx`
   - Add "Newsletter" link (to `/newsletter`) under Resources.

## Content plan (titles, by pillar, Jul 2025 -> Jun 2026)

Faith (Amber):
- Jul 25: Faith as a Founder's Operating System
- Aug 25: Stewardship Over Hustle
- Sep 25: Prayer-Planned Quarters
- Oct 25: Tithing Your Time
- Nov 25: Gratitude as a Growth Lever
- Dec 25: Sabbath for Builders
- Jan 26: Calling vs Career
- Feb 26: Covenant Partnerships
- Mar 26: Faith Through the Drought
- Apr 26: Resurrection Math (recovering failed launches)
- May 26: Discipleship in the Workplace
- Jun 26: Generosity that Compounds

Compliance (Teal):
- Jul 25: The Founder's Compliance Audit
- Aug 25: Contracts That Protect Cash Flow
- Sep 25: HR Risk for Lean Teams
- Oct 25: Documentation Discipline
- Nov 25: Vendor and 1099 Cleanup Before Year End
- Dec 25: Year-End Books and Tax Posture
- Jan 26: Entity Structure Refresh
- Feb 26: Data Privacy Without a Legal Team
- Mar 26: Employment Classification Rules
- Apr 26: Insurance Coverage Founders Skip
- May 26: Policy Library Every Startup Needs
- Jun 26: Mid-Year Compliance Reset

Coaching (Gold):
- Jul 25: Clarity Beats Hustle
- Aug 25: The Profit-First Calendar
- Sep 25: Hire the Bottleneck
- Oct 25: Selling Without Shouting
- Nov 25: Offer Stack Engineering
- Dec 25: Year-End Founder Reset
- Jan 26: 12-Week Plan Over 12-Month Goals
- Feb 26: Pricing for Profit
- Mar 26: Building Your Personal Authority
- Apr 26: Systems That Sell While You Sleep
- May 26: From Operator to Owner
- Jun 26: Mid-Year Pivot Playbook

## Style + constraints
- Plus Jakarta Sans, dark navy theme. Pillar accent colors only.
- No em or en dashes anywhere. ™ on brand terms (Clarity Profit Method, Engagement Pulse, etc.) where natural.
- Sign-off: "From the Desk of Dr. Lyman Montgomery".
- CTA varies by pillar (Faith -> Leadership Network, Compliance -> Compliance audit booking, Coaching -> Clarity call).
- SEO: per-route Helmet (project uses react-helmet-async pattern), canonical `https://www.coachlyman.com/newsletter/{slug}`, Article JSON-LD.
- Floating "Back to ERP" already global; respected.

## Out of scope
- No email send, no admin editor, no DB writes, no images generated, no changes to existing blog posts.
