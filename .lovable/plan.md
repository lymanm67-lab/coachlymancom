## Goal
Send the right branded email to a podcast guest at each stage of their application — automatically when possible, manually from `/admin/podcast` when not.

## The 5 letters

| Kind | Trigger | Subject |
|---|---|---|
| **received** | Auto-sent when guest submits the application form | "We got your application — From I Can't to I Will Podcast" |
| **approved** | Admin sets status → Approved | "You're in. Let's pick a recording date." |
| **declined** | Admin sets status → Declined | "Update on your podcast application" |
| **scheduled** | Admin clicks "Email Studio Link" (already wired) — now includes the studio URL, calendar details, prep checklist | "You're on the show — recording details inside" |
| **reminder** | Auto-sent 24h before `scheduled_at` (pg_cron) + manual "Send reminder" button | "Reminder: your podcast recording is tomorrow" |

All five share the same branded shell (dark navy header, amber accent, Coach Lyman footer) to match the existing scheduled-notification email.

## Changes

### 1. Edge function `podcast-notify-guest` (extended)
- Add a `kind` parameter: `'received' | 'approved' | 'declined' | 'scheduled' | 'reminder'`.
- Move the 5 HTML templates into one render function with shared header/footer.
- `received` and `reminder` can be called by the public form / pg_cron (skip admin JWT check for those two specific kinds, using a shared HMAC or service-role-only entry path).
- Keep existing `scheduled` behavior so the current "Email Studio Link" button still works.
- Insert a row into a new `iwill_application_emails` log table on every send (for audit + dedupe).

### 2. New table `iwill_application_emails`
Fields: `application_id`, `kind`, `recipient_email`, `sent_at`, `resend_message_id`, `error`. Admin-only SELECT; service_role INSERT.

### 3. Admin UI (`src/pages/IWillPodcastAdmin.tsx`)
- New action menu per application row with buttons: **Send Received**, **Send Approval**, **Send Decline**, **Send Studio Link** (existing), **Send Reminder**.
- Sending "Approval" / "Decline" also updates the application `status` accordingly.
- Show last-sent timestamp per kind under each row (from the log table).
- Decline action opens a small dialog to capture an optional reason inserted into the template.

### 4. Auto-send "received"
Wire the public guest application submit path (where rows insert into `iwill_guest_applications`) to invoke `podcast-notify-guest` with `kind: 'received'` immediately after insert.

### 5. 24h reminder cron
Add a pg_cron job that runs every 15 minutes, finds applications with `status='scheduled'`, `scheduled_at` between now+23h and now+25h, and no prior `reminder` row in `iwill_application_emails`, then invokes the edge function with `kind: 'reminder'`.

## Out of scope
- No newsletter/marketing emails.
- No bulk sends — each email targets one specific applicant tied to one event.
- No template editor UI (templates live in code).

## Technical notes
- Continues to use Resend via the existing connector gateway (no new secrets).
- Sender stays `Coach Lyman <hello@coachlyman.com>`.
- `idempotencyKey` = `${application_id}-${kind}` to prevent duplicate sends on retry.
- Reminder cron uses `net.http_post` with the project anon key + service-side `kind=reminder` allowlist (no admin JWT required for that path).
