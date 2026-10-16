# Menu and Page Cleanup

This plan follows the audit. It is split into phases so each one can be checked before the next starts. Nothing gets deleted for good. Removed pages send visitors to the page that replaces them.

## Phase 1: Quick fixes (low risk)
1. Business OS menu: remove the "Approvals" item, which opens the same page as "Podcast Guests".
2. Finance and Reports: give each its own icon.
3. Clarity: rename "Clarity Suite" to "AI Workers" and put Clarity and Clarity Score under one "Clarity" group.
4. Newsletter editor: keep one of the two pages that open it, and send the other to it.

## Phase 2: Stability cleanup
5. Full-screen page list: merge the two lists that don't match into one shared list, so pages stop showing the wrong layout.
6. Old web addresses: move all redirects into one list.
7. Search: use the newer search (documents and words inside PDFs) in both the main site and Business OS, and remove the older one.

## Phase 3: One admin home
8. Make Business OS the single admin home. The Admin Dashboard address sends you to Business OS, and All Apps becomes a tab inside it. The Site Directory stays public only.
9. Reports and Analytics: merge them into one item with tabs for Business, Marketing, Funnels, SEO and PASS. The existing analytics pages load inside those tabs.
10. Podcasts: PodcastOS Studio becomes the one place to run the show, with new Guests and Approvals tabs. The old I WILL podcast admin address sends you there. The public podcast pages stay as they are.

## Phase 4: Pages with no menu link
11. Add links in the Business OS menu:
   - Clients: Eiteljorg Results, Scheduling, Reputation
   - Marketing: Content Editor, Social Composer, EBN Agenda Opens, Email Templates, Campaign Playbook, UTM Builder, Social Proof, Remix, Audio Library
   - SEO: SEO Command Center, SEO Growth, SEO Landing Pages
   - Tools: ICF Importer
12. Retire one-time pages (Sigma Giveaway, SharonAnn preview). Their addresses send visitors to the admin home.

## Testing after each phase
- Click every changed menu item on desktop and mobile and confirm the right page opens.
- Open each old address and confirm it lands on the new page.
- Confirm full-screen pages (PodcastOS, polls, portal, presenter) show no extra menus.
- Search for "Eiteljorg" in both search places.

## Questions to confirm before Phase 4
- Should any of the listed pages with no link be deleted instead of linked?

## Technical details
- Files touched: AppSidebar.tsx, erp/ERPSidebar.tsx, AllAppsGrid.tsx, App.tsx and AppLayout.tsx (shared full-screen list moved to src/lib/fullscreenRoutes.ts), redirectRoutes.tsx plus inline redirects in publicRoutes/adminRoutes, GlobalSearch vs erp/GlobalSearch, podcastos StudioShell and routes, analytics pages wrapped in one tabbed page.
- Exact page names and duplicate pairs are confirmed by reading the files at the start of each phase before editing.
- No database changes. Record the shared full-screen list and single redirect list rules in AGENTS.md.
