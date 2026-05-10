## Quick Send Video — 3-Phase Plan

Three connected features that turn the app into a Dubb-style video sales tool: record → branded link → tracked views → CRM timeline → Gmail one-click insert.

---

### Phase 1: Quick Send Recorder + Branded Landing Page

**Database (1 migration)**
- `quick_send_videos`: `id`, `slug` (unique short, 8 char), `owner_id`, `title`, `video_url` (storage), `gif_preview_url`, `thumbnail_url`, `duration_sec`, `cta_label`, `cta_url`, `recipient_hint` (free text/email shown only on dashboard), `created_at`, `view_count`, `unique_view_count`, `is_archived`.
- Storage bucket `quick-send` (public). Policies: owner CRUD; public SELECT on bucket; anon SELECT on `quick_send_videos` row by `slug` only (for landing page).
- Reuse existing brand/funnel CSS tokens (dark navy, accent gradient, text shadow).

**Recorder UI** — `src/pages/QuickSendStudio.tsx` at `/admin/quick-send`
- Mode toggle: Webcam / Screen / Screen+Cam (PiP via canvas compositing).
- Uses `MediaRecorder` (existing pattern from `useTeleprompterCamera`/`RecordSection`).
- Live preview, max 5 min, MIME `video/webm;codecs=vp9,opus`.
- Stop → upload to `quick-send/{owner_id}/{slug}.webm`.
- Auto-generate animated GIF preview (first 3 sec, 10fps) client-side via canvas frame capture → encode with `gif.js` (small dep) → upload as `{slug}.gif`. Thumbnail is first frame as JPEG.
- Form: title, CTA label (default "Book a Clarity Call™"), CTA URL (default `/book`), optional recipient name/email.
- On save → toast with copyable share link `https://www.coachlyman.com/v/{slug}` and a "Copy GIF for email" button (downloads .gif so user can drag into Gmail).

**Landing page** — `src/pages/QuickSendView.tsx` at `/v/:slug`
- Public route (no auth). Server fetches by slug.
- Funnel-style layout: dark hero, big autoplay-muted video, title, CTA button (uses existing `funnel-card` / `bg-accent` tokens). "Powered by CoachLyman" footer.
- Fires `qsv-track` edge function on mount + on CTA click (Phase 2).
- SEO: noindex on these (`<meta name="robots" content="noindex">`).

**Inbox** — `QuickSendInbox.tsx` (tab inside Quick Send Studio)
- Grid of thumbnails: title, recipient, view count, unique views, last viewed, CTA clicks. Copy link button. Archive.

**Files (Phase 1, ~6)**
1. `supabase/migrations/<ts>_quick_send.sql`
2. `src/pages/QuickSendStudio.tsx` (record + inbox tabs)
3. `src/pages/QuickSendView.tsx` (public landing)
4. `src/components/quick-send/Recorder.tsx`
5. `src/components/quick-send/gifEncoder.ts` (gif.js wrapper)
6. Route additions in `adminRoutes.tsx` + `App.tsx` for `/v/:slug`

---

### Phase 2: Per-Recipient View Tracking + CRM Timeline

**Database**
- `quick_send_views`: `id`, `video_id` (FK), `slug`, `viewer_token` (cookie/localStorage UUID), `email_hint` (from `?r=email-hash` URL param), `ip_hash`, `user_agent`, `country`, `watch_seconds`, `watched_pct`, `cta_clicked` (bool), `viewed_at`. Index on `(video_id, viewed_at)`, `(email_hint, viewed_at)`.
- RLS: anon INSERT via edge function only; owner SELECT for their video's rows.
- Trigger: on insert update `quick_send_videos.view_count` + `unique_view_count` (distinct viewer_token).

**Edge function** `qsv-track` (verify_jwt = false, public)
- Accepts `{slug, viewer_token, email_hint?, watch_seconds, cta_clicked}`.
- Hashes IP, looks up video, inserts view, returns ok.

**Per-recipient links**
- When user enters recipient email in recorder, generated link becomes `/v/{slug}?r={base64url(email)}`. Landing page sends decoded email to tracker as `email_hint`.
- "Send to multiple" mode: paste comma-separated emails → generates one link per recipient (same video, different `?r=` param).

