
# Two-Part Plan: Learning Track + Client Financing

---

## Part 1 — Coursiv-Style Learning Track (No Rebuild)

You already own every piece. The plan is to wire them into a single packaged "track" experience and sell it like Coursiv sells its AI courses.

### What you already have
| Piece | Role in the track |
|---|---|
| **Audio Wisdom Library** | Audio lessons (stitched TTS audiobooks) |
| **Interactive Ebooks** | Reading + reflection prompts with localStorage progress |
| **Leadership Network Suite** | Tiered membership, module learning, referral tracking |
| **AI Concierge Clair** | In-track Q&A / tutor |
| **Email Marketing System** | Drip lessons + nudges |
| **Certification page** | End-of-track certificate |

### What gets built (~5 new pages, 1 table, 1 edge function)

1. **`learning_tracks` table** — title, slug, pillar, price_cents, modules jsonb (audio_id / ebook_id / quiz_id ordered list), drip_days, certificate_template
2. **`learning_track_progress` table** — user_id, track_id, module_index, completed_at, score
3. **`/tracks` index page** — public catalog of available tracks (Faith / Compliance / Coaching pillared cards)
4. **`/tracks/:slug` sales page** — uses your existing funnel components (hero, VSL slot, ROI calculator, testimonials, CTA)
5. **`/learn/:slug` student dashboard** — locked module list, progress bar, "next lesson" CTA, Clair Q&A widget docked
6. **`/learn/:slug/module/:i` lesson player** — switches between Audio Wisdom player, Ebook reader, or quiz based on module type
7. **`/admin/tracks`** — admin CRUD for building tracks (drag/drop modules from existing audio + ebook libraries, set drip schedule)
8. **Edge function `enroll-in-track`** — checkout success webhook → creates `learning_track_progress` + sends welcome email

### Pillar Tracks to ship at launch (using existing IP)
- **Faith Pillar** — "Sacred Greeks Foundations" (Sacred Greeks ebook + PROOF framework audio)
- **Compliance Pillar** — "Compliance Mastery for Coaches" (existing compliance content)
- **Coaching Pillar** — "I WILL Framework Track" (I WILL audio + Rejection Advantage modules)
- **Capital Pillar** — "FocusOS Capital Course" (credit/funding content already in FCC)

### Why this beats Coursiv
- You sell **transformation + certification**, not just lessons
- Each track ends in a **strategy call upsell** (your existing booking system)
- Drip schedule + Clair tutor keeps completion rates higher than passive video courses
- Certificate is shareable (LinkedIn-ready) → free marketing

### Footprint
~7 new files (5 pages, 1 edge function, 1 migration), ~2 edits (admin sidebar, public nav). **Medium-large scope.**

---

## Part 2 — Client Financing (Get Paid Upfront)

Goal: client pays $200/month for 12 months → **you get the full $5,000 in your bank within 1-3 days**, the financing provider eats the risk.

### Recommended stack (3 layers, complementary)

**Layer 1 — BNPL inside Stripe Checkout (zero new integration)**
You already have Stripe live with `STRIPE_SECRET_KEY`. Just enable these in your Stripe Dashboard → Settings → Payment Methods:

| Provider | Sweet Spot | Funded To You |
|---|---|---|
| **Affirm** | $50 – $30,000 (best for coaching $1k-$15k) | Next business day, full amount minus Stripe fee |
| **Klarna** | Pay-in-4 up to ~$1,000 | 1-2 days |
| **Afterpay** | Pay-in-4 up to ~$2,000 | 1-2 days |
| **Stripe Capital / ACH** | Enterprise contracts | Custom |

**No code changes needed.** Once enabled, they appear automatically on every Stripe Checkout session (your invoices, promissory note auto-pay, funnel checkouts).

**Layer 2 — High-ticket financing for $5k-$50k coaching/certification**
Stripe BNPL caps out around $30k. For premium offers add ONE of:

- **PayPal Pay Later** (free, instant approval, US/UK/DE)
- **Bread Financial / PayBright** (white-label, longer terms 6-36 months)
- **Uplift** (travel/coaching focus, 24+ month terms)

These need a small integration: hosted application URL embedded on your offer page → financing provider pays you → they collect from client.

**Layer 3 — In-house promissory note auto-pay (you already have it)**
For clients who don't qualify for Affirm, your existing **Promissory Notes** module (Stripe Auto-Pay + E-Sign + Ohio/Summit County legal clauses) lets you offer payment plans. You keep the receivable risk but earn interest.

### Recommended decision tree to surface to clients
```text
Offer Price        Primary CTA               Fallback
< $1,000           Pay-in-4 (Klarna/Afterpay)  Card
$1,000 - $5,000    Affirm (3-12 mo)            Pay in full
$5,000 - $30,000   Affirm (12-36 mo)           Promissory Note
$30,000+           Bread/Uplift application    Promissory Note + ACH
```

### What gets built for financing (~3 new files, 1 table)

1. **`financing_options` config table** — provider, min_amount, max_amount, funnel_id (which offers it shows on)
2. **`/admin/financing` settings page** — toggle providers on/off per offer, set min ticket size, configure application URLs
3. **`<FinancingCalculator>` component** — drops onto any sales page: "As low as $X/mo" widget that shows the cheapest available option based on price
4. **Update existing checkout edge functions** (`create-payment`, `create-invoice-payment`) — pass `payment_method_types: ['card', 'affirm', 'klarna', 'afterpay_clearpay']` to Stripe so BNPL appears

### What you (Lyman) need to do outside the app
- **Enable Affirm/Klarna/Afterpay in your Stripe Dashboard** (5-minute toggle, instant approval for established accounts)
- **Apply to PayPal Pay Later** (1 day, free)
- **(Optional) Apply to Bread or Uplift** for $30k+ tickets (1-2 weeks)

### Footprint for financing
~4 new files (1 page, 1 component, 1 migration, edits to 2 existing edge functions). **Medium scope.**

---

## Combined Footprint
- **~11 new files** total across both parts
- **3 new tables**, 1 new edge function, edits to 2 existing edge functions
- **No new Stripe integration** (you already have it)
- **No third-party API keys to add today** (Affirm/Klarna/Afterpay turn on inside Stripe Dashboard)

## Build Order Recommendation
1. **Financing first** (Part 2, ~1 build session) — unlocks higher conversion on every existing offer immediately
2. **Learning Track second** (Part 1, ~2 build sessions) — new revenue stream once financing is live so high-ticket tracks ($2k-$10k) sell better

---

## Open Questions Before I Build

1. **Which build first** — Financing (faster ROI) or Learning Track (new product) or both in sequence?
2. **For Learning Track**: which **single track** should I ship as the v1 template? My recommendation → **"I WILL Framework Track"** (Coaching pillar, Gold accent) — your strongest IP and you already have the audio + ebook content
3. **For Financing**: do you want me to build the in-app `<FinancingCalculator>` widget + admin toggle now, or wait until you've enabled Affirm/Klarna in your Stripe Dashboard first?
