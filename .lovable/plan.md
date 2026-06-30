
# SEO Recovery Plan — 4 Stages

Goal: move coachlyman.com from 5 accidental rankings to ranking for the services you actually sell. Each stage gates the next so we don't burn credits on the wrong keywords.

## Stage A — Keyword Research (read-only, no code changes)

Pull real Semrush data on your 5 core service terms plus close variants:

1. executive coach for agency owners
2. DODD compliance consultant (+ "Ohio", "HCBS" variants)
3. Six Sigma business coach
4. leadership coach for CEOs
5. faith-based executive coach

For each: monthly volume, keyword difficulty (KDI), CPC, top 3 ranking competitors, and 2-3 long-tail variants that are easier to win. Output: a ranked shortlist of 8-12 target keywords (mix of "money" terms and easier long-tails) with a recommended primary keyword per term.

Deliverable: a table posted in chat. No file changes.

Gate: you approve the shortlist before Stage B.

## Stage B — Page Targeting Audit (read-only)

For each approved keyword, map it to an existing page or flag as "needs new page":

- Check `/l/:slug` landing pages already in `redirectRoutes.tsx` (executive-coaching-for-agency-owners, six-sigma-business-coach, dodd-compliance-consultant, etc.)
- Check `src/pages/` for matching service pages
- Pull current `<title>`, meta description, H1, and word count for each
- Run Semrush `page_analysis` on the top 3 pages to see what they actually rank for today
- Flag: keyword cannibalization (multiple pages targeting same term), thin pages (<500 words), missing pages, weak titles

Deliverable: a mapping table — Keyword → Page → Current state → Recommended action (rewrite / expand / create new / merge). No file changes.

Gate: you approve which pages to rewrite vs create new.

## Stage C — Full SEO Scan

Trigger the built-in SEO scanner (`seo_chat--trigger_scan`). Surfaces on-page issues across all public routes: missing/duplicate titles, weak meta descriptions, missing canonicals, broken OG tags, missing alt text, missing H1s, JSON-LD gaps.

Deliverable: findings list shown in chat + the SEO results panel. Fixes are batched and applied in build mode after your go-ahead. The seo-indexing-checklist rule (sitemap, Google ping, Bing IndexNow, robots.txt) gets applied to anything we change.

Gate: you pick which findings to fix now vs defer.

## Stage D — AI Content Worker Retargeting

Point the existing AI Content Worker (Mon/Thu publish cadence per memory) at the Stage A keyword clusters instead of generic topics.

Work:
- Read the current content worker edge function and its topic source (likely a table or hard-coded list)
- Add a `keyword_clusters` table OR a config row holding the approved Stage A keywords with: primary keyword, supporting keywords, target page (internal link), pillar (coaching/compliance/faith), priority
- Update the content worker prompt to: pick the next un-published cluster, write a 1200-1800 word article targeting the primary keyword, internal-link to the target page, add JSON-LD Article schema, no em-dashes (per memory)
- Add an admin view at `/admin/seo-clusters` to manage the queue (CRUD + "publish next" button)
- Wire the Mastodon syndication that already exists

Deliverable: working content pipeline producing 2 SEO-targeted articles per week against your real keyword list.

Gate: you approve the cluster list and admin UI before deploy.

## Technical notes

- Stages A-C are all read-only Semrush + scanner calls — low credit cost, mostly chat output.
- Stage D is the only one with schema + edge function + UI work; it's where build credits land. We won't start it until A-C confirm the keywords are worth targeting.
- Domain Authority Score is low (new domain ranking only for accidental name matches). Even after this work, expect 3-6 months before traffic moves materially. SEO is a compounding bet, not a switch.
- Parallel recommendation (not part of this plan, but worth flagging): backlink building and Google Business Profile claim do more in month 1 than any on-page work. Say the word and I'll add Stage E for that.

## What I need from you

Just reply **"start A"** and I'll run Stage A in build mode. Each stage ends with a gate so you stay in control of spend.
