# Akron-Canton Bobcat Hub: Agendas, Events, Photos and T-BAR

## Goal
Turn akroncantonbobcats.com into the EBN home base, where members find meeting agendas, event pages, photo galleries and the Templeton-Blackburn Alumni Reunion (T-BAR). You add and update everything yourself from one admin screen, with no code changes needed.

## What members will see (on akroncantonbobcats.com)
- **Home**: the current hub (next meeting, Join on Zoom, dues, Bobcat Network, member form), plus a menu: Agendas, Events, Photos, T-BAR.
- **Agendas**: list of meeting agendas, newest first. Each one opens a page with the date, the Zoom link, the agenda items and times, and notes. Every agenda automatically shows the Bobcat Network sign-up and Joinit dues links.
- **Events**: upcoming and past events. Each event page has a title, date and time, location or online link, a description, a cover photo, an "Add to calendar" button, and an optional link to a photo album.
- **Photos**: albums shown as cover tiles. Opening one shows a photo grid with a full-screen viewer and captions.
- **T-BAR**: a dedicated page for August 2028 with a countdown, progress updates, committee info (Dec 1 meeting), a committee volunteer form, and related photo albums.
- No Coach Lyman menus, logo or chat bubble anywhere.
- **Affiliate identity on every page**: the header reads "Akron Canton EBN Affiliate". A footer on every page links to Joinit dues, the national EBN website, the OU Bobcat Network group, and the chapter's social media pages (Facebook, Instagram, LinkedIn and others as provided).
- **Needed from you**: the national EBN website address and your social media page links. Any link you don't send is left off until you provide it.

## What you will manage (admin, signed in)
A single "Bobcat Hub Content" admin page with tabs:
- **Agendas**: create, edit, publish or unpublish, add agenda items with times.
- **Events**: create and edit events, upload a cover photo, link an album.
- **Photos**: create albums, upload many photos at once, add captions, pick a cover.
- **T-BAR updates**: post progress updates that show on the T-BAR page.
The existing November 11 agenda gets copied in as the first agenda.

## Build order
1. Database tables and photo storage (with admin-only editing, public read for published items).
2. Admin content page with the four tabs.
3. Public pages: menu, Agendas, Events, Photos, T-BAR.
4. End-to-end test: create an agenda, an event and an album as admin, then confirm they appear on the public hub.

## Technical details
- New tables: `ebn_agendas` (title, meeting_date, zoom_url, items jsonb, notes, published), `ebn_events` (title, starts_at, ends_at, location, online_url, description, cover_path, album_id, published), `ebn_albums` (title, event_date, cover_path, published), `ebn_photos` (album_id, path, caption, sort), `ebn_tbar_updates` (title, body, posted_at, published). Grants plus RLS: anon/authenticated SELECT where published = true; admin-only writes through `has_role`.
- Public storage bucket `ebn-media` for photos and covers; admin-only upload and delete policies.
- Routes under `/ebn/*` (agendas/:id, events/:id, photos/:id, tbar), also served at the root of the hub host via `ebnHost.ts`; added to `fullscreenRoutes.ts`. Admin route `/admin/ebn/content`, linked in the ERP sidebar next to EBN Member Contacts.
- Membership and dues links are hard-wired into the agenda page template so they can't be left off.
- About 8 to 10 files plus one migration; images are resized in the browser before upload to keep pages fast.
