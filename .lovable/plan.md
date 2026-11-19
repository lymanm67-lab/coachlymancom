# WebinarOS(TM) plan

An all-in-one webinar system inside your site that replaces FullHouse-style tools: automated "live-feeling" webinars, reminders, chat, timed offers, AI answers and show-up reports. Built in 4 phases so each one works before the next starts.

## Phase 1: Register and watch (the core)
- Webinar setup page for you: title, video upload (stored on your site), schedule type (fixed times, every day, or "starts in 15 minutes" just-in-time), presenter, offer.
- Public registration page with a countdown and next-session picker.
- Watch room that behaves live: everyone sees the same moment, no fast-forward, late arrivals join mid-stream, "LIVE" badge and viewer count.
- Replay page that expires after 48 hours (adjustable).

## Phase 2: Reminders and follow-ups
- Automatic emails: confirmation, 24 hours, 1 hour, "we're live", missed-it replay, replay ending soon.
- Optional text reminders using your existing text sending.
- Each campaign follows your A/B rule (two subject and opening line versions).

## Phase 3: Interaction
- Shared live chat (real messages plus optional scripted chat you write).
- Timed moments on the video timeline: offer pop-up with countdown, polls, downloadable handouts.
- "Ask" tab with AI answers from your webinar notes, limited by your daily AI cost rules; pricing stays hidden until the offer appears.

## Phase 4: Results and CRM
- Tags each contact by how far they watched (registered, attended, stayed to offer, clicked, bought).
- Reports: show-up rate, average watch time, drop-off chart, offer clicks, sales.
- Multi-day challenge hubs (Day 1, Day 2, Day 3 pages) last.

## What gets reused
Existing webinar registration list, text reminder tool, live poll tool, AI assistant, email sending and Stripe checkout.

## Technical details
- New tables: webinars, webinar_sessions, webinar_registrants, webinar_events (timed triggers), webinar_chat, webinar_watch_log; owner-only editing, registrants read only their own session via signed links.
- Video in a private storage bucket, served by signed links.
- Sync: room computes position from session start time; drift correction every few seconds.
- Reminders via scheduled function; AI via engagement-ai with quota and 24h cache.
- Paid checkout prices come from the server, per existing rules.

## Open choices (defaults used unless you say otherwise)
- Name: WebinarOS(TM).
- Lives under coachlyman.com, not the Bobcat Hub.
- Start with Phase 1 only, then review.
