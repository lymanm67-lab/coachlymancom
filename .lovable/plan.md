

# Hybrid Prospect Finder — tied into Market Intelligence

Add a fourth tab inside the Research & Intelligence hub (`/admin/marketing/research`) called **Prospect Finder**, sitting next to Market Intelligence, YT Opportunity Engine, and AI Research. Built on the existing `<QueryTerminal>` UX so it feels native to the hub.

## Where it lives

```text
/admin/marketing/research
  ├─ Market Intelligence  (existing)
  ├─ YT Opportunity Engine (existing)
  ├─ AI Research          (existing)
  └─ Prospect Finder      (NEW — Apollo + Hunter hybrid)
```

One new tab in `ResearchHub.tsx`, one new page component, plus a `TabIntroNarration` overview entry. No new top-level route — it's a child of the existing hub.

## Phased build (B1 → B2 → B3)

**B1 — Schema (1 migration)**
- `prospect_searches` — query history per user (filters JSONB, result count, provider used)
- `prospect_results` — individual contacts (name, title, company, email, email_status, linkedin, source, search_id)
- `prospect_lists` + `prospect_list_items` — saved lists for outreach
- `prospect_api_credits` — track Apollo (75/mo) and Hunter (25/mo) free-tier usage so we never blow the cap
- RLS: `auth.uid() = user_id` on all four tables

**B2 — Edge functions (2 functions)**
- `prospect-search-apollo` — calls Apollo `/mixed_people/search` with title, company size, location, industry filters. Decrements credit counter, caches results 7 days by query hash.
- `prospect-find-email` — Hunter `email-finder` fallback for any Apollo result missing a verified email. Same caching + quota pattern as existing AI cost controls.
- Both gated by `useRequireAdmin` server-side check, secrets pulled from Supabase env.

**B3 — UI inside the new tab**
- `<QueryTerminal>` with prospect blocks: Job Title, Seniority, Company Size, Industry, Location, Keywords. Pillar accent: coaching gold.
- Quick templates: "DODD Agency Owners — Ohio", "Church Youth Pastors — Midwest", "Coaches & Consultants — US"
- Results table: name, title, company, email + verification badge, LinkedIn, source provider badge (Apollo / Hunter), "Add to list" action
- Credit meter in header: `Apollo 12/75 · Hunter 4/25` so usage is always visible
- Saved lists drawer + CSV export
- "Send to Outreach" button stub (wires into existing email system later — out of scope here)

## Files to create / edit

```text
NEW  supabase/migrations/<ts>_prospect_finder.sql
NEW  supabase/functions/prospect-search-apollo/index.ts
NEW  supabase/functions/prospect-find-email/index.ts
NEW  src/pages/ProspectFinder.tsx
NEW  src/components/marketing/research/ProspectResultsTable.tsx
NEW  src/components/marketing/research/ProspectCreditMeter.tsx
EDIT src/components/marketing/hubs/ResearchHub.tsx   (add 4th tab + overview)
```

7 files, schema + 2 edge functions + UI = **Large scope**. Will need 2 secrets when build starts: `APOLLO_API_KEY`, `HUNTER_API_KEY`.

## Out of scope (call out for later)
- Auto-outreach / email sending (reuses existing Resend infra in a follow-up)
- CRM sync
- Paid-tier Apollo features (intent signals, buying committee)

## Approve to proceed
Reply "go" and I'll build B1 (migration only) first so the schema is in place, then ask for the two API keys before deploying B2.

