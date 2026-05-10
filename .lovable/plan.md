
# Native Scheduler v1 — Meta + LinkedIn

Smallest viable scheduler. Pure addition, no changes to existing Meta integration or Content Studio.

## Scope
- Schedule posts to: Facebook Page, Instagram, LinkedIn (personal + company pages)
- Calendar + list view of scheduled / sent / failed posts
- Edit, reschedule, cancel, duplicate
- Image attachment via existing `ai-images` bucket
- Cron worker that fires due posts every 5 minutes
- Other platforms (X, TikTok, YT Shorts, Threads): "Coming soon" placeholder buttons; copy-to-clipboard fallback uses existing manual flow

## Out of scope (v1)
- X / TikTok / YouTube Shorts / Threads native posting
- Video uploads (image + text only)
- Multi-account per platform (one Page / one IG / one LinkedIn identity per user)
- Approval workflows, team comments
- Best-time-to-post AI

## Files (estimated 8)

### Backend
1. **Migration** — 3 tables:
   - `social_accounts` (user_id, platform, account_type, account_id, account_name, access_token encrypted, refresh_token, expires_at, scopes) — RLS owner-only
   - `scheduled_posts` (user_id, scheduled_for, status: draft|scheduled|publishing|sent|failed, content, media_url, target_accounts jsonb, results jsonb, error, created/updated_at) — RLS owner-only
   - `social_post_logs` (post_id, account_id, platform, status, response, posted_at) — RLS via parent post
2. **`supabase/functions/linkedin-oauth/index.ts`** — initiate + callback. Stores tokens in `social_accounts`. Uses existing `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` secrets (already present).
3. **`supabase/functions/social-publisher/index.ts`** — runs every 5 min via pg_cron. Picks `scheduled_for <= now() AND status='scheduled'`, locks row, posts to each target via Meta Graph (reuse existing pattern) + LinkedIn UGC API, writes results, updates status.
4. **`supabase/functions/social-publish-now/index.ts`** — manual "post now" trigger from UI (auth required, owner check).
5. **pg_cron registration** via `supabase--insert` (5-min schedule).

### Frontend
6. **`src/pages/SocialScheduler.tsx`** — calendar (month) + list tabs, "New post" dialog with platform multi-select, datetime picker, content textarea (per-platform char-count), image upload to `ai-images`, preview cards.
7. **`src/components/social/ConnectAccountsCard.tsx`** — shows connection status for FB/IG/LinkedIn, connect/disconnect buttons, "Coming soon" pills for X/TikTok/YT/Threads.
8. **Route registration** in `src/routes/adminRoutes.tsx` at `/admin/scheduler`, ERP tile + tab in `CreationHub.tsx`.

## Auth & cost controls
- `useRequireAdmin` on the page
- All edge functions verify JWT in code, owner check on every mutation
- LinkedIn token refresh on 401
- No AI calls in this feature → no `aiGuard` needed
- Tokens encrypted at rest (use Supabase column-level via service-role-only access; no client read)

## End-to-end test (mandatory before reporting done)
1. Connect LinkedIn → token stored, account name shown
2. Existing Meta connection still works
3. Create a post scheduled 6 min out for FB + LI → wait → cron fires → both show "sent" with platform URLs
4. Create a post with bad LinkedIn token → marked failed, FB still succeeds (per-account result)
5. Edit scheduled post → updates
6. Cancel scheduled post → status goes to draft, cron skips
7. "Post now" button → fires immediately
8. Non-admin hits `/admin/scheduler` → redirected to `/`
9. Mobile (393px) → calendar collapses to list

## Risks
- LinkedIn OAuth requires `w_member_social` scope; need to confirm the existing LinkedIn app has it. If not, you'll re-consent on first connect (free).
- Meta IG posting requires a Business IG account linked to a FB Page (already a constraint in your existing integration).

## After v1 ships
Phase 2 candidates (separate request): X paid API, Ayrshare for TikTok/YT/Threads, video uploads, best-time AI, team approvals.

Reply **"go"** to build, or tell me what to trim/add.
