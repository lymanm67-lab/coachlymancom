
# Sigma Nashville — Sacred Not Sinful Giveaway

A private, 2-day claim page for Phi Beta Sigma brothers who attended the Nashville presentation. First 20 verified entries get a free signed copy of *Sacred, Not Sinful* shipped; after that it's a waitlist.

## 1. New public page — `/sigma-nashville-giveaway`

Not linked from nav. You share the URL directly with attendees.

Sections:
- **Hero** — "Phi Beta Sigma × Nashville: Claim Your Free Copy" with book cover, Sigma-blue accent, and the promise ("First 20 brothers to complete the form + post get a signed copy shipped free").
- **Live counter** — "X of 20 claimed" pulled from DB (fills in real time so late claimers feel the urgency).
- **How it works (3 steps)** — 1) Post to IG/FB/LinkedIn about what you learned in Nashville and tag @coachlyman + #SacredNotSinful, 2) Copy your post URL, 3) Fill the form below.
- **Claim form** (see fields below).
- **Countdown timer** to the deadline.
- **Fine print** — US shipping only (assumed — flag if you also want intl), one book per person, chapter name will be verified.

Three page states driven by claim count + deadline:
- `open` (count < 20 and before deadline) → full form
- `full` (count = 20) → "All 20 claimed" + short waitlist form (email + chapter only)
- `closed` (past deadline) → thank-you message + link to buy the book

## 2. Form fields (all required unless noted)

- First name
- Last name
- Email
- Phone (for shipping issues, optional)
- Sigma chapter name + city (e.g. "Alpha Chapter — Washington DC")
- Line of / crossing year (optional, builds bond)
- Mailing address: street 1, street 2 (opt), city, state, ZIP
- Social post URL (must contain `instagram.com`, `facebook.com`, `linkedin.com`, `x.com`, `threads.net`, or `tiktok.com` — client + server validation)
- Platform (radio: IG / FB / LinkedIn / X / Threads / TikTok)
- Confirmation checkbox: "I attended Dr. Montgomery's Nashville presentation and my post tags him."
- Honeypot field (spam prevention)

## 3. Backend

New table `sigma_nashville_claims`:
- name fields, email, phone, chapter, line_name, crossing_year
- shipping address fields
- post_url, post_platform
- position (1–20, assigned atomically at insert)
- status: `pending_verification` | `verified` | `shipped` | `rejected` | `waitlisted`
- admin_notes, rejection_reason
- ip_address, user_agent
- created_at, verified_at, shipped_at

RLS: `anon` INSERT allowed with rate-limit trigger (max 3 attempts / hour / IP, reusing the pattern from `check_email_rate_limit`). Only admins SELECT/UPDATE. Grants on the table for `anon` INSERT, `authenticated` for admin reads via `has_role`, `service_role` for the edge function.

Atomic position assignment via a Postgres function `claim_sigma_slot(...)` that: checks current count with `SELECT count(*) ... FOR UPDATE`, if < 20 inserts with `position = count+1` and status `pending_verification`, else inserts as `waitlisted` and returns `{ status, position }`. Prevents race conditions when two people submit simultaneously at slot 19–20.

Edge function `submit-sigma-claim`:
- Validates with zod (all fields, address sanity, post URL against allowed domains, email format, honeypot).
- Calls `claim_sigma_slot`.
- Sends the submitter a Resend confirmation ("Claim received — position #X of 20, we'll verify your post within 24h and ship").
- Sends you a notification to `info@coachlyman.com` with the entry summary + direct link to the admin review page.

## 4. Admin review — `/admin/sigma-giveaway`

Protected by `useRequireAdmin`. Table view with:
- Position, name, chapter, post URL (opens in new tab), status, submitted date.
- Row actions: **Verify & mark shipped** / **Reject** (with reason — moves position to next waitlist entry) / **Copy address** / **Export CSV**.
- Filters: pending, verified, shipped, rejected, waitlisted.
- If a pending claim is rejected, the next waitlist entry is auto-promoted to that position (edge function `promote-sigma-waitlist`).

Sidebar link added under ERP → Growth ("Sigma Giveaway").

## 5. Deadline

You didn't specify a window. Default I'll ship with: **now → 48 hours from launch**, stored as a config row admins can edit from the review page (no code change to extend). Please confirm or override the start/end.

## Technical notes (for reference, safe to skip)

- Frontend: `src/pages/SigmaNashvilleGiveaway.tsx` + `src/pages/admin/SigmaGiveawayAdmin.tsx`; small components for hero, counter, form, sold-out, waitlist.
- Realtime counter: Supabase realtime subscription on `sigma_nashville_claims` count; falls back to 15s polling.
- Post-URL validation: regex whitelist of the 6 domains listed, plus a note in the confirmation email that you'll manually confirm the `@coachlyman` tag before shipping.
- SEO: `noindex` on the page (private promo).

## Out of scope

- Actually pulling social platform APIs to verify the tag (manual check is fine at 20 entries).
- Print-on-demand or fulfillment automation — you'll ship manually from the admin CSV.
- Payment collection — this is fully free.

## Open items before build

1. **Deadline start/end** — confirm the exact 48-hour window (or say "start now, end in 48h").
2. **US-only shipping** — confirm, or should I allow international addresses?
3. **Signed copies?** — the page will say "signed" unless you tell me otherwise.
