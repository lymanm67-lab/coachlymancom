# Promo videos and landing pages: I CAN'T to I WILL Challenge + DODD Webinar

## 1. Promo videos (2 clips, about 30 seconds each, vertical)
- Use the scripts as approved in chat. Both say "free". No name is spoken and there is no on-screen text in the footage.
- Presenter: a photorealistic, middle-aged, bald Black man with glasses, speaking to camera at a desk in a warm office.
- Steps: build the presenter look, then one start image per video. Stop for your approval of both. Then make the two clips, add captions and an end card, and check lip sync and sound.
- Each video is saved to Files and also added to its landing page.

## 2. Landing pages
- `/i-will-challenge`: the video at the top, the hook, the 3 days (Name Your I CAN'T, Build Your I WILL Plan, Keep the Momentum), who it's for, daily 12:00 and 7:00 PM sessions, a "Save my free seat" button that goes to Day 1 sign-up, and a book pre-order section ($14.99 paperback / $24.99 hardcover plus shipping and handling, out Dec 8, 2026).
- `/dodd-webinar`: the video at the top, the review-risk hook, 3 things attendees learn, who it's for (Ohio provider owners), "a new session every 15 minutes", a sign-up button, and the DODD guide offer.
- Both use the site's dark navy style, Plus Jakarta Sans and no dashes in the copy.
- Sign-up sends people to the existing WebinarOS sign-up, so reminders and reports work automatically.

## 3. Go-live
- Mark the challenge, its 3 days and the DODD webinar as Published once the videos are uploaded. Until then, the pages show "Coming soon" instead of a broken button.
- You still need to upload the actual webinar recordings in WebinarOS. These promo videos are not the full webinars.

## Technical details
- New pages: src/pages/webinar/promo/IWillChallengeLanding.tsx and DoddWebinarLanding.tsx, with routes in publicRoutes.tsx.
- SEO checklist: title, description, canonical www.coachlyman.com URL, Open Graph and Twitter tags, Event JSON-LD, and a single H1. Both pages added to the sitemap, Google indexing ping and Bing IndexNow lists.
- Videos stored as CDN asset pointers in src/assets/videos/.
- Published status is checked through the existing get_public_webinar / get_public_challenge lookups.
- E2E check: open both pages, play the video and click through to sign up on the preview.
