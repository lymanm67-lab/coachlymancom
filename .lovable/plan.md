
# Quick Send: Finish-the-Job Roadmap

Eight remaining items grouped into four shippable phases. Each phase is independently testable and reversible.

---

## Phase 4 — Deliverability Polish (the "make it actually send well" phase)
Goal: videos look great in every inbox and feed.

1. **Animated GIF preview** (3–4s loop, ~480px)
   - On upload, edge function `qsv-postprocess` uses ffmpeg WASM (or a Replicate/Shotstack call — we already have both keys) to extract a 3-second GIF from the first 5s.
   - Store at `quick-send/gifs/{slug}.gif`; add `gif_url` column to `quick_send_videos`.
   - Gmail picker + Insert Video card swap static JPEG → GIF when present.

2. **MP4 transcode / normalization**
   - Same `qsv-postprocess` function: re-encode WebM → H.264 MP4 (faststart) so iOS Mail / Outlook can play inline.
   - Add `mp4_url` column; `<video>` tag prefers `mp4_url`, falls back to original.
   - Mark `processing_status` (`pending|ready|failed`) so the UI shows a spinner until done.

**Deliverable:** Videos recorded today are emailable to Apple Mail users without "can't play" errors and show motion previews in Gmail/LinkedIn.

---

## Phase 5 — CRM Timeline + Seen Notifications
Goal: views show up where you actually do sales work, and you get pinged on hot ones.

3. **CRM contact timeline integration**
   - Find the existing CRM contact detail page (likely `Clients.tsx` or a contact drawer — I'll confirm during build).
   - Mount `<QuickSendActivity email={contact.email} />` as a "Video Activity" tab/section.
   - Add a count badge ("3 video views") on the contact row.

4. **"Seen" notifications**
   - Database trigger on `quick_send_views`: when `watched_pct ≥ 50` OR `cta_clicked = true`, enqueue a notification.
   - New edge function `qsv-notify` sends Resend email to the video owner ("📹 Jane watched 73% of 'Q4 Pitch' just now").
   - Owner setting: notification threshold (off / any view / ≥50% / CTA only) stored on `profiles`.

**Deliverable:** Open a contact in CRM → see every video they've watched. Get an email the moment a hot lead engages.

---

## Phase 6 — Sharing Reach
Goal: Quick Send isn't email-only.

5. **LinkedIn share**
   - "Share to LinkedIn" button on `/admin/quick-send` video row → opens LinkedIn share intent with `/v/:slug` URL pre-populated.
   - Add OG image meta on `/v/:slug` (uses `thumbnail_url` or new GIF) so the unfurl looks pro.

6. **X (Twitter) share**
   - Same pattern: `https://twitter.com/intent/tweet?url=...&text=...`
   - Twitter Card meta tags on `/v/:slug` (player card if MP4 available, summary_large_image otherwise).

**Deliverable:** One-click share to LinkedIn/X with proper unfurls and tracking links.

---

## Phase 7 — Pro Controls
Goal: enterprise-grade safety + smarter sending.

7. **Per-link expiration + optional password**
   - Add `expires_at`, `password_hash` columns to `quick_send_videos`.
   - `/v/:slug` checks expiration → shows "This video has expired" page.
   - If password set → show password prompt before video loads (validated server-side via `qsv-track` or new `qsv-unlock` function).
   - UI in QuickSendStudio: "Set expiration" date picker + "Require password" toggle per video.

8. **A/B thumbnails + AI subject line + captions**
   - **A/B thumbnails:** record stores 3 frames at upload (10%, 50%, 90%); user picks best, or rotate randomly and track CTR per thumbnail variant.
   - **AI subject line:** button in picker → calls `engagement-ai` (existing unified handler) with video title + recipient context → returns 3 subject suggestions.
   - **Captions:** `qsv-postprocess` calls Whisper (via OpenAI key, already set) → stores VTT at `quick-send/captions/{slug}.vtt` → `<track>` tag on player.

**Deliverable:** Senders can lock down videos, optimize thumbnails, write subject lines in one click, and ship accessible (captioned) video.

---

## Technical notes (for the build agent)

- **Storage:** all new artifacts go to existing `quick-send` bucket (already public). New paths: `gifs/`, `mp4/`, `captions/`, `frames/`.
- **Schema deltas:** `gif_url`, `mp4_url`, `processing_status`, `expires_at`, `password_hash`, `thumbnail_variants jsonb` on `quick_send_videos`. New `quick_send_notifications` queue table or reuse Resend directly.
- **Edge functions:** `qsv-postprocess` (transcode + GIF + captions, kicked off after upload), `qsv-notify` (triggered by view), optionally `qsv-unlock` (password check).
- **AI cost discipline:** Whisper + subject-line gen go through quota / cache pattern per project Core rule.
- **Reuses:** existing `engagement-ai`, Resend infra, OpenAI key, Shotstack/Replicate keys, `quick-send` bucket, `useRequireAdmin`.

---

## Phasing rationale

- Phase 4 unlocks real-world usability (motion preview + iOS playback) — highest ROI first.
- Phase 5 makes the data actionable inside daily sales workflow.
- Phase 6 expands distribution beyond email.
- Phase 7 layers pro features that justify upsell pricing.

Reply **"phase 4"** to kick off, or pick a different phase to start with.
