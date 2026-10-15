# Architecture rules

- Public recurring scheduling blocks must be limited to active hosts with a published slug using a private-schema boolean helper; keep OAuth host records private while preserving anonymous booking links.
- Promotion reads require an explicit assigned user ID or server-verified admin role; only admins maintain assignments to prevent self-granted access.
- Public flipbook pages use a published-slug image-only reader; storage reads stay owner/admin-bound and source PDFs are never served by the public reader.- Slide Studio decks share one slide schema (src/lib/slides/schema.ts) and one 1920x1080 renderer for editor, present, public, print and PPTX export; public decks are read only via security-definer get_public_deck with images signed server-side, so the table and image bucket stay owner-only.
