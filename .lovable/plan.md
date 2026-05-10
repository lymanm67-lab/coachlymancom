# Build Plan: Viral Templates + AI Reel Coach

Two features, one page (`/admin/viral-lab`) with two tabs.

---

## Tab 1: Viral Hook & Template Library

Curated, fillable templates per platform. Browse, fill in placeholders, copy or send straight to the Social Scheduler.

**Data**
- New table `viral_templates`: platform (instagram/tiktok/linkedin/x/facebook/youtube_short), category (hook/caption/cta/script), title, body (with `{placeholder}` slots), tags[], pillar (faith/compliance/coaching/general), uses_count, is_featured, created_by (admin).
- RLS: admin write, authenticated read.
- Seed ~40 templates across platforms covering hooks ("POV:", "3 things I wish I knew", "If you...then..."), CTAs, story arcs, listicle patterns. Pillar-tagged.

**UI**
- Filter chips: platform, category, pillar, search.
- Card grid with swipe-style "next/prev" on mobile, click to expand.
- Expanded view: shows body with form inputs auto-extracted from `{placeholder}` tokens. Live preview. Copy button + "Schedule This" (prefills new SocialScheduler post).
- "Save to favorites" (localStorage v1, no DB).

## Tab 2: Viral AI Coach

Drop a draft reel/video or paste a script + thumbnail. Gemini multimodal returns a structured critique.

**Edge function** `viral-coach`
- JWT-required. Quota: 20/user/day (cheaper than 100 since multimodal).
- Cache: SHA-256(content+platform+goal) for 24h.
- Confirm-before-run: client-side modal showing "1 credit will be used" before invoking.
- Inputs: `platform`, `goal` (views/saves/comments/conversions), one of `{video_url, thumbnail_url, script_text}`.
- Calls `google/gemini-3-flash-preview` (multimodal) via Lovable AI Gateway with structured tool-calling for: `hook_score(0-10)`, `retention_risk_seconds`, `caption_critique`, `cta_strength`, `top_3_fixes[]`, `rewritten_hook`, `predicted_performance` (low/med/high), `suggested_template_id` (matches a viral_templates row when relevant).
- For video: pass URL to Gemini fileData; if file too large, fallback to thumbnail+script analysis only.

**UI**
- Form: platform, goal, upload OR paste video URL, thumbnail, script.
- Results card with scores, fix list, rewritten hook (one-click "use as new template" → opens scheduler).
- History: last 10 critiques saved to `viral_coach_runs` table (user-scoped RLS).

---

## Files (~7)
1. Migration: `viral_templates`, `viral_coach_runs` tables + RLS + seed.
2. `supabase/functions/viral-coach/index.ts` (quota, cache, Gemini multimodal, structured output).
3. `src/pages/ViralLab.tsx` (tabs container, route guard).
4. `src/components/viral/TemplateLibrary.tsx`.
5. `src/components/viral/TemplateCard.tsx` (with placeholder filler).
6. `src/components/viral/ViralCoach.tsx` (form + results + history).
7. Route in `src/routes/adminRoutes.tsx` + tile in `AllAppsGrid.tsx` Marketing category + tab in MarketingModule.

## Out of scope (v1)
- Auto-rendering finished reels (video editor).
- A/B testing critiqued vs original performance.
- Per-template performance analytics (views generated).
- Trending audio detection (TikTok/IG don't expose).
- Template versioning / forking.

## Risks
- Gemini multimodal video: 20MB limit per request via gateway; large reels need URL hosting (use existing Supabase storage bucket `social-media`).
- Quota at 20/day may feel tight; can raise after seeing usage.

## End-to-end test
1. Admin opens `/admin/viral-lab` → sees both tabs.
2. Library: filter by Instagram + Hook → fill placeholders → copy → schedule from Scheduler with prefilled body.
3. Coach: paste script + thumbnail → confirm modal → critique returned with scores → "use rewritten hook" lands in Scheduler.
4. Repeat same input → cache hit (faster, same scores).
5. 21st run same day → quota error toast.
6. Non-admin → redirected.
7. Mobile viewport → tabs stack, cards swipe.

Reply **"go"** to build, or trim/add.