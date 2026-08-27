# Switch tonight's recording to Zoom and email Mandy Horne

Mandy Horne is already in the guest list as scheduled for tonight, Thu Aug 27 2026 at 7:00 PM Eastern. Her session has no meeting link saved yet, and the guest emails currently assume Riverside.

## What will happen

1. Save the Zoom link as tonight's meeting location for Mandy's session:
   `https://us06web.zoom.us/j/86532473963?pwd=pzoh2WUXFytHbTCeS3a3IbWNQ9wpIJ.1`
2. Make the guest email templates platform-aware so a Zoom session says "Zoom meeting link" and shows Zoom prep steps (join from Chrome/Edge or the Zoom app, wired headphones, join 5 minutes early) instead of Riverside instructions.
3. Add an interview questions section to that email. Mandy has no saved questions yet, so the app will generate a set from her application pitch and bio, save them to her guest record for your review, and list them in the email.
4. Close the email by asking her to reply with anything she would like you to ask, plus any topic she would rather avoid.
5. Send the "You're on the show, recording details inside" email to mandy@wellspringoflifecoaches.com with tonight's time (7:00 PM Eastern), the Zoom link, and the questions.
6. You get a visible CC at lymanm67@gmail.com on this send (today it is a hidden BCC only), so the copy lands in your inbox as a real CC.
7. Confirm the send succeeded and report the delivery result.

## Technical notes

- Update `iwill_guest_applications` row for Mandy: set `riverside_studio_url` to the Zoom URL and add a meeting platform value so templates can branch (`zoom` vs `riverside`).
- `supabase/functions/podcast-notify-guest/index.ts`: detect Zoom links (or an explicit platform field) and swap the label plus tech checklist; move `lymanm67@gmail.com` from BCC to CC while keeping `info@focuseddriven.com` on BCC.
- Generate questions from `topic_pitch`/`bio` and persist to `suggested_questions` on her application row, then render them in the scheduled email template.
- Redeploy `podcast-notify-guest`, then invoke it with `kind: "scheduled"` for Mandy's application id.
- The existing reminder cron and calendar sync will pick up the same Zoom link automatically since they read the same field.
