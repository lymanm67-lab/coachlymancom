# Podcast opening timing and voiceover

## Goal
Use this exact opening sequence for PodcastOS master renders and previews:

```text
Female voice: “Today on the podcast.”
2 seconds of silence
Approved highlight cuts
Intro song
2 seconds of silence
Podcast starts
```

## Changes
1. Add the female voiceover as a reusable show-flow asset, using the existing Sarah voice and the exact phrase “Today on the podcast.”
2. Add a dedicated two-second pause after the voiceover and a dedicated two-second pause after the intro song. Do not rely on transition or fade settings to create either pause.
3. Update both audio-only and video master rendering so the sequence and timing are identical.
4. Update the in-app opening preview to include the voiceover and both pauses, so “Run check and preview” matches the final render.
5. Keep existing approved highlight cuts, intro trimming, fades, loudness normalization, and episode editing intact.
6. Re-render and verify the opening timeline, including the no-highlights and no-intro fallback cases.

## Technical details
- Extend the show-flow render payload with the voiceover asset and explicit pause durations.
- Update the browser audio assembler and external FFmpeg worker in parallel.
- Include the voiceover path in signed render assets.
- Update all distributed render-worker copies together so deployed workers do not use stale timing logic.
- Validate the final timing from rendered media, not only saved settings.
