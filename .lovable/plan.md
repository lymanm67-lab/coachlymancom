## Goal
Cherry-pick the two highest-value patterns from Revio's landing page and ship them as reusable, props-driven components. No changes to existing pages, routes, or funnels. You drop them into any funnel later via a one-line import.

## What gets built

### 1. `src/components/PainPointGrid.tsx`
A 6-card grid of customer pain points with icons. Props-driven so it works for any pillar.

**Props:**
- `eyebrow?: string` — small uppercase label above heading (e.g. "Sound familiar?")
- `heading: string` — section H2
- `subheading?: string` — optional supporting line
- `pains: { icon: LucideIcon; title: string; description: string }[]` — array of 3-6 items
- `accent?: "amber" | "teal" | "gold"` — pillar color (defaults to gold/Coaching)
- `className?: string`

**Visual:** Dark navy section background, responsive grid (1 col mobile / 2 col tablet / 3 col desktop), card hover lifts border to accent color, framer-motion stagger on scroll-in. Plus Jakarta Sans. No em-dashes.

### 2. `src/components/ProofNumbers.tsx`
A 3-4 stat row using the existing `AnimatedCounter`. Tighter, bolder layout than current usages.

**Props:**
- `eyebrow?: string`
- `heading?: string`
- `stats: { target: number; prefix?: string; suffix?: string; label: string }[]` (3 or 4 items)
- `variant?: "dark" | "light"` — background treatment
- `accent?: "amber" | "teal" | "gold"`

**Visual:** Full-width band, large numbers, thin divider rules between stats on desktop, stacked on mobile. Wraps existing `AnimatedCounter` so we don't duplicate the count-up logic.

## What does NOT change
- No edits to `Index.tsx`, `Hero.tsx`, `Header.tsx`, any funnel, any route file, or any existing component.
- No new routes added.
- No DB, no edge functions, no secrets.
- `SiteDirectory.tsx` not touched (these are components, not pages, so they won't auto-appear there anyway).

## Design system compliance
- All colors via semantic Tailwind tokens (`bg-dark-section`, `text-accent`, `border-accent/30`, etc.) — no raw hex.
- Pillar accent picker maps to existing CSS variables (Amber/Teal/Gold).
- Typography: Plus Jakarta Sans via existing `font-heading` / `font-body` classes.
- Motion via existing `staggerContainer` / `fadeUp` helpers in `src/lib/motion.ts`.

## Verification (build-test cycle)
Since these aren't routed yet, I'll verify by:
1. TypeScript build passes (auto-checked by harness).
2. Temporarily mount both components on an existing low-stakes admin/demo route to visually confirm rendering at desktop + mobile breakpoints, then remove the mount before finishing. (Zero-impact smoke test.)
3. Report back with usage snippets so you can paste them into any funnel in seconds.

## Files
- NEW: `src/components/PainPointGrid.tsx`
- NEW: `src/components/ProofNumbers.tsx`

Total: 2 new files, 0 edits. Tiny scope.
