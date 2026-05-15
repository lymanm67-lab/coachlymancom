## Recommendation: Hybrid A + D

Pick A as the primary fix and D as the safety net. Skip B (needs DevTools) and C (new vendor, new cost, new secret). Here is why this will actually work for ICF specifically:

**Why A works on `apps.coachingfederation.org`**
- The page is iMIS/eWeb. Coach cards are injected by JavaScript ~3-6 seconds after `DOMContentLoaded`.
- Firecrawl v2 supports an `actions` array (`wait`, `scroll`, `screenshot`) that runs inside their headless Chromium *before* the markdown snapshot. That is exactly the missing step in our current call (we only pass `waitFor: 8000` which waits but never scrolls, so lazy-loaded cards below the fold never render).
- Adding `actions: [{type:"wait",milliseconds:6000},{type:"scroll",direction:"down"},{type:"wait",milliseconds:3000},{type:"scrape"}]` and `proxy: "stealth"` is the documented Firecrawl pattern for SPA directories. We already pay for Firecrawl, so no new cost or secret.

**Why D is the safety net**
- Even with stealth + actions, individual ICF profile pages sometimes gate contact info behind a "Show contact" click that requires a real session. Apollo's people-search filtered by `title: "ICF Coach" OR "ACC" OR "PCC" OR "MCC"` returns the same humans with verified emails, no scraping needed.
- We already have `APOLLO_API_KEY` wired in `import-icf-coaches/index.ts`.

**What I won't promise**
- No scraper is 100% future-proof. ICF could add Cloudflare Turnstile tomorrow. The Apollo fallback exists precisely so the importer keeps producing leads when scraping degrades.

---

## Plan

### 1. Upgrade `import-icf-coaches` listing scrape (the JSON-render fix)

In `supabase/functions/import-icf-coaches/index.ts`, change the listing fetch (around line 353) from:

```ts
body: JSON.stringify({ url: listingUrl, formats: ["markdown","links","html"], waitFor: 8000, onlyMainContent: false })
```

to:

```ts
body: JSON.stringify({
  url: listingUrl,
  formats: ["markdown", "links", "html"],
  onlyMainContent: false,
  proxy: "stealth",
  actions: [
    { type: "wait", milliseconds: 5000 },
    { type: "scroll", direction: "down" },
    { type: "wait", milliseconds: 2500 },
    { type: "scroll", direction: "down" },
    { type: "wait", milliseconds: 2500 },
    { type: "screenshot" }
  ]
})
```

Apply the same `actions` block to `scrapeProfile()` (line 173) so individual coach profile contact info also renders.

### 2. Add an Apollo "title search" mode

Add a new `mode: "apollo-title"` branch in the same edge function that calls Apollo's `mixed_people/search` with:
- `person_titles: ["ICF Coach","Certified Coach","Executive Coach","Life Coach"]`
- optional `person_locations` from the request body
- `per_page: 25`, paginate up to user-specified cap

Map results into the same `clients` insert path the listing flow already uses. Tag `enriched:apollo-title`.

### 3. Surface both in the admin UI

In `src/pages/AdminICFImporter.tsx`, add:
- A "Use Apollo title search instead" button (calls the function with `mode: "apollo-title"`)
- A small note: "If the listing returns 0 coaches, ICF blocked the scrape - try Apollo or paste raw card text."

### 4. Test end-to-end (per Build-Test-Cycle rule)
1. Run listing scrape against `https://apps.coachingfederation.org/eweb/CCFDynamicPage.aspx?WebCode=CoachFndr` - confirm >0 profile URLs discovered.
2. Run Apollo title search with `person_locations: ["Ohio"]` - confirm >0 coaches inserted.
3. Run paste-text mode unchanged - confirm regression-free.
4. Run backfill mode - confirm regression-free.

### Files touched
- `supabase/functions/import-icf-coaches/index.ts` (edit)
- `src/pages/AdminICFImporter.tsx` (edit)

No DB migration. No new secrets. Scope = Medium.

### What would change my recommendation
- If A still returns 0 coaches after deploy, the listing is gated by Cloudflare/Turnstile and we'd need to escalate to C (Browserless). I'll know within one test run.
