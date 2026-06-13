## Goal
Turn `/podcast` into a hub that lists both podcast shows. Each show card links to its dedicated page.

## Changes

1. **New file: `src/pages/PodcastHub.tsx`**
   - Hero: "The Coach Lyman Podcast Network" + short intro line.
   - Two large show cards (responsive grid, 2 cols desktop / 1 col mobile):
     - **I Can't to I WILL** (Coaching / Gold pillar) -> `/podcast/i-cant-to-i-will`
       - Cover art, tagline, "Listen to Episodes" button.
     - **The Sacred Greeks** (Faith / Amber pillar) -> `/podcast/sacred-greeks`
       - Cover art, tagline, "Listen to Episodes" button.
   - SEO: title "Podcasts | Coach Lyman", meta description, JSON-LD CollectionPage.
   - Back to ERP floating button via existing layout (no change needed).

2. **Routes (`src/routes/publicRoutes.tsx`)**
   - `/podcast` -> `<PodcastHub />` (was `PodcastPromo`).
   - Add `/podcast/sacred-greeks` -> `<PodcastPromo />` (preserves the existing Sacred Greeks promo page at a new canonical URL).
   - Keep `/podcast/i-cant-to-i-will`, `/podcast/i-cant-to-i-will/:slug`, `/podcast/i-cant-to-i-will/be-a-guest` unchanged.

3. **No DB, no edge functions, no auth changes.**

## Out of scope
- No copy/style changes to the existing Sacred Greeks or I WILL pages.
- No sidebar changes (sidebar "Podcast" already points to `/podcast`, which will now be the hub).
- No redirect from old Sacred Greeks URL (it lived only at `/podcast`, so anyone landing there now sees the hub and clicks through).

## Test plan
- Visit `/podcast` -> see hub with 2 show cards.
- Click "I Can't to I WILL" card -> lands on existing I WILL page.
- Click "Sacred Greeks" card -> lands on existing promo page at `/podcast/sacred-greeks`.
- Verify sidebar "Podcast" link still works.
- Verify deep links `/podcast/i-cant-to-i-will/:slug` still resolve.
