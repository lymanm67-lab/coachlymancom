## Goal

Add **Growth Tools** as a fourth brand alongside Coach Lyman, FDCA, and Sacred Greeks so campaigns tagged Growth Tools show up in the AI Marketing dashboard chip filter and in Email Broadcasts.

## Changes

### 1. Add the brand to the shared list
`src/components/marketing/constants.ts` — append `"Growth Tools"` to `BRANDS`.

This alone lights up:
- **AI Marketing → Dashboard** brand chip row (Coach Lyman, FDCA, Sacred Greeks, **Growth Tools**, All Brands stats).
- **New Campaign** intake form brand dropdown.
- **Content Studio**, **Asset Brief Builder**, **Prompt Vault** brand selects and filters.

### 2. Add the brand label in Marketing Settings
`src/components/marketing/MarketingSettings.tsx` has three hardcoded brand rows — add a fourth **Growth Tools** row so the brand-voice settings surface it too.

### 3. Tag broadcasts with a brand + filter them
Currently `broadcast_campaigns` has no `brand` column, so broadcasts can't be attributed to a brand.

- **DB migration:** add nullable `brand text` on `broadcast_campaigns` (no backfill; existing rows stay unassigned).
- **Builder tab — "Clone with AI" panel:** add a Brand select (defaults to Growth Tools when the panel is opened for that brand). The edge function `broadcast-clone-ai` stores it on the draft.
- **Email Template Builder path:** when saving a draft from that card, pass through the selected brand.
- **Email Broadcasts list (`/admin/broadcasts` Campaigns tab):** add a brand chip filter row (All / Coach Lyman / FDCA / Sacred Greeks / Growth Tools) that filters the visible campaign list.

### 4. Reflect the brand on the AI Marketing dashboard broadcast section
`MarketingDashboard.tsx` already lists "Recent Email Broadcasts". Show the `brand` label on each row and respect the active brand chip when filtering broadcasts (Growth Tools chip → only Growth Tools broadcasts).

## Files touched

- **Edit:** `src/components/marketing/constants.ts`
- **Edit:** `src/components/marketing/MarketingSettings.tsx`
- **Edit:** `src/components/broadcast/AICloneCampaignPanel.tsx` (Brand select)
- **Edit:** `supabase/functions/broadcast-clone-ai/index.ts` (persist brand)
- **Edit:** `src/pages/BroadcastAdmin.tsx` (brand chip filter + pass brand on template-builder save)
- **Edit:** `src/components/marketing/MarketingDashboard.tsx` (show + filter broadcasts by brand)
- **Migration:** `alter table broadcast_campaigns add column brand text`

## Non-goals

- No new dashboard section, no new hub, no new pillar color assignment (Growth Tools uses the default accent unless you later say otherwise).
- No backfilling old broadcasts — you can retag them by editing each draft, or we can bulk-tag on request.

Approve and I'll build it.