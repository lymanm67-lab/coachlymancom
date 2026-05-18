
# SEO + AI Search + Trust Command Center

A unified `/admin/seo-command-center` hub that helps coachlyman.com rank better on Google, get cited by AI engines (ChatGPT, Perplexity, Gemini, Claude), and convert more visitors across all three lanes: Coaching, Compliance, and Sacred Greeks.

## What gets built (8 modules in 2 phases)

**Phase 1 — Foundation (build first, ship, then start Phase 2):**
1. **Keyword Intelligence Dashboard** — manage keyword clusters by lane, with live Semrush volume/difficulty/competition data
2. **Page Audit + E-E-A-T Optimizer** — score every public page 1–100 on SEO, AI-readiness, Trust, and Conversion, with red/yellow/green recommendations
3. **Schema Generator** — JSON-LD builder for Person, Organization, Article, FAQPage, Course, Book, Podcast, Video, Event, Review, LocalBusiness, ProfessionalService
4. **Trust Profile + Proof Vault** — single source of truth for bio variants, credentials, books, testimonials, case studies, media mentions, with lane tagging so the right proof renders on the right page

**Phase 2 — Content tools (after Phase 1 is approved):**
5. **FAQ + Question Builder** — AI-generated FAQ blocks per page (direct answer + plain explanation + proof + soft CTA), optimized for AI answer engines
6. **Internal Linking Assistant** — anchor-text + placement suggestions across the three lane clusters (DODD / Coaching / Sacred Greeks)
7. **CTA Manager** — central library of conversion CTAs (book strategy call, FocusOS, Sacred Greeks App, etc.) attachable to pages by lane + funnel stage
8. **Content Opportunity Finder** — AI + Semrush hybrid that recommends blog/video/podcast/lead magnet ideas by lane, funnel stage, and AI-search potential

A single **AI Citation Readiness Checklist** + **Technical SEO Checklist** run alongside the Page Audit (not separate modules — they feed into the audit score).

## Lane-aware throughout

Every record carries a `business_lane` tag: `coaching | compliance | sacred_greeks | shared`. Filters, color coding (gold / teal / amber), and proof selection all respect this.

## Architecture

```text
/admin/seo-command-center
├── Tab: Keywords         → seo_keywords table + Semrush live lookup
├── Tab: Page Audit       → seo_page_audits table + AI scoring edge function
├── Tab: Schema           → seo_schema_templates + JSON-LD generator (client-side)
├── Tab: Trust + Proof    → trust_profile + proof_vault tables (extends existing testimonials)
├── Tab: FAQ Builder      → seo_page_faqs table + AI generator
├── Tab: Internal Links   → AI suggestions over existing routes/blog table
├── Tab: CTAs             → seo_ctas table + page→CTA mapping
└── Tab: Content Planner  → seo_content_ideas table + AI + Semrush
```

## Technical details

**Database** (Phase 1 migration, ~6 tables):
- `seo_keywords` — keyword, intent, lane, priority, difficulty, volume, target_url, content_type, cta_id, status, semrush_synced_at
- `seo_page_audits` — page_url, scores (seo/ai/trust/conversion), recommendations jsonb, last_audited_at
- `seo_schema_templates` — name, schema_type, jsonld jsonb, attached_pages
- `trust_profile` — singleton record with bio variants + credentials arrays
- `proof_vault` — type, title, body, asset_url, lanes[], tags[], usage_count
- `seo_ctas` — label, url, supporting_copy, lane, funnel_stage, conversion_goal (Phase 2)

All tables: RLS admin-only via `has_role(auth.uid(), 'admin')`. No anon access.

**Edge functions** (all follow AI Cost Controls memory: 100/user/day quota, 24h SHA-256 cache, confirm-before-batch):
- `seo-keyword-sync` — calls Semrush `keyword_research` + `serp_analysis` for keywords in the dashboard
- `seo-page-audit` — fetches page HTML, sends to Lovable AI (Gemini Flash) with E-E-A-T rubric, returns scored JSON
- `seo-content-suggest` — Gemini Pro for content ideas, optionally enriched with Semrush keyword data
- `seo-faq-generate` — Gemini Flash, lane-aware FAQ blocks
- `seo-internal-links` — Gemini Flash over current routes + published blog posts

**Reuse (not rebuild)**:
- `SEOAnalysisPanel.tsx` → extracted into a shared `useSEOScore` hook used by Page Audit tab
- Existing `testimonials`, `case_studies`, `blog_posts` tables → joined into Proof Vault, not duplicated
- `content-studio` AI patterns → reused in FAQ Builder + Content Planner
- Admin shell from `architecture/admin-dashboard` memory (pillar-based styling, tabs)

**Per-page integration** (light touch, no page rewrites in Phase 1):
- A new `<SEOInjector />` component reads `seo_page_audits` + `seo_schema_templates` for the current route and emits Helmet meta + JSON-LD
- Pages opt in by adding `<SEOInjector page="/strategy-call" />` — content stays in your control, metadata is centrally managed
- Phase 2 adds `<FAQBlock pageUrl="..." />` and `<TrustStrip lane="compliance" />` components that pull from the database

**Routing**: New top-level route `/admin/seo-command-center` registered in `src/routes/adminRoutes.tsx`, gated by `useRequireAdmin`.

**SEO indexing**: New admin route is gated, so it's added to `Disallow` in `public/robots.txt` and NOT to sitemap/indexing pings (per `seo-indexing-checklist.md`).

## What this plan does NOT include (kept out to control scope)

- **Modules 12–14 from the spec** (Page Audit Report PDF export, About-Dr-Lyman generator, standalone Technical SEO Checklist) — these are folded into Page Audit + Trust Profile to avoid duplication. Standalone versions can be added later if needed.
- **Auto-rewriting existing pages** — the system generates and stores recommendations; applying them to actual page components is a per-page decision you make.
- **CSV/PDF exports** — listed in spec but deferred to a Phase 2 follow-up once you've used the tools and know what reports you actually want.
- **Real Google Search Console integration** — possible later via the existing connector, not needed to ship Phase 1.

## Build order

1. Migration: 4 Phase 1 tables + RLS
2. Admin shell + 4 Phase 1 tabs (Keywords, Page Audit, Schema, Trust + Proof)
3. 3 edge functions (keyword-sync, page-audit, schema is client-only)
4. `<SEOInjector />` wired into 5 highest-value pages (Strategy Call, Enterprise, Pricing, the 3 pillar pages)
5. End-to-end test (E2E memory rule), then ship Phase 1 and pause for your review
6. Phase 2 begins on your approval

## Open question before build starts

I'll target the published domain `https://www.coachlyman.com` for all Page Audit fetches and Semrush lookups (matches your canonical-domain memory). Confirm or override.
