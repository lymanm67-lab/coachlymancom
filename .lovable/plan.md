## Scope
End-to-end execution of the previously-approved plan, option B (audit + auto-apply meta fixes).

## 1. Page Audits + Auto-Fix Meta
- Call `seo-page-audit` edge function for `/` and `/why-coach-lyman`.
- Rewrite `src/pages/Index.tsx` Helmet:
  - title: `Executive Coaching, Compliance Consulting & Leadership Training | Coach Lyman Montgomery`
  - meta description sharpened around executive coaching + compliance
  - og:title / og:description synced
- Rewrite `src/pages/WhyCoachLyman.tsx`:
  - title: `Why Choose Coach Lyman | Executive Coaching with Six Sigma & Compliance`
  - meta description around `executive coach vs coaching platform`
  - H1 changed to `Why Founders Choose Coach Lyman Over Generic Coaching Platforms`

## 2. Five SEO Landing Pages (insert into `seo_landing_pages`, live at `/l/:slug`)
| Slug | Target Keyword | Pillar |
|---|---|---|
| executive-coaching-for-agency-owners | executive coaching for agency owners | coaching |
| six-sigma-business-coach | six sigma business coach | coaching |
| dodd-compliance-consultant | DODD compliance consultant Ohio | compliance |
| executive-coach-for-small-business-owners | executive coach for small business owners | coaching |
| leadership-coach-for-ceos | leadership coach for CEOs | coaching |

Each row: title, meta_description, h1, hero_body, cta_text=`Book a Strategy Call`, cta_url=`/strategy-call`, content_html (~800–1,200 words hand-authored), 4–6 FAQs (auto-render FAQPage JSON-LD), is_published=true.

## 3. Redirects
Add bare-slug → `/l/{slug}` redirects in `src/routes/redirectRoutes.tsx` for all 5 slugs.

## 4. Sitemap
Append 5 URLs to `public/sitemap.xml`.

## 5. Internal Links
Insert 15 rows into `seo_internal_links` (status=`suggested`), 3 per new page, sourced from `/`, `/why-coach-lyman`, `/blog`, `/pricing`, `/leadership-coaching`. Admin reviews + applies via Internal Links tab.

## Files Touched
- `src/pages/Index.tsx` (meta only)
- `src/pages/WhyCoachLyman.tsx` (meta + H1)
- `src/routes/redirectRoutes.tsx`
- `public/sitemap.xml`
- 2 SQL inserts (`seo_landing_pages`, `seo_internal_links`)
- 2 edge function calls (`seo-page-audit`)

## Out of Scope
New hero images, inline link insertion into existing page bodies, new homepage sections, schema changes, auth.

## Verification
- Visit each `/l/:slug` page, view source, confirm title/meta/JSON-LD.
- Confirm bare-slug redirects.
- Confirm 15 suggestions appear in Internal Links tab.
- Confirm audit results appear in Page Audit tab and meta on `/` + `/why-coach-lyman` reflects rewrites.