# Slide Studio: Gamma-style deck builder (per your uploaded spec)

Upgrade the existing Deck Generator into a full deck builder. The uploaded spec is the source of truth; this plan summarizes it and the build order.

## What you get

1. **Library** (`/admin/slides`): deck cards with cover, theme, slide count, updated date, sharing status. New, open, duplicate (private copy, no link or views carried over), delete with confirm. Search by title, sort by updated. Linked in sidebar and ERP grid; old Deck Generator page redirects here.
2. **Create with AI**: paste topic, notes, or survey results; choose audience, goal, 5 to 20 slides, theme, tone, optional AI photos (off by default). Confirmation summary with quota impact, progress bar, cancel. Eight layouts (title, bullets, big stat, two columns, quote, image + text, timeline, discussion questions). Never invents numbers, quotes, or findings; missing facts are flagged.
3. **Editor** (`/admin/slides/:id`): reorderable thumbnails, slide in center, notes below. Inline editing, add/delete/duplicate/reorder, layout change with warning if content would be lost, undo/redo, image alt text. AI rewrite (shorter, punchier, more formal) shown as a preview before replacing; regenerate image. Autosave with Saving / Saved / Save failed and a recovery choice if another tab edited the deck.
4. **Six themes**: EBN green/gold, FocusOS navy/gold, warm terra/cream, clean corporate, modern editorial, minimal light. Overflow warnings per layout, never silent clipping.
5. **Present** (`/admin/slides/:id/present`): fullscreen, arrows/space/swipe, Esc to exit; presenter window with current + next slide, private notes, timer, synced navigation, popup-blocked handling.
6. **Public link** (`/d/:slug`): enable, disable, copy; preview of what becomes public; no notes or source text exposed; one view counted per viewer session; disabled links show an unavailable page.
7. **Download**: editable PowerPoint (real text and shapes, notes included) and PDF (one slide per page, no notes).

## Build order
1. Data and migration of existing decks
2. Library and shared slide renderer
3. Editor and themes
4. AI generation, rewrite, images
5. Presenting and public sharing
6. Exports, then full end-to-end check of all 12 acceptance criteria and a report of what works and any limits

## Technical details
- `generated_decks` gains `theme`, `slides` (jsonb), `schema_version`, `share_slug`, `is_public`, `view_count`, `revision`, `updated_at`. Repeatable migration converts old `deck_json` to the new shape with stable slide IDs. Shared zod discriminated-union schema used by generation, editor, renderer, and export.
- Owner/admin RLS unchanged. Public reads via a security-definer `get_public_deck(slug)` (fixed search_path, granted to anon) returning only approved fields; `record_deck_view(slug, session_id)` deduplicates per session via a small views table.
- Images: private `deck-images` bucket, owner-folder RLS; slides store object paths. Public images served through a function that checks the deck is published and returns short-lived signed URLs.
- Conflict detection: saves send `revision`; server update succeeds only if it matches, else the editor offers keep mine / load theirs.
- `deck-generate` gets `generate`, `rewrite`, `image` actions; verify `openai/gpt-6-astra` and `openai/gpt-image-2.5-sunburst` in the live model list first and report if unavailable. Responses API with strict JSON schema, streaming, existing 100/day quota and 24h cache. Cache key includes user ID and all settings. Each text action = 1 request, each image = 1 request, cache hits and failed or cancelled requests do not count.
- Single 1920x1080 scaled renderer for editor, thumbnails, presenter, public viewer, and print-to-PDF route. PPTX built client-side with pptxgenjs from the same slide data and theme tokens.
- Routes: `/admin/slides`, `/admin/slides/:id`, `/admin/slides/:id/present`, `/d/:slug`.
