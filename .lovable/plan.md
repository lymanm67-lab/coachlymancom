## Decisions locked in (from your answers)

- **Intake questions:** different set per meeting type (Discovery / Strategy / Quick Connect), plus a default set for any future type.
- **When shown:** on the booking page, between the contact form and the final Confirm. Booking cannot complete until required questions are answered.
- **Post-meeting survey:** auto-emailed **1 hour** after the meeting end time. Star rating (required) plus open-text questions.
- **Where you read answers (my recommendation):** add a new **"Responses"** tab inside the existing Admin Scheduling page. Reasons: keeps everything in one place, you already go there to manage bookings, and the tab can pivot between "Intake" and "Surveys" without a new top-level route. Adopting this in the plan below.

## Goal

Capture richer pre-meeting context tied to the meeting type, then automatically collect a short post-meeting survey 1 hour after the call ends. You read both inside Admin Scheduling.

## User experience

### Pre-meeting intake (on `/book/:slug`)
1. Client picks a time, fills name/email/phone (existing).
2. New step **"A few quick questions"** appears before final Confirm.
3. 5–7 short questions tailored to the meeting type. Mix of: short text, long text, single-choice (radio), 1–5 scale.
4. Required questions are marked with `*`. Confirm button disabled until required ones are filled.
5. Answers save with the booking, then the existing confirmation screen shows.

### Post-meeting survey (`/survey/:token`)
1. 1 hour after `bookings.end_at`, an automated branded email goes to the guest.
2. Single-use token link opens the survey: 1 star rating + 4 open-text questions.
3. After submit, thank-you screen with a soft CTA back to `/book` for follow-ups.
4. Token expires 30 days after meeting.

### Admin (Responses tab in Admin Scheduling)
- New tab next to the existing scheduling tabs.
- Two sub-views: **Intake** and **Surveys**.
- Each row: guest name, meeting type, date, status badges (Intake submitted / Survey completed / Awaiting survey), star rating for surveys.
- Click row to expand and see full answers inline.
- Filter by meeting type and date range. Export visible rows as CSV.

## Default question sets

**Discovery Call (30 min)** — 6 questions
1. What is the #1 outcome you want from this call? *(required, long text)*
2. What's the biggest challenge you're facing right now? *(long text)*
3. How long has this been a problem? *(radio: Less than 3 months / 3–12 months / Over 1 year)*
4. What have you already tried? *(long text)*
5. What would success in 90 days look like? *(long text)*
6. What's your role and business stage? *(short text)*

**Strategy Session (60 min, paid)** — 7 questions
1. What specific topic do you want this session focused on? *(required, long text)*
2. Where are you stuck or stalled? *(long text)*
3. What is the desired outcome of this 60 minutes? *(required, long text)*
4. Relevant numbers / context (revenue, team size, timeline). *(long text)*
5. What decisions will follow this session? *(long text)*
6. What would make this session a 10/10? *(scale 1–5 + optional note)*
7. Any documents or links to review beforehand? *(short text)*

**Quick Connect (15 min)** — 5 questions
1. What do you want to cover? *(required, short text)*
2. Is this a new question or a follow-up? *(radio: New / Follow-up)*
3. Any context I need before the call? *(long text)*
4. Decision needed by? *(short text)*
5. Anything else? *(long text)*

**Default fallback (any new meeting type)** — 5 generic questions covering goal, challenge, success criteria, context, anything else.

## Post-meeting survey (all meeting types, 5 questions)

1. Overall, how would you rate the meeting? *(1–5 stars, required)*
2. What was most valuable about our time together? *(long text)*
3. What could have been better? *(long text)*
4. What's the one thing you're going to act on first? *(long text)*
5. Anything else you want to share? *(long text)*

## Technical details

### Database (1 migration)
- `meeting_intake_templates` — `event_type_id` (nullable), `is_default boolean`, `questions jsonb` (`[{key,label,type,required,options?}]`), `active`. Seeded with the 4 sets above (Discovery / Strategy / Quick Connect tied to existing event_types, plus 1 default row).
- `meeting_intake_responses` — `booking_id` unique, `event_type_id`, `answers jsonb`, `submitted_at`.
- `meeting_surveys` — `booking_id` unique, `survey_token` (random 32-char, indexed), `sent_at`, `completed_at`, `expires_at`, `rating int`, `answers jsonb`.
- RLS: anon SELECT for active templates; admin SELECT for responses/surveys via `has_role(auth.uid(),'admin')`. Inserts go through SECURITY DEFINER RPCs `submit_intake(_booking_id, _answers)` and `submit_survey(_token, _answers)` to keep policies simple and tokens validated server-side.

### Frontend
- `src/pages/PublicBooking.tsx` — insert `step: "intake"` between `form` and confirm; render dynamic question component from template JSON; submit via RPC after `scheduling-book` returns `booking_id`.
- `src/pages/PublicBookingIndex.tsx` — small badge "Quick questionnaire after booking" on each card.
- New `src/pages/PublicSurvey.tsx` at `/survey/:token` — fetch by token, render stars + open text, submit via RPC.
- New `src/components/scheduling/QuestionRenderer.tsx` — handles short text, long text, radio, 1–5 scale, stars.
- New `src/components/admin/ResponsesTab.tsx` — table + expand-row + CSV export, mounted inside `AdminScheduling.tsx`.

### Backend
- Reuse Lovable Emails (built-in) for the survey email. New React Email template `post-meeting-survey.tsx` registered in the transactional templates registry. Template uses Plus Jakarta Sans, no em-dashes, brand colors.
- New edge function `scheduling-send-survey` — finds bookings where `end_at < now() - 1h`, no existing `meeting_surveys` row, creates token row, invokes `send-transactional-email` with `templateName: "post-meeting-survey"`, `idempotencyKey: "survey-{booking_id}"`.
- pg_cron schedule: every 15 minutes call `scheduling-send-survey`. Inserted via the data-tools (not migration) per Lovable rules.
- Email infra: project already has secrets for Lovable email + transactional templates assumed. If `email_domain--check_email_domain_status` shows no domain configured, the build step will surface the email setup dialog before deploying the survey function.

### Routing
- Add `/survey/:token` to `src/routes/publicRoutes.tsx`.
- No new admin route — Responses lives as a tab inside `/admin/scheduling`.

## Out of scope (not in this plan)
- Conditional / branching question logic.
- Per-host template overrides (multi-coach setup).
- SMS survey delivery.
- AI summarization of intake answers (good follow-up).
- Editable template UI (questions are seeded; we'll edit in code or via a future admin editor).

## Files touched (estimate)
- 1 migration (3 tables + 2 RPCs + seed data)
- 1 cron insert (data tool, not migration)
- 1 new edge function (`scheduling-send-survey`)
- 1 new email template + registry update
- Edit: `PublicBooking.tsx`, `PublicBookingIndex.tsx`, `AdminScheduling.tsx`, `publicRoutes.tsx`
- New: `PublicSurvey.tsx`, `ResponsesTab.tsx`, `QuestionRenderer.tsx`

Approve to implement, or tell me what to change (different question wording, different timing, skip the CSV export, etc.).
