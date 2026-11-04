# Social clips: dynamic captions and top hook banner

## What you get
- **Punchy captions:** 2 to 4 words on screen at a time, big bold letters, the word being spoken lights up in gold, set in the lower middle of the frame.
- **Caption style picker** in the Social clips tab: Bold Pop (gold highlight), Clean White, and Classic (today's look).
- **Top hook banner:** the clip's AI hook line shows in a bold bar across the top for the whole clip. You can edit the wording, or switch it off, before rendering.
- Works for vertical, square and wide clips. No dashes in banner text.

## Steps
1. Social clips tab: add the style picker, a "Show hook banner" switch, and an editable hook box per clip.
2. Split each caption line into short word chunks with their own timing (estimated from the spoken line when exact word times are missing).
3. Export server: draw the chunked captions with the highlight color and draw the hook banner at the top.
4. Test: render one clip from the Plinny Phoenix episode, then check the frames show the chunks, highlight and banner.

## After building
Run the usual update command in the Hetzner Console once so the export server picks up the new look. Old clips keep their old look until re-rendered.

## Technical details
- `src/components/podcastos/ClipsStudioPanel.tsx`: new options `caption_style`, `hook_banner` (text or null); `captionsFor` emits word chunks with per-word times.
- `render-worker/render.mjs` + `public/worker/render.mjs`: `buildAss` gains styles per preset, karaoke `\k` tags for word highlight, and a `Hook` style (top alignment, boxed) dialogue spanning the clip. Bump worker version.
- Small test for the chunker (max 4 words, times stay inside the line).
