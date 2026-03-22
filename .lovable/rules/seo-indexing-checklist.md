# Rule: SEO & Sitemap Updates Required for Every Page Change

## When This Applies
Every time a new public-facing page is created, an existing page is updated/revised, or a route is added/removed/renamed, the following checklist MUST be completed before considering the task done.

## Mandatory Checklist

### 1. Sitemap (`supabase/functions/sitemap/index.ts`)
- [ ] Add new route to `STATIC_PAGES` array with correct priority and changefreq
- [ ] Remove deleted/renamed routes
- [ ] Use `https://www.coachlyman.com` as the domain (with www)

### 2. Google Indexing (`supabase/functions/google-indexing-ping/index.ts`)
- [ ] Add new URL to `sitePages` array
- [ ] Remove deleted/renamed URLs
- [ ] Use `https://www.coachlyman.com` as the domain (with www)

### 3. Bing IndexNow (`supabase/functions/bing-indexnow/index.ts`)
- [ ] Add new path to `STATIC_URLS` array
- [ ] Remove deleted/renamed paths

### 4. robots.txt (`public/robots.txt`)
- [ ] If the page is internal/admin/gated, add `Disallow` rule
- [ ] If a previously disallowed page becomes public, remove the `Disallow` rule
- [ ] Funnel conversion steps (OTM, downsell, thank-you, suite) are always disallowed

### 5. Page-Level SEO (in the page component)
- [ ] `<title>` tag — under 60 chars with target keyword
- [ ] `<meta name="description">` — under 160 chars
- [ ] `<link rel="canonical">` — use `https://www.coachlyman.com/...`
- [ ] Open Graph tags (og:title, og:description, og:type, og:url)
- [ ] Twitter card meta tag
- [ ] JSON-LD structured data (Article, Product, FAQPage, etc. as appropriate)
- [ ] Single `<h1>` tag
- [ ] Alt text on all images
- [ ] Semantic HTML structure

### 6. Domain Consistency
- Always use `https://www.coachlyman.com` (with www) in all canonical URLs, sitemaps, and indexing pings
- Never use `https://coachlyman.com` (without www)

## Priority Guidelines for Sitemap
- `1.0` — Homepage only
- `0.9` — Core pages (blog index, products, training, pricing)
- `0.8` — Key landing pages, ebooks, programs, funnels
- `0.7` — Secondary pages (strategy call, assessments, podcasts, tools)
- `0.6` — FAQ, reviews, tertiary content
- `0.3` — Legal pages (privacy, terms)
