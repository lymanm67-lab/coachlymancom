# SharonAnn Hamilton — Freedom Friday Two-Email Sequence

Reuses existing `broadcast_contacts`, `broadcast_campaigns`, `broadcast-send`, `broadcast-scheduler` infrastructure. No new tables.

**Flow after you approve this plan:**
1. I import the CSV and build both draft campaigns
2. I show you the rendered draft copy of both emails in chat
3. You reply "approve" (or with edits)
4. I send Email 1 to the full list and schedule Email 2 for Fri 7/10 8am ET

## 1. Import the FocusOS CSV (10,436 contacts)

CSV has `email, first_name, last_name, source_tag`. `broadcast_contacts` has a single `name` column and no `first_name` field — needed for `{{first_name}}` merge tag.

- Extend `broadcast-import` to recognize `first_name`/`last_name`, store concatenated value in `name`, store `first_name` in `metadata_json.first_name`.
- Admin page `/admin/campaigns/sharonann/import` auto-loads the uploaded CSV, calls `broadcast-import` with `tags:["focusos-import"]`. Emails in `email_unsubscribes` or with `is_unsubscribed=true` are filtered at send time.

## 2. Create TWO campaign records (status = `draft`)

**Email 1**
- `subject`: "A quieter question for your next chapter"
- Your original letter, `{{first_name}}` fallback "there"

**Email 2**
- `subject`: "Your next chapter should not feel like a loss"
- Exact copy you provided, `{{first_name}}` fallback "there", CTA link `https://www.hamiltonguides.com`
- Will be scheduled for `2026-07-10T12:00:00Z` (Fri 8am ET) after your approval

Both use `segment_filter: { tags_any: ["focusos-import","coach-lyman-audience"] }`.

## 3. Draft review step (NEW — before anything sends)

After the drafts are saved, I post in chat:
- Rendered HTML preview of Email 1 (with sample first_name "Sharon")
- Rendered HTML preview of Email 2
- Final From line: `Dr. Lyman Montgomery <lyman@[verified-domain]>` (reply-to `lymanm67@gmail.com`)
- Recipient count (deduped, minus suppressions), broken down by segment
- Link to `/admin/campaigns/sharonann/preview` if you want the full-page view

Nothing sends until you reply "approve" (or with edits).

## 4. Preview page — `/admin/campaigns/sharonann/preview`

Admin-only. Tabbed view for both emails with:
- Rendered HTML preview
- **Send preview to me + SharonAnn** → one copy each to `lymanm67@gmail.com` and `sharonann@hamiltonguides.com` (per email)
- **Send Email 1 now** → confirm dialog, fires `broadcast-send`
- **Schedule Email 2 for Fri 7/10 8am ET** → sets `status=scheduled`, `scheduled_at=2026-07-10T12:00:00Z`

`broadcast-scheduler` cron picks up Email 2 automatically — no manual action Friday.

## 5. Send worker changes (`broadcast-send`)

- Accept `test_recipients?: string[]` — sends exactly one message per address, skips segment/suppression, no `total_sent` update. Lyman + SharonAnn each get ONE preview, not one per subscriber.
- Full-list mode: resolve via `segment_filter.tags_any`, LEFT JOIN out `email_unsubscribes` + `is_unsubscribed=true`, dedupe by `lower(email)`.
- Throttle 8/sec, retry once on Resend 429.
- Merge tag: `{{first_name}}` from `broadcast_contacts.metadata_json.first_name`, fallback "there".
- Resend tags: `campaign=sharonann-intro|sharonann-freedom-friday`, `segment=coachlyman|focusos-import`.
- `List-Unsubscribe` + `List-Unsubscribe-Post` headers.

## 6. Deliverability guardrail on Email 1

~10k FocusOS addresses have never received mail from the Coach Lyman domain. When you approve Email 1, I'll offer:
- **Send all today** (default)
- **Coach Lyman segment today, focusos-import tomorrow** — warms reputation before Friday's Email 2

## Files touched

- `supabase/functions/broadcast-import/index.ts` — first/last name recognition
- `supabase/functions/broadcast-send/index.ts` — `test_recipients`, first_name merge tag, Resend tags, List-Unsubscribe
- `src/pages/admin/SharonAnnImport.tsx` — new
- `src/pages/admin/SharonAnnPreview.tsx` — new
- `src/routes/*` — register admin routes

## Out of scope

- No new send infrastructure, no schema changes
- No changes to unsubscribe/suppression logic
- No FocusOS-side sending
