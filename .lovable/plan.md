# From I Can't to I Will — Podcast Platform Plan

## Riverside recommendation
Riverside has no public API. Best fit for your workflow:

**Hybrid manual studio link.** Guest fills a public application form → you approve in admin → you paste the Riverside studio URL for that episode → system auto-emails the guest a branded confirmation with the studio link, tech checklist, and calendar invite. After recording, you upload the final MP3/MP4 + transcript in admin and publish.

This keeps Riverside as the recording tool without fighting a missing API, and centralizes everything else in your existing stack.

## Scope (matches your selections)
1. Public podcast page at `/podcast/i-cant-to-i-will` (separate from the existing Sacred Greeks `/podcast`)
2. Guest application + booking flow at `/podcast/i-cant-to-i-will/be-a-guest`
3. Admin episode manager (under existing Admin Dashboard → new "I Will Podcast" tab)
4. AI show notes + transcript generation (Lovable AI Gateway, with quota/cache per existing AI cost controls)
5. On-site audio/video player + per-episode external embeds (Spotify/Apple/YouTube) + auto-generated RSS feed

## Architecture

```text
Public                          Admin                       Backend
──────                          ─────                       ───────
/podcast/i-cant-to-i-will  ──>  PodcastAdmin (new tab) ──>  edge: podcast-generate-notes
  cover + episodes list           - guests inbox            edge: podcast-rss (public, returns XML)
  episode page + player           - episode CRUD            edge: podcast-notify-guest (Resend)
                                  - upload audio/video      tables: iwill_episodes,
/be-a-guest (form)         ──>     - paste Riverside URL            iwill_guest_applications
  application                     - generate notes/transcript
                                  - publish toggle
```

## Data model (new tables in `public`)

- `iwill_episodes` — slug, episode_number, title, description, guest_name, guest_bio, guest_headshot_url, recorded_at, published_at, status (draft/scheduled/published), audio_url, video_url, duration_seconds, show_notes_md, transcript, spotify_embed_url, apple_embed_url, youtube_embed_url, cover_image_url, seo_meta
- `iwill_guest_applications` — name, email, company, topic_pitch, bio, social_links jsonb, preferred_dates jsonb, status (pending/approved/scheduled/recorded/declined), riverside_studio_url, scheduled_at, internal_notes, linked_episode_id

Both follow your standard GRANT pattern: anon INSERT on applications (public form), admin-only on everything else, public SELECT on `iwill_episodes` where `status='published'`.

## Edge functions

- `podcast-notify-guest` — Resend templated email: approval + Riverside link + checklist
- `podcast-generate-notes` — takes transcript or audio URL, returns show notes, chapter timestamps, episode title suggestions, social posts. Uses Lovable AI Gateway, enforces 100/user/day quota + 24h cache (per your AI cost controls rule)
- `podcast-rss` — public, no JWT, returns iTunes-compliant XML feed of published episodes for Apple/Spotify submission

## UI components

- `IWillPodcastPage.tsx` — hero with the uploaded cover art, latest episode player, episode grid, subscribe row (Apple/Spotify/YouTube/RSS), "Be a guest" CTA
- `IWillEpisodePage.tsx` — full player, show notes, transcript accordion, guest card, share buttons, related episodes
- `BeAGuestForm.tsx` — branded application form, success state
- `IWillPodcastAdmin.tsx` — new tab in existing Admin Dashboard with two sub-tabs: Applications inbox, Episodes manager (create/edit/upload/publish, one-click "Generate notes")

## Assets & branding
- Upload your cover art (`/mnt/user-uploads/podcast_cover.png`) to a new public storage bucket `podcast-assets` and use it as default cover
- Brand colors: dark navy + gold (matches both your existing theme and the cover art)
- No em-dashes in any copy (per your writing rules)

## Storage
- New public bucket `podcast-assets` for cover art, guest headshots, audio/video uploads
- RLS: public read, authenticated admin write

## Out of scope (call out so we don't sprawl)
- No auto-sync to Spotify/Apple beyond providing the RSS URL — you submit the feed once per platform
- No Riverside API integration (none exists publicly)
- No payment/sponsorship flow yet
- No comments/likes on episodes yet

## Build order (so we can verify each layer)
1. Migration: tables + bucket + RLS + GRANTs
2. Upload cover art, build public podcast page + episode page (with seed episode for testing)
3. Be-a-Guest form + applications inbox in admin
4. Episode admin CRUD + Resend notify edge function
5. AI show notes edge function + admin button
6. RSS feed edge function + subscribe row links
7. End-to-end test: submit application → approve+notify → create episode → upload audio → generate notes → publish → verify on public page + RSS