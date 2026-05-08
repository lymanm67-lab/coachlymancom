# Outlook Calendar Integration

Add per-user Microsoft Outlook Calendar sync alongside the existing Google Calendar flow on `/admin/scheduling`. Hosts can connect either, both, or neither. Bookings push events to whichever calendars are connected.

## What changes

### 1. Database (1 migration)
Add to `scheduling_hosts`:
- `outlook_refresh_token` (text, nullable)
- `outlook_calendar_id` (text, default `'primary'`)
- `outlook_email` (text, nullable) — for display
- `outlook_connected_at` (timestamptz, nullable)

### 2. Secrets (you add manually after Entra setup)
- `MICROSOFT_CLIENT_ID`
- `MICROSOFT_CLIENT_SECRET`

I'll trigger the secret-request UI; you paste the values from Entra.

### 3. Edge functions (2 new)
- `scheduling-outlook-oauth-init` — builds Microsoft authorize URL, redirects host
- `scheduling-outlook-oauth-callback` — exchanges code for refresh token, stores on `scheduling_hosts` row, redirects back to `/admin/scheduling?outlook=connected`

Scopes: `Calendars.ReadWrite offline_access User.Read`
Redirect URI: `https://vbslhjddwpnditniodwh.supabase.co/functions/v1/scheduling-outlook-oauth-callback`

### 4. Booking flow update (1 file)
Modify `supabase/functions/scheduling-book/index.ts`:
- After confirmed booking, if `host.outlook_refresh_token` exists, call Microsoft Graph `/me/events` to create a Teams meeting event in addition to (or instead of) Google
- Store returned event ID in a new `outlook_event_id` column on `bookings`
- Cancel function gets parallel update to delete Outlook event

### 5. Availability check (1 file)
`scheduling-availability` currently only reads Google busy times. Add an Outlook `/me/calendarView` busy fetch when refresh token exists, merge intervals.

### 6. Cancel function (1 file)
`scheduling-cancel/index.ts` — also delete from Outlook if `outlook_event_id` present.

### 7. Admin UI (1 file)
`src/pages/AdminScheduling.tsx`:
- Add "Connect Outlook Calendar" button next to existing Google button
- Show connected state (email + disconnect button) if `outlook_email` present
- Tiny status badge

## Total scope
- 1 migration
- 2 new edge functions
- 3 edited edge functions (book, availability, cancel)
- 1 edited admin page
- 2 secrets

## What I need from you before building
1. Confirm the redirect URI above is added in Entra app registration
2. Add the `MICROSOFT_CLIENT_ID` and `MICROSOFT_CLIENT_SECRET` when prompted
3. Approve the migration

## Out of scope (ask separately if you want it)
- Multi-account Outlook (one Outlook per host only)
- Booking pushes to a *shared* mailbox/room
- Two-way sync (we only push; we don't pull external events as bookings)

Reply "approve" or tell me what to change.