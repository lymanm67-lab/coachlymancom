

# Path C: Full 97/100 Prospect Finder Build

Architecting the upgrade from **73 → 97/100** across 6 phases. Build in order — each phase ships independently and adds testable value.

## Score Math (current → target)

| Area | Weight | Now | Target | Δ |
|---|---|---|---|---|
| Email Accuracy | 18% | 70 | 95 | +4.5 |
| Intent Signals | 12% | 30 | 90 | +7.2 |
| Workflow Integration | 12% | 55 | 90 | +4.2 |
| Database Coverage | 18% | 60 | 80 | +3.6 |
| Compliance & Trust | 8% | 50 | 90 | +3.2 |
| Niche Fit | 7% | 80 | 95 | +1.1 |
| **Total gain** | | | | **+24 → 97** |

## Phase Plan (build order = highest leverage first)

### Phase 1 — Email Verify Cascade (+4 pts, ~6 credits)
- New edge fn `prospect-verify-email-cascade` — Apollo email → Hunter find → **NeverBounce verify**
- Schema: add `email_confidence INT (0-100)`, change `email_status` enum to include `verified_deliverable`
- UI: confidence ring badge in `ProspectResultsTable`
- **Needs:** `NEVERBOUNCE_API_KEY` (~$10/mo for 1k verifications)

### Phase 2 — Intent Signals Layer (+8 pts, ~9 credits) ← biggest single jump
- New edge fn `prospect-enrich-intent` — fan-out to 3 sources:
  - **Perplexity** (already configured) — recent funding/hiring/news per company
  - **BuiltWith** — tech stack signals (HubSpot/Salesforce/etc installs)
  - **Google Jobs** via SerpAPI — open roles mentioning category keywords
- Schema: `intent_score INT`, `intent_signals JSONB[]`, `intent_enriched_at TIMESTAMPTZ`
- UI: 🔥 intent badge + signal chips ("Hiring SDR · Just raised Series A")
- **Needs:** `BUILTWITH_API_KEY` (~$295/mo), `SERPAPI_KEY` (~$75/mo)

### Phase 3 — Workflow Integration (+4 pts, ~7 credits)
- New edge fn `prospect-push-to-sequence` — webhook dispatcher for Instantly/Smartlead/Lemlist
- HubSpot sync via existing connector (`standard_connectors hubspot`)
- Bulk CSV export with **column mapping UI** (drag-reorder, rename headers)
- New tables: `prospect_saved_searches`, `prospect_search_alerts` + pg_cron daily diff job
- UI: "Push to…" dropdown per row + bulk action bar

### Phase 4 — Database Coverage (+3 pts, ~6 credits)
- New edge fn `prospect-enrich-pdl` — People Data Labs fallback when Apollo misses
- Optional PhantomBuster LinkedIn Sales Nav scraper hook (async, queued)
- Caching: store every enriched contact in `prospect_results` w/ `enrichment_source[]` so repeat queries don't re-bill
- **Needs:** `PEOPLE_DATA_LABS_API_KEY` (~$98/mo), optional `PHANTOMBUSTER_API_KEY`

### Phase 5 — Compliance & Trust (+3 pts, ~5 credits)
- New table `prospect_suppression_list` (uploaded unsubscribes, hashed emails)
- Edge fn `prospect-compliance-check` — GDPR/CCPA jurisdiction flag + suppression filter on export
- Domain warm-up score lookup via existing email infra
- UI: compliance gate modal before CSV export / sequence push

### Phase 6 — Niche Fit Polish (+2 pts, ~3 credits)
- 6 pre-built ICP templates (Coaches $10-50k MRR, Agencies hiring SDRs, Pastors 500+ congregation, DODD owners scaling, Faith-based founders, Compliance officers)
- "Find lookalikes" action — uses Apollo `match` endpoint w/ seed prospect

---

## Files & Schema (full scope)

### New Edge Functions (5)
```
supabase/functions/prospect-verify-email-cascade/index.ts
supabase/functions/prospect-enrich-intent/index.ts
supabase/functions/prospect-push-to-sequence/index.ts
supabase/functions/prospect-enrich-pdl/index.ts
supabase/functions/prospect-compliance-check/index.ts
```

### Migrations (4)
1. `prospect_results` — add `email_confidence`, `intent_score`, `intent_signals`, `intent_enriched_at`, `enrichment_source[]`
2. New table `prospect_saved_searches` (+ RLS user_id = auth.uid)
3. New table `prospect_search_alerts` + pg_cron scheduled diff
4. New table `prospect_suppression_list` (hashed emails, RLS)

### New UI Components
```
src/components/marketing/research/IntentSignalBadge.tsx
src/components/marketing/research/EmailConfidenceRing.tsx
src/components/marketing/research/SavedSearchesPanel.tsx
src/components/marketing/research/SequencePushDropdown.tsx
src/components/marketing/research/CsvColumnMapper.tsx
src/components/marketing/research/ComplianceGateModal.tsx
src/components/marketing/research/IcpTemplatePicker.tsx
```

### Edits
- `src/pages/ProspectFinder.tsx` — wire all phases
- `src/components/marketing/research/ProspectResultsTable.tsx` — confidence ring, intent chips, push dropdown
- `src/components/marketing/research/ProspectCompetitorComparison.tsx` — bump scores to reflect new state

---

## API Key Checklist (in build order)

| Phase | Secret | Cost/mo | Required? |
|---|---|---|---|
| 1 | `NEVERBOUNCE_API_KEY` | ~$10 | Yes |
| 2 | `BUILTWITH_API_KEY` | ~$295 | Yes |
| 2 | `SERPAPI_KEY` | ~$75 | Yes |
| 4 | `PEOPLE_DATA_LABS_API_KEY` | ~$98 | Yes |
| 4 | `PHANTOMBUSTER_API_KEY` | ~$59 | Optional |
| **Total** | | **~$478-537/mo** | |

Already available: `PERPLEXITY_API_KEY`, `APOLLO_API_KEY`, `HUNTER_API_KEY`, HubSpot connector.

---

## Credit Estimate per Phase

| Phase | Credits | Cumulative Score |
|---|---|---|
| 1 — Email cascade | ~6 | 77 |
| 2 — Intent signals | ~9 | 85 |
| 3 — Workflow | ~7 | 89 |
| 4 — DB coverage | ~6 | 92 |
| 5 — Compliance | ~5 | 95 |
| 6 — Niche polish | ~3 | **97** |
| **Total** | **~36 credits** | |

---

## Recommended Execution

**Build Phase 1 + 2 first** (15 credits → 85/100). That captures **2/3 of the total score gain** and only needs 3 of the 5 paid APIs. Phases 3-6 ship as separate sessions so you can pause/budget.

## Approval to start

Reply with one of:
- **"build phase 1"** — I scaffold edge fn + schema, then prompt for `NEVERBOUNCE_API_KEY`
- **"build phase 1+2"** — Recommended; ship the 85/100 jump in one session
- **"build all phases"** — Full ~36 credit run, I'll prompt for each API key as we hit it
- **"adjust the plan"** — tell me what to change

