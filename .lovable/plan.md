## I WILL Letter — Subscriber Incentive Stack

Goal: maximize signup conversion with a stacked welcome offer, deliver instant value via Lovable Emails, and hand off ongoing nurture to Beehiiv. Each subscriber gets a unique 30-day FocusDriven trial code.

---

### What changes on the signup page (`/i-will-letter`)

Replace the generic "subscribe" CTA with a value-stacked offer block above the form:

```text
Subscribe and get:
  ✓ The I CAN'T to I WILL Clarity Starter Kit (PDF, instant)
  ✓ 30 days free in the FocusDriven coaching app (unique code, emailed)
  ✓ Weekly I WILL Letter — clarity, confidence, action
[ email field ]  [ Get instant access ]
No spam. Unsubscribe anytime.
```

No category picker on signup. We'll add a one-click preference link in the welcome email + newsletter footer later once the list grows.

---

### Backend (one migration + one secret + two edge functions)

**Migration: `iwill_trial_codes` table**
- `id`, `code` (unique, format `IWILL-XXXXXXXX`), `email`, `subscriber_id` (FK → `newsletter_signups`), `issued_at`, `redeemed_at` (nullable), `expires_at` (issued + 60 days to claim, trial then runs 30 days from redemption)
- Code generator: `IWILL-` + 8 chars base32 (no 0/O/I/1)
- RLS: service_role only. Anon has zero access.
- Admin SELECT via `has_role('admin')`.

**Reuse / extend existing assets**
- `newsletter_signups` table — already exists; add `welcome_sent_at`, `trial_code_id` columns.
- `lead-magnets` storage bucket — already public; upload the Clarity Starter Kit PDF here (placeholder file; final PDF can be swapped in later).
- `send-transactional-email` — already deployed; just add a new template.
- `BEEHIIV_API_KEY` + `BEEHIIV_PUBLICATION_ID` — already set.

**New template: `iwill-welcome.tsx`** in `_shared/transactional-email-templates/`
- Subject: "Your I WILL Starter Kit + 30 days free in FocusDriven"
- Sections: brand header, warm greeting, big button → Starter Kit PDF, trial code box (monospace, prominent), big button → `https://focuseddriven.com/redeem?code=XXXX`, links to FocusDriven gift, podcast guest application, and what to expect from the newsletter.

**New edge function: `iwill-letter-welcome`**
- Trigger: called by the existing `iwill-letter-subscribe` function after a successful signup row insert
- Steps:
  1. Generate unique trial code, insert into `iwill_trial_codes`
  2. Push subscriber to Beehiiv (`/publications/:pubId/subscriptions`) with `utm_source=iwill_letter`, `referring_site=coachlyman.com`, custom field `trial_code`
  3. Invoke `send-transactional-email` with `templateName=iwill-welcome`, `idempotencyKey=iwill-welcome-${subscriber_id}`, `templateData={firstName, trialCode, pdfUrl, redeemUrl}`
  4. Update `newsletter_signups.welcome_sent_at` and `trial_code_id`

**Modify `iwill-letter-subscribe`**: after inserting the signup row, fire-and-forget invoke `iwill-letter-welcome` (don't block the form response).

---

### Admin visibility

Add a small "I WILL Letter" tab to the existing newsletter admin page showing:
- Total subscribers (last 7/30/all)
- Welcome email sent / opens (from `email_send_log` + `email_opens`)
- Trial codes issued / redeemed (manual redemption flag — FocusDriven side can POST to a future webhook to mark `redeemed_at`; out of scope for this build)
- Recent signups table with code + status

---

### Out of scope (call out, don't build)
- FocusDriven app-side code redemption endpoint — needs to be wired on focuseddriven.com later. For now codes are issued and emailed; redemption tracking stays manual.
- Category/segment picker — defer until 500+ subs.
- Beehiiv welcome automation duplication — Beehiiv will still send its own welcome if configured there; recommend turning the Beehiiv welcome OFF so subscribers only get the Lovable welcome (cleaner, single source of truth, instant trial code delivery).

---

### Files touched
- `supabase/migrations/<new>` — `iwill_trial_codes` + alter `newsletter_signups`
- `supabase/functions/_shared/transactional-email-templates/iwill-welcome.tsx` (new)
- `supabase/functions/_shared/transactional-email-templates/registry.ts` (register)
- `supabase/functions/iwill-letter-welcome/index.ts` (new)
- `supabase/functions/iwill-letter-subscribe/index.ts` (modify — invoke welcome)
- `src/pages/IWillLetter.tsx` (replace CTA + benefit list)
- `src/pages/admin/Newsletter*.tsx` (add subscribers + trial codes tab)
- Upload Clarity Starter Kit PDF to `lead-magnets` bucket (placeholder)
