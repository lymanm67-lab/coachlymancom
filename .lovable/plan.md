# Launch dates and sign-up social posts

## 1. I WILL 3 Day Challenge starts Thursday, December 3, 2026
- Day 1 "Name Your I CAN'T": Thursday, Dec 3
- Day 2 "Build Your I WILL Plan": Friday, Dec 4
- Day 3 "Keep the Momentum": Saturday, Dec 5 (book pre-order offer, book out Dec 8)
- Two sessions each day, 12:00 PM and 7:00 PM Eastern, replay open 48 hours.
- The landing page and challenge page say: "Starts Thursday, December 3. Walk into 2027 with your I WILL plan already working."

## 2. DODD webinar on Thursday, January 7, 2027 at 11:00 AM Eastern
- One live-style session instead of "every 15 minutes", replay open 48 hours.
- The landing page says: "Thursday, January 7, 2027 at 11:00 AM Eastern. Start the year review ready."

## 3. Opening sign-ups
- Sign-ups open once each webinar is published in WebinarOS. Until then, visitors keep joining the waitlist.
- Recording deadlines so the rooms can play: I WILL Days 1 to 3 by Dec 1, DODD by Jan 5.

## 4. Social posts for sign-ups (saved as drafts for your approval, nothing posts by itself)
Every post comes in A and B versions (different opening hook only), follows your branded post layout, links to the landing page with tracking tags, and uses the matching 30 second promo video.

I WILL challenge (growth and leadership audience), Facebook, LinkedIn, Instagram, Mastodon and X:
- Nov 20: Announcement, seats now open
- Nov 26: "One week out", what each day covers
- Dec 2: "Tomorrow", last call
- Dec 3: "Today", join at 12 PM or 7 PM

DODD webinar (DODD provider audience), Facebook, LinkedIn and Mastodon:
- Dec 8: Announcement
- Dec 17: "What reviewers look for" teaser
- Dec 31: "Start 2027 review ready", one week out
- Jan 6: "Tomorrow at 11 AM"
- Jan 7: "Today at 11 AM"

EBN audiences are left out of both.

## Technical details
- Change the four webinar rows to "Specific dates" in New York time: Day 1 = 2026-12-03 12:00 and 19:00, Day 2 = 2026-12-04, Day 3 = 2026-12-05, DODD = 2027-01-07 11:00. The existing schedule helper and reminders use these as-is.
- Update the schedule lines in IWillChallengeLanding.tsx and DoddWebinarLanding.tsx, plus Event start dates in their search engine data.
- Insert the posts into social_posts as drafts with scheduled_for set, grouped by campaign with A/B variants recorded in metadata, so they show up in the existing approval flow.
