# Close the 22-Point Gap

Four workstreams, sequenced by ROI per credit. Each is independently shippable — you can stop after any phase.

---

## Phase 1: Unified Client Portal (`/portal`)
**Closes:** "fragmented client experience" — the single biggest gap vs Practice/Paperbell.

### What the coachee sees
One URL, one identity, one navigation. Tabs:
- **Home** — next session, latest message, current course progress
- **Sessions** — upcoming + past `bookings`, join link, reschedule/cancel
- **Documents** — their `proposals`, `agreements`, `promissory_notes`, `invoices` (read-only)
- **Learning** — their `learn_tracks` + `audio_library` subscriptions
- **Notes** — coach-shared session notes (new feature)
- **Account** — profile, payment methods, notifications

### Files
- `src/pages/portal/PortalLayout.tsx` — slim top bar, no ERP/admin nav, no Back-to-ERP button
- `src/pages/portal/PortalHome.tsx`
- `src/pages/portal/PortalSessions.tsx`
- `src/pages/portal/PortalDocuments.tsx`
- `src/pages/portal/PortalLearning.tsx`
- `src/pages/portal/PortalNotes.tsx`
- `src/pages/portal/PortalAccount.tsx`
- `src/routes/portalRoutes.tsx` (lazy-loaded, mounted at `/portal/*`)
- `src/hooks/usePortalData.ts` — pulls data scoped to `auth.uid()` across existing tables
- `src/components/AppLayout.tsx` — add `/portal` to fullscreen-style routes (no ERP chrome)

### Schema (1 migration)
- New table `session_notes` (coach-authored notes shared with one client)
  - `coach_id`, `client_user_id`, `booking_id?`, `body`, `visibility` ('shared'|'private')
- RLS: coach reads/writes their own; client reads only `visibility='shared'` rows where `client_user_id = auth.uid()`
- Index on `(client_user_id, created_at desc)`

### Out of scope
No real-time chat (separate effort). No file uploads inside portal (existing `quick-send` bucket handles that). Stripe billing redirects to existing flow.

---

## Phase 2: Coach Onboarding Wizard (`/onboarding/coach`)
**Closes:** "10-minute time to value" gap vs Paperbell.

### Flow (resumable, skip-anytime)
1. **Profile** — display name, headshot, one-line bio
2. **First offer** — pick a template from existing `productized-blueprints` OR write title/price
3. **Calendar** — connect Google/Outlook OR pick a default 30-min event type
4. **Payments** — Stripe Connect link (already wired) OR skip
5. **Share** — generate public coach link, copy/share buttons, "you're live" celebration

### Files
- `src/pages/onboarding/CoachOnboarding.tsx` — stepper container
- `src/components/onboarding/StepProfile.tsx`
- `src/components/onboarding/StepOffer.tsx`
- `src/components/onboarding/StepCalendar.tsx`
- `src/components/onboarding/StepPayments.tsx`
- `src/components/onboarding/StepShare.tsx`
- `src/hooks/useOnboardingState.ts` — reads/writes `profiles.onboarding_state` jsonb
- Trigger: new signup → redirect to `/onboarding/coach` if `onboarding_state.completed_at` is null

### Schema (1 migration)
- `ALTER TABLE profiles ADD COLUMN onboarding_state jsonb DEFAULT '{}'`
- `ALTER TABLE profiles ADD COLUMN experience_level text DEFAULT 'new'` (used by Phase 3 too)

---

## Phase 3: ERP Simplification for New Users
**Closes:** "decision fatigue / 50 things instead of 5" gap.

### Behavior
- If `profiles.experience_level = 'new'` (default): ERP shows **6 starter modules** (Sessions, Documents, Invoices, Funnels, Content Studio, Clarity Suite). One reveal button: "Show all 100+ apps."
- If `experience_level = 'pro'`: current full grid.
- Auto-promote to `pro` after 5 logins OR explicit toggle in Account.

### Files
- `src/pages/ERPControlCenter.tsx` — gate module grid on `experience_level`
- `src/components/erp/StarterGrid.tsx` — curated 6-tile grid
- `src/components/erp/RevealAllToggle.tsx`
- `src/hooks/useExperienceLevel.ts`

No new tables (uses column added in Phase 2 migration).

---

## Phase 4: Native Mobile Wrapper (Capacitor)
**Closes:** "no app store presence" gap.

### Approach
Wrap the existing site (already a PWA) with Capacitor. No app code rewrite. Ship to TestFlight + Play Internal first.

### Files
- `capacitor.config.ts` — appId `app.lovable.5df1ead5ecbf4aa88148a4fe5c89c565`, appName `coachlymancom`, server.url pointing at production domain
- `package.json` — add `@capacitor/core`, `@capacitor/cli`, `@capacitor/ios`, `@capacitor/android`, `@capacitor/push-notifications`, `@capacitor/app`
- `src/lib/native.ts` — feature-detect Capacitor, hook push notifications into existing Resend/Twilio pipeline
- README section: `npx cap add ios && npx cap sync && npx cap run ios`

### What the user does on their side
1. Export to GitHub, clone locally
2. `npm install`
3. `npx cap add ios` and/or `android`
4. Open Xcode/Android Studio, set signing, submit to stores

No schema changes. No backend changes.

---

## Sequencing & checkpoints

```text
Phase 1 (Portal)  ──► E2E test ──► you approve ──►
Phase 2 (Wizard)  ──► E2E test ──► you approve ──►
Phase 3 (ERP gate) ──► E2E test ──► you approve ──►
Phase 4 (Capacitor) ──► local build instructions ──► done
```

Each phase is one build-mode message from you ("ship phase 1"). I will not bundle phases. After each, I run the build-test cycle: full user flow, edge cases, empty states, then report.

---

## Technical notes

- **No auth rewrite.** Portal uses existing `useRequireAdmin`-style guard inverted (`useRequireAuth` — any signed-in user). New users land in portal by default; admins still land in ERP.
- **No data duplication.** Portal reads from `bookings`, `proposals`, `invoices`, `learn_tracks`, `audio_library_subscriptions` — same tables ERP uses, scoped by `auth.uid()`.
- **RLS already covers most of it.** Only new policy work is `session_notes`.
- **AI cost controls untouched.** No new AI edge functions in this plan.
- **Memory updates after Phase 1:** add `mem://features/client-portal` and `mem://architecture/experience-levels` so future sessions don't undo the split.

---

## Estimated footprint

| Phase | New files | Edited files | Migrations | Edge functions |
|---|---|---|---|---|
| 1 Portal | 9 | 2 | 1 | 0 |
| 2 Wizard | 6 | 2 | 1 | 0 |
| 3 ERP gate | 3 | 1 | 0 | 0 |
| 4 Capacitor | 3 | 2 | 0 | 0 |
| **Total** | **21** | **7** | **2** | **0** |

Approve and I'll start with Phase 1.