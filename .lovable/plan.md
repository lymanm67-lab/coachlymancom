# Bobcat Hub: shorter menu, guided flow, richer pages

Nothing is deleted; every page address keeps working.

## 1. Shorter menu (9 items to 5)
- Home
- Meetings (dropdown): Agendas, Bylaws & Notes
- Events & Photos (dropdown): Events, Photos
- About (dropdown): Our Story, Scholarship, T-BAR
- Member login as a button on the right
- On phones, the same groups appear as sections in the slide-out menu.

## 2. "What's next" card at the bottom of every page
- Our Story → Scholarship → T-BAR → Join / Pay dues
- Events → See the photos → Come to the next meeting
- Photos → Next meeting
- Agendas → Join on Zoom → Share your mobile for text reminders
- Bylaws & Notes → Agendas

## 3. Richer thin pages
- Bylaws & Notes: header photo, document cards, short recap line per set of notes.
- Agendas: photo header plus the next-meeting countdown from the home page.
- T-BAR: already has the August 25, 2028 countdown; add a "Join the committee" button (emails ebnakroncanton@gmail.com).

## 4. One join strip on every page
- Small strip above the footer: Join OU Bobcat Network, Pay dues (Joinit), Get text reminders (goes to the home sign-up form).
- Hidden on the home page, which already has these.

## Technical details
- Menu and join strip live in `src/components/ebn/EBNShell.tsx`.
- New shared pieces: `EBNNextSteps` card and `EBNCountdown` (moved out of the home page so Agendas reuses it).
- Pages touched: EBNAgendas, EBNDocuments, EBNEvents, EBNPhotos, EBNHistory, EBNScholarship, EBNTbar.
- Test afterwards: open each page at desktop and phone width, use every menu dropdown, click every "What's next" link.
