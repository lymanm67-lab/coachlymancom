
# The I WILL Letter — Weekly Newsletter Launch Plan

A weekly Thursday email written by Dr. Lyman Montgomery. Sending and list management live on **Beehiiv** (best-in-class for growth, referrals, and monetization). This app handles brand, capture, archive, and integration.

## Positioning

- **Name:** The I WILL Letter
- **Tagline:** *From I CAN'T to I WILL — one mindset shift, every Thursday.*
- **Promise:** One short read (600–900 words) with a story, a shift, and one action you can take this week.
- **Cadence:** Weekly, Thursdays 7:00 AM ET (paired with the podcast drop)
- **Recurring sections:** The Shift • The Story • The Move (one action) • From the Studio (podcast tie-in)

## What gets built in this app

### 1. `/newsletter` landing page
- Hero with name, tagline, single-field email capture, social proof, sample-issue preview
- "What you get" 3-up: The Shift / The Story / The Move
- About Dr. Lyman block (reuses existing bio assets)
- "Latest issues" archive strip (pulled live from Beehiiv RSS)
- SEO: title under 60 chars, meta description, JSON-LD `NewsArticle`/`Periodical`, canonical to `www.coachlyman.com/newsletter`

### 2. Embedded signup blocks
Drop a small `<IWillLetterSignup />` component on:
- Home (below the hero CTA stack)
- `/press` (after the articles)
- `/podcast` and `/podcast/i-cant-to-i-will` (after episode list)
- Podcast guest "thank you" screen after application submit

### 3. Public archive at `/newsletter/archive`
- Server-rendered list of past issues pulled from Beehiiv's public RSS feed (cached 1 hour)
- Each issue links out to its canonical Beehiiv web URL (no duplicate-content SEO hit)

### 4. Backend integration (one edge function)
- `iwill-letter-subscribe`: receives `{ email, source }` from any signup block, calls Beehiiv API to create the subscriber with UTM source tagging, logs to a `newsletter_signups` table for our own analytics, returns success/error
- Quota + duplicate handling, honeypot anti-spam field

### 5. Admin tile
- New `/admin/newsletter` card showing: total signups this week/month, source breakdown, and a "Open Beehiiv" deep link. No campaign sending UI here — that lives in Beehiiv.

## What does NOT get built here (and why)

- **No broadcast sender in this app.** Lovable's email system is transactional-only; sending issues from here would tank deliverability and is explicitly off-limits. Beehiiv handles sending, deliverability, unsubscribe compliance, and engagement metrics.
- **No subscriber list storage as system of record.** Beehiiv is the source of truth; we keep a lightweight `newsletter_signups` log only for attribution.

## What you'll do in Beehiiv (one-time, ~30 min)

1. Create publication "The I WILL Letter" with the tagline above
2. Set custom domain `letter.coachlyman.com` (optional, recommended)
3. Brand: dark navy header, Plus Jakarta Sans, your existing logo
4. Enable the Referral Program (your built-in growth lever)
5. Enable Recommendations Network (free subscribers from related newsletters)
6. Create issue template with the 4 recurring sections above
7. Generate an API key and paste it here when prompted (stored as `BEEHIIV_API_KEY` secret)

## First 4 issues (suggested editorial calendar)

```text
Aug 7  — "The Day I Said I Can't" (launch issue + podcast Ep.1 tie-in)
Aug 14 — "Why 'Realistic' Is the Most Expensive Word You Use"
Aug 21 — "The 90-Second Rule for Killing an I CAN'T"
Aug 28 — "From Compliance to Conviction" (Faith/Compliance crossover)
```

## Technical details

- **New table:** `newsletter_signups` (id, email, source, utm_*, beehiiv_subscriber_id, created_at). RLS: insert allowed via edge function only; SELECT for admin via `has_role`.
- **New edge function:** `iwill-letter-subscribe` — Zod-validated body, calls `POST https://api.beehiiv.com/v2/publications/{pub_id}/subscriptions`, requires `BEEHIIV_API_KEY` and `BEEHIIV_PUBLICATION_ID` secrets.
- **New files:** `src/pages/Newsletter.tsx`, `src/pages/NewsletterArchive.tsx`, `src/components/IWillLetterSignup.tsx`, route entries in `publicRoutes.tsx`, admin tile in admin dashboard.
- **Memory:** save a `feature/i-will-letter` memory noting Beehiiv is the system of record and no broadcasts get built in-app.

## Secrets needed (after you create the Beehiiv publication)

- `BEEHIIV_API_KEY`
- `BEEHIIV_PUBLICATION_ID`

I'll request these via the secret tool when we reach that step — not before.

## Out of scope for this plan

- Paid tier / premium issues (revisit once free list > 500)
- SMS digest, push notifications
- Migrating any existing list — confirm separately if you have one to import
