## SharonAnn Hamilton — Two-Email Sequence (final copy locked)

Infrastructure is already built (import done — 10,436 contacts tagged `focusos-import`; `broadcast-send` supports `{{first_name}}`, throttling, List-Unsubscribe, tags; preview page live at `/admin/campaigns/sharonann/preview`). This plan applies your final copy and ships.

### 1. Update both draft campaigns with your exact copy

**Email 1 — Send today**
- Subject: `You built something. Now what is next?`
- Body: your Draft 1 text, verbatim
- `[First Name]` → `{{first_name}}` (fallback: `there`)
- `[LINK]` → `https://www.hamiltonguides.com`
- From: `Dr. Lyman Montgomery <lyman@[verified-domain]>`
- Reply-to: `lymanm67@gmail.com`
- Resend tag: `campaign=sharonann-intro`

**Email 2 — Schedule Fri Jul 10, 2026 08:00 ET (12:00 UTC)**
- Subject: `Your next chapter should not feel like a loss`
- Body: your Draft 2 text, verbatim
- Same merge tag, link, from, reply-to
- Resend tag: `campaign=sharonann-freedom-friday`

Copy rendered per house rules: em/en dashes stripped (already absent in your drafts), Plus Jakarta Sans, plain-text + minimal HTML wrapper with unsubscribe footer.

### 2. Show you rendered drafts BEFORE anything sends

After saving the drafts, I'll post in chat:
- Rendered HTML preview of both emails (sample first_name = "Sharon")
- Final From line (confirmed against your verified domain)
- Recipient count by segment (Coach Lyman existing list + focusos-import)
- Link to `/admin/campaigns/sharonann/preview` for side-by-side review

### 3. Send flow (after you confirm the drafts look right)

You reply with one of:
- **"send all now"** — Email 1 fires to full combined list (~10,454); Email 2 scheduled for Fri 8am ET
- **"warm-up"** — Email 1 today to Coach Lyman existing list only (~18); focusos-import batch tomorrow; Email 2 still Fri 8am ET (recommended for deliverability since focusos-import addresses have never received mail from this domain)
- **"edits: …"** — I revise and re-render

### Technical section

- Update `broadcast_campaigns` rows for `sharonann-intro` and `sharonann-freedom-friday`: `subject`, `body_html`, `body_text`, `from_name`, `from_email`, `reply_to`, `merge_defaults`, `send_tags`, `segment_filter: { tags_any: ["focusos-import","coach-lyman-audience"] }`, status stays `draft` until you confirm.
- Email 2 `scheduled_at` set to `2026-07-10T12:00:00Z` when you approve.
- No schema changes, no new edge functions, no changes to suppression/unsubscribe logic.
- `broadcast-send` invoked with `test_recipients: ["lymanm67@gmail.com"]` for preview; production run uses `segment_filter` + throttle 8/sec + 429 retry (already in place).

### Out of scope
- No FocusOS-side sending
- No new infrastructure
- No changes to auth/transactional email pipeline
