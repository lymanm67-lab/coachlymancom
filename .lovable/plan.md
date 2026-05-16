
# Three-Part Build: Score, Wizard, Speed Claim

Three connected pieces that together create a Denovo-style "wow" entry point while feeding existing funnels.

---

## Part 1: Founder Clarity Score (quiz lead magnet)

A 60-second, 7-question quiz that scores a visitor's business idea/offer on 5 dimensions, gives them a personalized PDF report, and routes them into the matching pillar funnel.

### Quiz dimensions (each 0-20, total /100)
1. **Clarity** — can they describe the offer in one sentence?
2. **Audience** — do they know exactly who buys?
3. **Offer Strength** — outcome, urgency, proof
4. **Monetization** — pricing model and revenue path
5. **Momentum** — current traction + courage to execute

### Question flow (7 total, mostly choice-based)
1. Which describes your stage? (Idea / Launched / Stuck / Scaling)
2. Pick the pillar that fits best (Faith / Compliance / Coaching / Finance)
3. One-line offer description (text, scored by AI)
4. Who is your buyer? (multi-choice + "other")
5. Current monthly revenue (range)
6. Biggest blocker right now (choice)
7. Email + name (gate to reveal score)

### Output
- Animated score reveal (0-100) with tier label: Spark / Builder / Operator / Scaler
- 5-axis radar of dimension scores
- 3 personalized next-step recommendations linking into existing funnels (Rejection Advantage, Workflow Office, Clarity Hub, Prism, etc.)
- Email delivery of a branded PDF report via Resend
- CTA: "Book a strategy call" or "Launch your funnel in under an hour" (links to Part 2 wizard)

### Routing logic
- Score 0-40 -> Rejection Advantage / I WILL framework funnel
- Score 41-70 -> Workflow Office System funnel
- Score 71-100 -> Enterprise lead capture / strategy call

### Where it lives
- Public route `/clarity-score`
- Entry points: homepage hero secondary CTA, gateway, blog footer CTA, exit-intent

---

## Part 2: Offer Launchpad (one-prompt asset bundle wizard)

A single guided form where a user describes their offer once, and the system generates:
- Pitch deck (5-7 slides) via existing DeckGenerator pipeline
- Funnel landing page (draft saved to funnels table, pillar-themed)
- VSL script (3-min, photorealistic specs, default presenter)
- 5-email nurture sequence
- 3 social post drafts (one per pillar style)
- ROI calculator preset

### Input form (single screen)
- Offer name
- One-sentence promise
- Target audience
- Pillar (Faith / Compliance / Coaching / Finance — drives theming)
- Price point
- Optional: existing brand assets, key proof points

### Generation flow
- Single edge function `offer-launchpad` orchestrates parallel calls to:
  - Existing DeckGenerator logic
  - `engagement-ai` for VSL script (uses VSL User Specs memory)
  - `engagement-ai` for email sequence + social posts
  - Direct insert into `funnels` table with pre-filled landing copy
- Live progress UI showing each asset as it completes (streaming SSE)
- Final "Launchpad Result" page with download/edit links for every asset

### Cost controls (per Core rules)
- Quota check 100/user/day on the orchestrator
- Cache by SHA-256 of input payload (24h)
- Confirm-before-batch modal before kicking off (shows estimated credits)

### Where it lives
- Admin route `/admin/offer-launchpad` (gated by useRequireAdmin)
- Public funnel-style route `/launchpad` for marketing demos (email-gated, generates limited preview: deck outline + VSL hook only)

---

## Part 3: "Under an Hour" Speed Positioning

Marketing layer on top of Parts 1 + 2. No new product surface, just positioning + proof.

### Homepage band
- New section under hero: "From idea to live funnel in under an hour."
- 4-step visual: Score (60s) -> Launchpad (15 min) -> Edit (20 min) -> Publish (5 min)
- CTA primary: "Take the Clarity Score"
- CTA secondary: "See the Launchpad"

### Trust proof
- Live counter (real query): "X offers launched this month" pulling from `funnels` table where created via launchpad
- Optional timer widget on Launchpad result page showing actual elapsed minutes from form submit to publish

### Copy assets to update
- Hero subhead variant
- Pricing page bullet
- Meta description on `/`, `/clarity-score`, `/launchpad`
- New JSON-LD on Launchpad page

---

## Technical Section

### New routes
```text
/clarity-score                   (public quiz)
/clarity-score/result/:token     (shareable result page)
/launchpad                       (public preview wizard)
/admin/offer-launchpad           (full admin version)
```

### New tables (single migration)
```text
clarity_scores
  id, email, name, pillar, dimension_scores jsonb,
  total_score int, tier text, recommendations jsonb,
  report_url text, created_at, share_token text

offer_launches
  id, user_id, input jsonb, status, deck_id, funnel_id,
  vsl_script text, email_sequence jsonb, social_posts jsonb,
  elapsed_seconds int, created_at, completed_at
```
Both: RLS — owner read/write, admin read-all, anon SELECT only via share_token for clarity_scores.

### New edge functions
- `clarity-score-grade` — AI scores the open-text answer + composes recommendations, sends PDF via Resend
- `offer-launchpad` — orchestrator that streams progress and calls into existing generators

Both follow AI Cost Controls (quota, cache, confirm).

### Reused infrastructure
- `engagement-ai` unified handler
- DeckGenerator pipeline
- Resend templates
- ROI Calculator presets
- Funnel landing template engine
- Lead scoring (`compute_lead_score`) — both quiz and launchpad add signals

### Files to add (high level)
```text
src/pages/ClarityScore.tsx
src/pages/ClarityScoreResult.tsx
src/pages/OfferLaunchpad.tsx
src/pages/admin/OfferLaunchpadAdmin.tsx
src/components/clarity/QuizFlow.tsx
src/components/clarity/ScoreRadar.tsx
src/components/launchpad/LaunchpadForm.tsx
src/components/launchpad/AssetProgressList.tsx
src/components/home/SpeedBand.tsx
supabase/functions/clarity-score-grade/index.ts
supabase/functions/offer-launchpad/index.ts
```

### Build order
1. Migration + edge functions (Parts 1 + 2 backends)
2. Quiz UI + result page + Resend PDF (Part 1 end-to-end)
3. Launchpad admin form + orchestrator UI (Part 2 admin)
4. Public Launchpad preview (Part 2 lite)
5. Homepage SpeedBand + counter + meta updates (Part 3)
6. Wire CTAs across existing funnels and gateway
7. E2E test the full flow per Build-Test Cycle rule

### Out of scope
- Auto-publishing the generated funnel (user reviews + clicks publish)
- New AI providers — uses existing Lovable AI Gateway
- Branding kit / logo gen (skip per prior decision — Denovo's weakest fit for your audience)

---

## Why this works
- **Reuses** every major system you already built (no duplication)
- **Captures** Denovo's strongest UX ideas (score + one-prompt bundle + speed claim) without copying their wrong-for-you parts
- **Feeds** existing funnels instead of replacing them
- **Differentiates** with real depth: their output is generic; yours is pillar-aware and IP-branded (I WILL™, PROOF™, F.I.S.T)

Estimated scope: ~14 new files, 1 migration, 2 edge functions. Recommend turning on Plan Mode (you're already in it) and approving in chunks (Part 1 -> Part 2 -> Part 3) rather than one mega-build.
