# OUAA Level 2 Application: shared fill-in form

## What you get
- In the committee-only "OUAA Level 2 Event Support Application" section of the T-BAR page, a fill-in form with the same sections and questions as Ohio University's online form: Applicant, Event details, Partnership, OUAA priorities, Finance, Vendors, Marketing, Event point of contact, Event-in-a-Box, Summary and confirmation.
- One shared copy. Only signed-in Hub editors and above (the people who see the budget today) can open, edit and save it.
- Buttons: **Save** (shows who saved last and when), **Print** (clean paper copy), **Download PDF** (every question with its answer).
- Starter answers already filled in, all editable: Alumni Network = Akron/Canton Ebony Bobcat Network, Event = Templeton-Blackburn Alumni Reunion (T-BAR 2028), In-person, Athens, Ohio, dates left as Fall 2028, 600 to 1,000 attendees, partnership = Yes (Athens community partners), priorities = Scholarship Support/Philanthropy and Service to the Institution.
- The link to the real university form stays, so whoever submits can copy the answers over. The vendor documents upload stays on the university form.

## Technical details
- New table `ebn_tbar_level2_application`: one row, `answers jsonb`, `updated_by`, `updated_at`. GRANT to authenticated/service_role, RLS read/write only when `ebn_level_rank(auth.uid()) >= 3`.
- Field list lives in `src/lib/tbarLevel2.ts` (sections, questions, defaults, PDF text builder) with a small test for the starter answers and that every university question is present.
- New `src/components/ebn/TbarLevel2Form.tsx`; PDF via the existing jspdf; print uses the existing ebn-shell print rules.
- EBNTbar.tsx Level 2 section renders the form; AGENTS.md gets one rule.
