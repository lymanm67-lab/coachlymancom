
# Port COD Enhancements From Focused Driven Coach Into Coach Lyman

The other app (Focused Driven Coach) already shipped the 4 tools we identified as COD gaps. Goal: replicate them inside this Coach Lyman ERP, adapted to your existing patterns (admin-gated routes, ERP module hub, dark navy theme, AI cost controls, FocusOS Capital instead of new financing).

## What Exists in Focused Driven Coach (source of truth)

| Tool | Page | Edge Function | Table |
|---|---|---|---|
| AI Sales Coach | `growth-accelerator/SalesCoach.tsx` | `sales-coach-analyze` | `sales_call_reviews` |
| Auction Campaign Playbook | `growth-accelerator/AuctionPlaybook.tsx` | `auction-campaign-generate` | `auction_campaigns` |
| Slide Deck Generator | `growth-accelerator/DeckGenerator.tsx` | `deck-generate` | `generated_decks` |
| Financing & Card-Decline Recovery | `growth-accelerator/Financing.tsx` | `recover-failed-charge` | `failed_charge_recoveries` |

## What to Build Here (4 modules)

### 1. AI Sales Coach — `/admin/sales-coach`
- Upload audio or paste transcript.
- Edge function `sales-coach-analyze` scoring rapport, discovery, objection handling, close strength, talk-ratio (Lovable AI, `google/gemini-2.5-pro`, structured output).
- Stores results in `sales_call_reviews`.
- Dashboard chart: close-rate trend over time.
- Add to ERP Control Center sidebar (Coaching pillar — Gold accent).

### 2. Auction Campaign Playbook — `/admin/auction-playbook`
- Wizard: offer name, list size, target revenue, start date.
- Generates 7-email sequence + 5 social posts via the existing `engagement-ai` handler with new `auction_campaign` workflow type (reusing your unified AI handler instead of porting `storysmith-draft`).
- Static playbook doc (positioning, scarcity tactics, post-mortem checklist).
- Stores in `auction_campaigns`.

### 3. Deck Generator — `/admin/deck-generator`
- Input: outline + audience + goal.
- Edge function `deck-generate` → structured JSON (title, sections, bullets, speaker notes, suggested visuals).
- Renders in 1920×1080 in-app slide editor; PDF export via print stylesheet.
- Stores in `generated_decks`.

### 4. Financing Recovery — extend FocusOS Capital
- You already have FocusOS Capital, so do NOT add a separate financing page.
- Add a "Card Decline Recovery" tab inside the existing FocusOS Capital admin view.
- Edge function `recover-failed-charge` lists failed Stripe `payment_intents` (last 90 days) with one-click retry; sends recovery email via existing Resend infrastructure.
- BNPL config note pointing at `create-payment` and `credits-checkout` for Affirm/Klarna/Afterpay enable.

## Adaptations to Coach Lyman Conventions

- Routes: `/admin/*` (matches existing admin pattern), wrapped with `useRequireAdmin` (not GrowthAcceleratorGate).
- AI calls: route through `engagement-ai` unified handler where possible; new edge functions follow AI Cost Controls (quota 100/user/day, 24h SHA-256 cache, confirm-before-batch).
- Storage bucket: `sales-call-audio` (private, admin-only).
- ERP Hub: register all 4 as modules with proper pillar colors (Coaching = Gold).
- Floating "Back to ERP" button on every new page.
- Dark navy theme + Plus Jakarta Sans.

## Database Migration (one)

```text
sales_call_reviews   (user_id, closer_name, call_date, transcript, audio_url,
                      rubric_scores jsonb, feedback, close_outcome) — RLS owner

auction_campaigns    (user_id, name, offer, start_at, end_at,
                      generated_assets jsonb, status, revenue_actual) — RLS owner

generated_decks      (user_id, title, outline_input, deck_json jsonb,
                      audience, goal) — RLS owner

failed_charge_recoveries (user_id, stripe_payment_intent_id, amount,
                          customer_email, status, last_attempt_at) — RLS owner

storage bucket: sales-call-audio (private)
```

## New Edge Functions

| Function | Purpose |
|---|---|
| `sales-coach-analyze` | Lovable AI structured analysis (Gemini 2.5 Pro) |
| `deck-generate` | Lovable AI → structured deck JSON |
| `recover-failed-charge` | Stripe failed PI fetch + retry + Resend email |
| `auction-campaign-generate` | Wraps `engagement-ai` with auction prompt set |

All four follow Cost Controls memory: quota check, response cache, JWT verify.

## Footprint
~14 new files (4 pages, 4 edge functions, 1 migration, ~5 small components/hooks), ~3 edits (ERP Control Center registry, sidebar, App routes). **Large scope** — full Plan Mode build.

## Out of Scope (v1)
- Real-time call transcription (upload only).
- Native PPTX export (PDF print only).
- Auction auto-send (assets only; sending stays in your existing email tools).
- Andromeda image-ad generator.

## Open Question Before Build
The Focused Driven Coach edge functions use `storysmith-draft` and Coach-specific schemas. Confirm before I build:
1. **Port code 1:1 or rewrite for Coach Lyman patterns?** Recommend rewrite — your `engagement-ai` unified handler, AI cost controls, and `useRequireAdmin` differ enough that direct copy will break.
2. **Financing**: confirm the "extend FocusOS Capital" approach instead of a standalone page.
