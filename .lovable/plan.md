
## Scope

Three deliverables, executed in one build pass:

1. Audit `/` and `/why-coach-lyman`, then rewrite title / meta / H1 to align with primary keywords.
2. Publish 5 SEO landing pages using the existing `SEOLandingPage` template (driven by the `seo_landing_pages` table, served at `/l/:slug`).
3. Seed 15 internal-link rows so high-authority existing pages funnel link equity to the new ones.

## Big win discovered during exploration

The project **already has** `src/pages/SEOLandingPage.tsx` rendering full SEO pages from the `seo_landing_pages` Supabase table at `/l/:slug` (with FAQPage JSON-LD, canonical, OG tags, hero, content_html, CTA). That means no new React routes or templates are needed. The build is mostly data inserts + two file edits. Big credit save.

## Part 1 — Page audits + meta fixes

- Call existing `seo-page-audit` edge function on `/` and `/why-coach-lyman` so results land in the Page Audit tab.
- Then directly rewrite, regardless of audit output:
  - `src/pages/Index.tsx` Helmet block: title to `Executive Coaching, Compliance Consulting & Leadership Training | Coach Lyman Montgomery`, sharpened meta description with primary keywords, og:title/og:description in sync.
  - `src/pages/WhyCoachLyman.tsx`: title to `Why Choose Coach Lyman | Executive Coaching with Six Sigma & Compliance`, meta description rewritten around `executive coach vs coaching platform`, H1 changed from `Not All Coaching Is Created Equal` to `Why Founders Choose Coach Lyman Over Generic Coaching Platforms` to align with the title keyword.

## Part 2 — 5 SEO landing pages

Insert 5 rows into `seo_landing_pages`. All pages live at `/l/{slug}`.

| Slug | Primary keyword | Pillar |
|---|---|---|
| `executive-coaching-for-agency-owners` | executive coaching for agency owners | coaching |
| `six-sigma-business-coach` | six sigma business coach | coaching |
| `dodd-compliance-consultant` | DODD compliance consultant Ohio | compliance |
| `executive-coach-for-small-business-owners` | executive coach for small business owners | coaching |
| `leadership-coach-for-ceos` | leadership coach for CEOs | coaching |

Each row carries: title, meta_description, h1 (= keyword as headline), hero_body, cta_text/cta_url (`/strategy-call` for coaching, `/compliance` for DODD), content_html (~800–1,200 words of useful copy + frameworks + Dr. Lyman positioning), faqs (4–6 Q/A blocks → auto FAQPage JSON-LD), pillar, target_keyword, is_published=true. Content is hand-authored in the insert script (no AI edge call → no quota burn).

### Top-level route aliases

So URLs match what was requested in chat (e.g. `/executive-coaching-for-agency-owners` instead of `/l/...`), add five redirect entries in `src/routes/redirectRoutes.tsx` that 301-equivalent (Navigate replace) from the bare slug path → `/l/{slug}`. One file edit, no new pages.

### Sitemap

Append the 5 new `/l/{slug}` URLs to `public/sitemap.xml` so Google can discover them on next crawl.

## Part 3 — Internal links (15 rows)

Insert 15 rows into `seo_internal_links`. Each row: source_url, target_url, anchor_text, status='suggested'. Sources are the existing high-authority pages: `/`, `/why-coach-lyman`, `/blog`, `/pricing`, `/leadership-coaching`. Targets are the 5 new pages. Anchor text uses the exact target keyword.

These will surface in the Internal Links tab of the SEO Command Center. No automatic page edits are made — admin reviews and applies them from there (matches the existing review-then-apply pattern already wired into that tab).

## Files touched

- `src/pages/Index.tsx` — Helmet meta rewrite
- `src/pages/WhyCoachLyman.tsx` — Helmet meta + H1 rewrite
- `src/routes/redirectRoutes.tsx` — 5 slug-to-`/l/...` redirects
- `public/sitemap.xml` — 5 new URLs
- 2 data inserts: `seo_landing_pages` (5 rows), `seo_internal_links` (15 rows)
- 2 edge-function calls: `seo-page-audit` on `/` and `/why-coach-lyman`

**No schema changes. No new components. No auth changes.** ~4 file edits + 2 SQL inserts.

## Verification (build-test cycle)

1. Hit each new URL (`/executive-coaching-for-agency-owners` etc.) → confirm redirect to `/l/{slug}` → page renders with H1, FAQs, CTA.
2. View source on one page → confirm title, meta description, canonical, FAQPage JSON-LD present.
3. Hit `/` and `/why-coach-lyman` → confirm new titles render in tab + meta description in head.
4. Open `/admin/seo-command-center` → Page Audit tab shows audit results, Internal Links tab shows 15 suggestions.

## Out of scope (kept out on purpose)

- Generating new images for hero (skipped to save credits — pages render fine without `image_url`)
- Editing existing pages to insert the new internal links inline (Internal Links tab is the review surface; user applies when ready)
- Adding new sections to homepage. Meta rewrites only.

Reply "approve" and I'll execute the whole thing in one build pass.
