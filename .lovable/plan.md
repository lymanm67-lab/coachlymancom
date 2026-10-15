# Slide Studio: Gamma-style deck builder

Upgrade the existing simple Deck Generator (admin page that turns an outline into text-only slides) into a full deck builder with themes, editing, presenting, sharing, and PowerPoint download.

## What you get

1. **Decks library** (`/admin/slides`) — all your decks as cards, "New deck" button, duplicate, delete. Linked from the sidebar and ERP grid.
2. **Create with AI** — type a topic or paste notes/survey results, pick audience, number of slides (5 to 20), and a theme. AI writes the deck with varied layouts (title, bullets, big stat, two columns, quote, image + text, timeline, discussion questions). Optional AI photos per slide (photorealistic, no text). Confirms before running; counts toward the 100/day limit; cached 24h.
3. **Editor** — thumbnail strip on the left, slide in the middle, speaker notes below. Click any text to edit. Per slide: change layout, "Rewrite with AI" (shorter, punchier, more formal), regenerate image, add/delete/duplicate/drag to reorder. Autosaves.
4. **Themes** — 6 built-in looks (including EBN green/gold, FocusOS dark navy, warm terra like the Eiteljorg deck). One click restyles the whole deck.
5. **Present** — full screen, arrow keys/space/swipe, presenter view in a second window with next slide, notes, and timer.
6. **Share link** — turn on a public read-only link (`/d/<slug>`) anyone can view and click through; turn it off anytime. View count shown.
7. **Download** — PowerPoint (.pptx, editable) and PDF (print layout).

## Not included
Real-time co-editing, comments, custom fonts upload, animations between bullets.

## Technical details
- Extend `generated_decks`: add `theme`, `slides` JSON (layout + fields + notes + image url per slide), `share_slug`, `is_public`, `view_count`, `updated_at`. Old decks migrated into the new slide shape.
- Public reads only through a security-definer function returning a deck by published slug (owner/admin RLS stays on the table), matching the flipbook pattern.
- Upgrade `deck-generate` edge function: Lovable AI Gateway Responses API, `openai/gpt-6-astra`, strict JSON schema output, streaming, existing quota/cache guard. New `deck-slide-rewrite` action in the same function. Images via `openai/gpt-image-2.5-sunburst` saved to a private-owner storage bucket with public read only for published decks.
- Slides render at 1920x1080 with one scaled component used in editor, thumbnails, presenter, share page, and print. Theme = CSS token set.
- PPTX export client-side with pptxgenjs from the same slide JSON.
- Routes: `/admin/slides`, `/admin/slides/:id`, `/admin/slides/:id/present`, `/d/:slug`; current DeckGenerator route redirects to the library.
- E2E test: create a deck with AI, edit, change theme, present, publish link and open signed out, download PPTX and open it.