**CRM timeline surfacing**
- Find existing contact detail page. (Discover during build — likely under `src/pages/` or a CRM module; if no detail page exists, surface views on `broadcast_contacts` row by joining `quick_send_views.email_hint = broadcast_contacts.email`.)
- Add "Quick Send Activity" section: list of {video title, viewed_at, watched %, CTA clicked}. Click row → opens video.

**Files (Phase 2, ~4)**
1. Migration
2. `supabase/functions/qsv-track/index.ts`
3. `src/components/crm/QuickSendActivity.tsx` (drop-in for contact detail/row drawer)
4. Update `QuickSendView.tsx` to fire tracker on mount, every 10s heartbeat, and CTA click

---

### Phase 3: Gmail "Insert Video" — Extension Update

**Approach** — extend the existing `extension/` scaffold (currently teleprompter popup) into a content script that injects a button into Gmail compose.

**Manifest changes**
- Add permissions: `activeTab`, `storage`.
- Add `host_permissions`: `https://mail.google.com/*`, `https://www.coachlyman.com/*`.
- Add `content_scripts` matching `mail.google.com/*` → injects `gmail-inject.js` + small CSS.
- Bump version to 2.0.0; rename to `CoachLyman Quick Send + Teleprompter`.

**Content script `gmail-inject.js`**
- MutationObserver watches for compose toolbars (Gmail's `.aDh` / `.btC`).
- Injects a "Insert Video" button with the brand icon.
- Click opens an in-frame picker (small iframe pointing to `https://www.coachlyman.com/admin/quick-send/picker`). Picker lists last 20 Quick Send videos, returns `{slug, gif_url, page_url, title}` via `postMessage`.
- Reads recipient from compose `[name="to"]` chip → builds `?r=<base64email>` link.
- Inserts into the compose body: animated GIF (`<img src="{gif_url}">`) wrapped in an `<a href="{page_url}?r=...">` so it's a clickable email-friendly preview.

**Auth**
- First click → opens `/admin/quick-send/picker` in a tab to sign in if needed; sets a long-lived cookie. Picker iframe relies on that cookie.

**Picker page** — `src/pages/QuickSendPicker.tsx` at `/admin/quick-send/picker`
- Minimal grid, click to `postMessage({type:'qsv-pick', payload:{...}}, '*')` and close.
- Behind `useRequireAdmin`.

**Packaging**
- Rebuild zip into `public/coachlyman-quick-send.zip`. Existing teleprompter zip stays.
- Add download CTA + install instructions block to QuickSendStudio.

**Files (Phase 3, ~5)**
1. `extension/manifest.json` (updated)
2. `extension/gmail-inject.js`
3. `extension/gmail-inject.css`
4. `src/pages/QuickSendPicker.tsx`
5. Build/zip script (one shell command, no source file needed)

---

### Out of scope (v1)
- A/B testing video versions; per-link expiration; team sharing of videos; Outlook/LinkedIn injection; transcript generation; AI thumbnail picker; webhook to external CRM.

### End-to-end test matrix (mandatory before reporting done)
- **Phase 1:** Record webcam → upload → GIF + thumbnail generated → `/v/{slug}` renders video + CTA → CTA click navigates → inbox shows entry.
- **Phase 1 edge:** Bad slug → 404 page; recording >5min auto-stops; non-admin can't open `/admin/quick-send`; `/v/{slug}` works while logged out.
- **Phase 2:** Open link in incognito → row in `quick_send_views` with `viewer_token`, `email_hint` populated from `?r=`; CTA click marked; `view_count` increments; unique count doesn't double when same incognito reloads; CRM contact with matching email shows the activity.
- **Phase 3:** Load unpacked extension → open Gmail compose → "Insert Video" button visible → picker opens → choose video → GIF + link appear in body with recipient email auto-encoded into URL → recipient opens email → view tracked with their email.

### Build order
Build Phase 1 in one focused pass and stop for QA before continuing. Phase 2 next, Phase 3 last (extension changes are risky and best validated in isolation).

**Total est. files: ~15.** Reply **"build phase 1"** to start, or **"build all"** to do all three back-to-back.