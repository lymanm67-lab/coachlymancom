
# Podcast Studio (internal tool)

Self-hosted Jellypod replacement. Admin-only. No Stripe, no signup, no quotas beyond the existing 100/day AI cap.

## Scope

1. Manage multiple shows (not just "From I Can't to I Will")
2. Produce episodes three ways: AI script + TTS, AI co-host dialogue, or upload finished MP3
3. Auto-host RSS per show at `/podcast/:slug/rss.xml`
4. Public listen pages per show + episode
5. Lives in BOTH places: ERP Control Center module (production work) and public product page at `/podcast` (show directory + listener experience)

## Data model

New tables (all with standard GRANT + RLS pattern):

- `podcast_shows` — slug, title, description, cover_url, author, category, language, explicit, copyright, owner_email, default_voice_id, intro_audio_url, outro_audio_url
- `podcast_episodes` — show_id, episode_number, season, title, description, status (draft/published), audio_url, duration_seconds, transcript, show_notes_md, published_at, source_type (ai_solo / ai_dialogue / upload), source_input jsonb (topic, urls, pdf refs, script)
- `podcast_voices` — name, elevenlabs_voice_id, role (host/cohost/guest), preview_url

RLS: public SELECT on shows + published episodes; admin-only writes. Reuse existing `ai-images` bucket for audio + cover storage under `podcast/` prefix.

## Edge functions

1. `podcast-generate-script` — Lovable AI (Gemini 3 Flash). Inputs: topic OR url(s) OR raw text. Outputs structured script: intro, 3-6 segments, outro, show notes, episode title. Uses existing quota + cache rule.
2. `podcast-generate-dialogue` — Same inputs, outputs `[{speaker:"host"|"cohost", text}]` array for two-voice mode.
3. `podcast-render-audio` — Takes script (single or dialogue), calls ElevenLabs per segment with proper voice IDs and request stitching (`previous_text`/`next_text`), concatenates MP3 chunks server-side (simple byte concat for `mp3_44100_128` is acceptable; intro/outro prepend/append), uploads to storage, updates episode row with `audio_url` + duration.
4. `podcast-rss` — Public, `verify_jwt=false`. `GET ?slug=<show-slug>` returns iTunes-compliant XML for that show's published episodes. Replaces the current static `public/podcast/i-cant-to-i-will/rss.xml`.

## UI

ERP module `/erp/podcast-studio` with tabs:
- Shows (create/edit, upload cover, set default voice, intro/outro)
- Episodes (list per show, create wizard: pick source type -> fill inputs -> Generate Script -> review/edit -> Render Audio -> Publish toggle)
- Voices (pick from ElevenLabs library, save presets for host/co-host)

Public:
- `/podcast` — directory of all published shows
- `/podcast/:showSlug` — show page with cover, description, subscribe row (Apple/Spotify/RSS), episode list
- `/podcast/:showSlug/:episodeSlug` — player + show notes + transcript

Migrate existing "I Can't to I Will" data: seed one `podcast_shows` row + the current episode into `podcast_episodes`. Keep existing static rss.xml file as a redirect/fallback so Apple's current subscription keeps working until you switch the feed URL to the new edge function.

## Out of scope (intentionally)

- Subscription billing / Stripe (internal tool only)
- Per-user quotas beyond existing 100/day AI cap
- Auto-submit to Spotify/Apple (you paste the new RSS URL once)
- Video podcasts
- Guest booking flow (existing `iwill_guest_applications` table stays as-is, untouched)

## Build order

1. Migration: 3 tables + GRANTs + RLS + seed existing show
2. `podcast-rss` edge function + flip IWillPodcastPage to consume it (verify Apple/Spotify still parse)
3. ERP module shell + Shows CRUD + cover upload
4. `podcast-generate-script` + script review UI
5. `podcast-render-audio` (single voice first) + Episodes CRUD + publish
6. `podcast-generate-dialogue` + multi-voice rendering
7. Upload-finished-MP3 path
8. Public `/podcast` directory + show + episode pages
9. End-to-end test: create show -> generate script -> render -> publish -> verify RSS validates and plays on public page

## Technical notes

- MP3 concatenation: for `mp3_44100_128` constant-bitrate output from ElevenLabs, naive byte concat works in Deno without ffmpeg. If gapless quality becomes an issue later, swap to ffmpeg-wasm.
- Cache: script generation hits the existing 24h SHA-256 cache; audio render does NOT cache (deterministic but expensive — confirm-before-render UI prevents accidental re-renders).
- RSS function must return `Content-Type: application/rss+xml; charset=utf-8` and include `<itunes:*>` + `<podcast:locked>` tags exactly like the current static file.
