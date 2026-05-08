# Calendly-Style Scheduling Feature

A multi-host booking system where each team member (admin/coach) defines their own availability and event types. Visitors pick a slot at `/book/:slug`, optionally pay via Stripe, and the meeting lands on the host's Google Calendar.

## What gets built

### 1. Host management
- Any user with the `admin` or `coach` role becomes a "host".
- Host profile page: display name, headshot, bio, time zone, default meeting buffer.
- Each host connects their own Google Calendar via per-user OAuth (separate from the developer-level Google connector).

### 2. Event types (the "Calendly link")
Admin UI to create event types per host:
- Title, slug (URL), description, duration (15/30/45/60/90 min)
- Location (Google Meet link auto-generated, Zoom link, phone, in-person address, or custom)
- Optional Stripe price (free or paid). If paid, Checkout runs before confirmation.
- Buffer before/after, min notice, max days in advance, daily cap
- Active/paused toggle

### 3. Availability
Per-host weekly schedule (Mon–Sun, multiple windows per day) plus date overrides (vacations, one-off open hours). Stored in our DB and intersected with Google Calendar busy times at query time.

### 4. Public booking flow at `/book/:slug`
- Step 1: Calendar grid showing available days in the visitor's detected time zone (with manual override).
- Step 2: Time slot picker for the chosen day (computed live: availability windows minus Google busy minus existing bookings minus buffers).
- Step 3: Visitor form (name, email, phone, optional notes/custom questions).
- Step 4a (free): Confirm → booking created, confirmation email sent, host's Google Calendar event created with Meet link, both parties get .ics.
- Step 4b (paid): Redirect to Stripe Checkout → on success webhook confirms the booking and creates the calendar event; on cancel, slot is released.

### 5. Booking management
- Visitor confirmation page with reschedule/cancel links (token-based, no login).
- Host dashboard at `/admin/scheduling`: upcoming bookings, past bookings, cancel/reschedule, stats.
- Automatic email reminders 24h and 1h before (existing Resend infrastructure + pg_cron).

### 6. Notifications
- Resend transactional emails: booking confirmed (host + guest), rescheduled, canceled, reminder.
- Optional SMS reminders via existing Twilio function if guest provides phone.

## Technical details

### Database (new tables)
- `scheduling_hosts` — user_id, slug, display_name, bio, avatar_url, timezone, google_refresh_token (encrypted), google_calendar_id, active
- `event_types` — host_id, slug (unique per host), title, description, duration_minutes, location_type, location_value, stripe_price_id, price_cents, buffer_before, buffer_after, min_notice_minutes, max_days_advance, daily_cap, active, custom_questions (jsonb)
- `availability_rules` — host_id, day_of_week (0–6), start_time, end_time
- `availability_overrides` — host_id, date, start_time, end_time, is_blocked
- `bookings` — event_type_id, host_id, guest_name, guest_email, guest_phone, start_at, end_at, timezone, status (pending_payment/confirmed/canceled/completed), google_event_id, meet_url, stripe_session_id, cancel_token, reschedule_token, custom_answers (jsonb), notes
- All tables get RLS: hosts see their own data, public can SELECT event types of active hosts and INSERT bookings.

### URL routing
- Public: `/book/:slug` (slug resolves to event_type globally; if collision, fall back to `/book/:hostSlug/:eventSlug`)
- Host: `/admin/scheduling`, `/admin/scheduling/event-types/:id`, `/admin/scheduling/availability`, `/admin/scheduling/bookings`
- Guest action: `/booking/:token/manage` (cancel/reschedule)

### Edge functions
- `scheduling-google-oauth-init` and `scheduling-google-oauth-callback` — per-user Google OAuth (uses existing `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, requests `calendar.events` scope, stores refresh token per host).
- `scheduling-availability` — public, returns open slots for an event type + date range. Computes window ∩ (not busy on Google) ∩ (no existing booking) ∩ (respects buffer/min-notice).
- `scheduling-book` — public, validates slot is still free, either creates booking + Google event + sends emails, or creates Stripe Checkout session and a `pending_payment` booking holding the slot for 15 min.
- `scheduling-stripe-webhook` — on `checkout.session.completed`, flips booking to confirmed and creates the calendar event.
- `scheduling-cancel` and `scheduling-reschedule` — token-protected guest actions.
- `scheduling-reminders` — pg_cron every 15 min, sends T-24h and T-1h reminders.

### Google Calendar (per-user OAuth, NOT the workspace connector)
The existing `google_calendar` connector authenticates the developer's account only. For each host to use their own calendar, we run a standard OAuth flow:
1. Host clicks "Connect Google Calendar" on their scheduling settings page.
2. Redirect to Google with scope `https://www.googleapis.com/auth/calendar.events` + `conferenceData`.
3. Callback stores refresh token in `scheduling_hosts.google_refresh_token`.
4. Server exchanges refresh token for access token on each calendar read/write.
The redirect URI must be added to the existing Google Cloud OAuth client.

### Stripe (optional per event type)
Reuses existing Stripe integration. Event types with `stripe_price_id` set route through Checkout (`mode: payment`). Slot is held as `pending_payment` for 15 minutes; webhook confirms or cron releases.

### Time zones
All times stored as UTC. Each host has a base timezone; visitors pick their own at booking time. Slot grid renders in visitor's zone, calendar invite uses both.

## Out of scope (can add later)
- Round-robin / collective team scheduling
- Group events / webinars with multiple attendees per slot
- Outlook / Apple Calendar sync
- Embeddable widget for external sites
- Workflow automations (Zapier-style triggers)

## Build order
1. DB schema + RLS
2. Host onboarding + Google OAuth flow
3. Event type CRUD + availability editor
4. Public `/book/:slug` page with availability function
5. Free-booking confirmation + Google event + Resend email
6. Stripe checkout path + webhook
7. Cancel/reschedule + reminders cron
8. Admin bookings dashboard
