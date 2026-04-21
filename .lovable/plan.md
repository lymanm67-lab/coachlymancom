

# Live Polling System (Slido-style)

Build a real-time audience engagement platform with QR-code joining, anonymous voting, and live-updating presenter visualizations.

## Scope

- **Poll types (all 6):** Multiple choice, word cloud, star rating, open text, quiz (right/wrong answer), ranking
- **Theme:** Dark navy ERP theme across presenter + audience views
- **Location:** New top-level "Engagement" section in admin nav (`/admin/engagement`)
- **Delivery:** Standalone `/present/:sessionId` route + embeddable `<LivePollResults>` block for slides

## Database (3 new tables, all RLS-enabled + Realtime)

**`live_poll_sessions`** — owner_id, title, join_code (6-char), status (draft/live/closed), active_poll_id, created_at
**`live_polls`** — session_id, question, type (mc/wordcloud/rating/text/quiz/ranking), options (jsonb), correct_answer (jsonb, for quiz), order_index, is_active
**`live_poll_votes`** — poll_id, participant_id (anon UUID), answer (jsonb), created_at + unique constraint on `(poll_id, participant_id)`

RLS: owners manage their sessions; anon can SELECT live sessions + INSERT votes via edge function only.

## Edge Function

**`live-poll-vote`** — validates join_code → poll_id → answer shape, dedupes by participant_id, inserts vote, returns updated tally. Rate-limited (5 votes/min/IP).

## Frontend

```text
/admin/engagement              → Sessions list (Engagement Hub)
/admin/engagement/:id/edit     → Build polls, set order, copy join link/QR
/admin/engagement/:id/control  → Presenter control panel (next/prev/close poll)
/present/:sessionId            → Fullscreen live results (dark navy)
/poll/:joinCode                → Mobile audience view (no auth, anon UUID)
```

**Components:**
- `LivePollResults` (embeddable block for slide editor) — subscribes via Supabase Realtime
- Visualizations: bar chart (MC/quiz), word cloud (text), star avg (rating), scrolling text feed (open text), ranking leaderboard
- QR code generation via `qrcode.react`

## Navigation

Add "Engagement" to MarketingLayout sidebar (or new ERP module) with Radio icon, color `text-pink-400`.

## Technical Notes

- Anonymous participant tracking: localStorage UUID (no auth required for voters)
- Realtime: enable publication on all 3 tables, subscribe with filter `session_id=eq.X`
- Slide embed: `<LivePollResults pollId="..." compact />` for in-deck display
- Branding: reuse `bg-dark-section`, Plus Jakarta Sans, brand pillar accent (amber for active state)

## Out of Scope (v2)

- Cross-session analytics dashboard
- Export results to CSV/PDF
- Moderated open-text answers
- Team collaboration on session editing

