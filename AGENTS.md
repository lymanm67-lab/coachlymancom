# Architecture rules

- Meeting recordings use the shared RecordingPlayer for list and detail views; Zoom recording URLs embed the Zoom player without copying credentials, so owner-controlled sharing remains authoritative.

- Public recurring scheduling blocks must be limited to active hosts with a published slug using a private-schema boolean helper; keep OAuth host records private while preserving anonymous booking links.
- Promotion reads require an explicit assigned user ID or server-verified admin role; only admins maintain assignments to prevent self-granted access.
- Public flipbook pages use a published-slug image-only reader; storage reads stay owner/admin-bound and source PDFs are never served by the public reader.
- Slide Studio decks share one slide schema (src/lib/slides/schema.ts) and one 1920x1080 renderer for editor, present, public, print and PPTX export; public decks are read only via security-definer get_public_deck with images signed server-side, so the table and image bucket stay owner-only.
- Site search reads public.search_index (admin-only RLS), filled by the admin search-index function; it extracts PDF text one file per run to stay within function memory, so new files appear after running "Update document search".
- Full-screen (no menus/widgets) pages are listed only in src/lib/fullscreenRoutes.ts; App.tsx and AppLayout.tsx both read it so layouts never disagree.
- All <Navigate> redirects for old addresses live only in src/routes/redirectRoutes.tsx so they're easy to find.
- Speaking gig search preferences use account-scoped browser storage so repeat searches retain inputs without adding database load.
- Brand-specific addresses serve their own home page: src/lib/ebnHost.ts lists hub hosts, publicRoutes.tsx renders the hub or the marketing home by host, and fullscreenRoutes.ts keeps that home chrome-free; no domain may be set as primary, because a primary makes every other address (including the hub) redirect to it.
- Bobcat Hub content (agendas, events, albums, T-BAR updates) lives in ebn_* tables edited at /admin/ebn/content; media sits in an admin-only private bucket; visitors get signed URLs from the ebn-media-urls function, which signs only files attached to published items, so unpublished uploads never leak.
- Bobcat Hub member access: levels live in ebn_member_roles (ranked by ebn_level_rank, admins = webmaster); members only insert pending ebn_submissions; confirmed self-sign-ups become contributors via the ebn-hub self_join action, and invites, approvals and private file links run through ebn-hub with the service role so approvers never need admin rights.
- The Bobcat Hub home sends only first-time, signed-out human visitors to /ebn/join, decided by src/lib/ebnFrontDoor.ts (browser flag), so returning visitors, members and deep links go straight to the hub.
- Asset pointer files must land in the project whole: `lovable-assets create` writes to a temp path first, then `mv` the finished `.asset.json` into src/assets, because redirecting straight into the project creates the file at 0 bytes and Vite caches that as "Failed to parse JSON file", blanking the preview.
- T-BAR budget math lives only in src/lib/tbarFinance.ts (tested against the revised proposal figures); the public T-BAR calculator and the My Hub stress test both call it so the two never disagree.
