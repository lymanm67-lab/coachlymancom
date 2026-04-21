

# BOPA Finder — Borrow Other People's Audience Intelligence Hub

A premium opportunity discovery and pitch tracking system for finding podcasts, newsletters, communities, and partners to promote your services across all 3 brand pillars.

## What gets built

### 1. Database schema (8 tables, RLS-protected)

```text
bopa_opportunities        Main records: name, platform, niche, audience size, contact, status
bopa_scores               1-10 ratings: relevance, trust_transfer, visibility, accessibility, monetization
bopa_brand_lanes          FDCA/FocusOS, Leadership/Coaching, Sacred Greeks (seeded)
bopa_offers               Lead magnets, talks, webinars, services tied to brand lanes
bopa_pitches              Outreach activity log: channel, message, sent_at, response
bopa_results              Outcomes: appearances, leads_generated, clients_generated, revenue
bopa_saved_views          Filter presets (Local Ohio, Faith-based, DODD, Greek life, etc.)
bopa_outreach_drafts      AI-generated drafts cache (24h, per ai-cost-controls)
```

All tables: `user_id uuid` + RLS `auth.uid() = user_id` for full isolation.

### 2. Pages and routes

```text
/admin/bopa                     Hub (dashboard + KPIs + saved views)
/admin/bopa/opportunities       Table view with filters + score sorting
/admin/bopa/pipeline            Kanban: To Research → Ready to Pitch → Pitched → Follow Up → Booked → Published → Converted
/admin/bopa/opportunity/:id     Detail drawer/page: scoring, AI assistant, pitch log, results
/admin/bopa/reports             Funnel metrics + audience attribution
```

Route gated by `useRequireAdmin`. Floating "Back to ERP" preserved (per global rule).

### 3. Components (under `src/components/bopa/`)

```text
BOPADashboard.tsx          KPI cards + recent activity + quick-add
BOPAOpportunityTable.tsx   Sortable table, score badges, brand-lane chips
BOPAOpportunityForm.tsx    Add/edit modal (all fields)
BOPAScoreEditor.tsx        5 sliders (1-10) → live total + tier badge
BOPAPipeline.tsx           Kanban (reuse CRMPipeline pattern)
BOPAFilters.tsx            Multi-select: platform, niche, geo, brand, score range, warm/cold, stage
BOPASavedViews.tsx         Save/load filter presets
BOPAAIAssistant.tsx        Generate pitches, DMs, hooks, CTAs (opportunity-aware)
BOPAReports.tsx            Charts: opportunities found, pitch rate, response rate, attribution
BOPABrandLaneMatcher.tsx   Suggests best offer/magnet/topic per opportunity
```

### 4. Scoring engine

Total = sum of 5 dimensions (1-10 each), max 50.
Tiers: 40+ Premium / 30-39 Strong / 20-29 Moderate / <20 Low.
Color-coded badges, sortable column, default sort = highest first.

### 5. AI assistant (edge function: `bopa-ai`)

Single edge function, multiple modes via `type` param (matches your unified handler pattern):
- `outreach-email` — Cold pitch tailored to platform + brand lane
- `dm-script` — LinkedIn/IG short-form
- `follow-up` — Polite nudge sequence (3 versions)
- `guest-pitch` — Podcast-specific angle with episode topic ideas
- `webinar-proposal` — For associations/communities
- `audience-fit-summary` — "Why this audience matches" + recommended hook/CTA/lead magnet

Uses `google/gemini-3-flash-preview`, streaming SSE, with full AI cost controls per your memory:
- 100/user/day quota check
- 24h SHA-256 cache via `ai_response_cache`
- Confirm-before-batch (warns if generating >3 at once)

Drafts saved to `bopa_outreach_drafts` so you can edit and re-use.

### 6. Brand lane matching

3 seeded lanes (FDCA/FocusOS amber, Leadership/Coaching teal, Sacred Greeks gold — matches your pillar colors). Each opportunity tagged with one or more lanes. Matcher suggests:
- Best offer to pitch
- Best lead magnet
- Best speaking topic

Suggestions powered by AI from your existing offers + lead magnets.

### 7. Filters + saved views

Pre-seeded views: Local Ohio, National, Faith-Based, DODD/Compliance, HR Leadership, Greek Life, Podcasts Only, High-Score (40+).
Custom views save the active filter combo per user.

### 8. Reporting dashboard

Charts (recharts):
- Opportunities found (by week/month)
- Pitched vs response rate
- Booking rate funnel
- Appearances completed
- Leads + clients generated
- Attribution: which audiences produced revenue (joins `bopa_results`)

### 9. UI / styling

- Dark navy theme (`bg-dark-section`), Plus Jakarta Sans (per Core memory)
- Score badges color-coded by tier
- Brand lane chips amber/teal/gold (per brand pillar consistency)
- Mobile responsive: table → card stack on <768px
- No em/en dashes anywhere (per writing rules)
- Floating "Back to ERP" button

### 10. Future-ready integration hooks

Empty stub edge functions (commented placeholders, no logic):
- `bopa-import-podcast-api` — for Podchaser/Listen Notes later
- `bopa-sync-calendar` — Google Cal slots
- `bopa-resend-pitch` — wire to existing Resend infra
- `bopa-crm-sync` — push booked opportunities to `clients` table

Schema uses `external_ids jsonb` field on opportunities for any future API mapping.

## Navigation entry

Add to ERP Control Center sidebar under "CRM & Growth" group:
- Icon: `Radar` (Lucide)
- Label: "BOPA Finder"
- Link: `/admin/bopa`

## Files to be created (~18 files)

```text
supabase migration             1 file (schema + RLS + seeds)
supabase/functions/bopa-ai/    1 edge function
src/pages/                     5 pages (Hub, Opportunities, Pipeline, Detail, Reports)
src/components/bopa/           10 components (listed above)
src/routes/adminRoutes.tsx     Edit (add 5 routes)
src/components/erp/...         Edit (add sidebar entry)
```

## Out of scope (call out later if needed)

- Live API imports (Podchaser, ListenNotes) — stubbed for v2
- Calendar booking sync — stubbed for v2
- Auto-send pitches via Resend — manual copy/paste in v1, one-click send in v2
- Mobile native app

---

Reply **"go"** to build, or tell me what to cut/add.

