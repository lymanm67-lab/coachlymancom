## Goal

Skip the 8-step AI campaign wizard for email blasts. In `/admin/broadcasts` → **Builder**, add a paste-in "Clone with AI" panel where you drop one or two sample emails (like the SharonAnn or Burnett sequence) plus a short topic prompt, and get a new draft campaign (subject + HTML body, optionally a follow-up email) saved straight into `broadcast_campaigns` as a draft.

This uses **one AI call** per generation instead of the multi-step marketing pipeline — cheap, predictable, and re-usable.

## What you'll see in the UI

New card at the top of the **Builder** tab (above the existing template builder):

```text
┌─ Clone with AI ────────────────────────────────────────────┐
│ [ Load sample: SharonAnn ▾ ]  [ Load sample: Burnett ▾ ]   │
│                                                            │
│ Sample email 1 (paste subject + body):                     │
│ [ big textarea ]                                           │
│                                                            │
│ Sample email 2 – follow-up (optional):                     │
│ [ big textarea ]                                           │
│                                                            │
│ New campaign is about:                                     │
│ [ single line — e.g. "Introduce Dr. Rita on grief work" ]  │
│                                                            │
│ Campaign name: [____]  Follow-up? [x]  Tone: [Match ▾]     │
│                                                            │
│                  [ Generate draft campaign ]               │
└────────────────────────────────────────────────────────────┘
```

After generation:
- 1 or 2 rows appear in `broadcast_campaigns` as **draft** status.
- Toast: "Draft(s) created — open Campaigns tab to review, edit, schedule, or send."
- No auto-send. You edit in the existing campaign editor and hit Schedule when ready.

## How it works (technical)

1. **New edge function** `broadcast-clone-ai` (Lovable AI Gateway, `google/gemini-2.5-flash` — cheapest capable model, no user key needed).
   - Input: `{ sample1, sample2?, topic, tone, includeFollowUp, campaignName }`.
   - Prompt tells the model: match voice, structure, length, CTA style of the sample(s); output strict JSON `{ email1: {subject, html}, email2?: {subject, html} }`.
   - Server writes rows into `broadcast_campaigns` (status=draft) using service role. Returns the new campaign IDs.
   - Enforces the existing 100/day AI quota (`get_daily_ai_usage`) so nothing runs away.

2. **New component** `src/components/broadcast/AICloneCampaignPanel.tsx` — the card above. Two sample loaders pull the SharonAnn / Burnett campaigns straight from `broadcast_campaigns` by name so you always get the current copy.

3. **Wire it in** at the top of the Builder `TabsContent` in `BroadcastAdmin.tsx`. Existing template builder stays untouched below.

## Non-goals (to keep credits low)

- No new campaign-planner wizard, no persona generation, no image gen.
- No changes to schedule/send pipeline — reuses the current draft → schedule → send flow.
- No new DB tables. Draft rows go into the existing `broadcast_campaigns`.

## Files touched

- **New:** `supabase/functions/broadcast-clone-ai/index.ts`
- **New:** `src/components/broadcast/AICloneCampaignPanel.tsx`
- **Edit:** `src/pages/BroadcastAdmin.tsx` (add the panel at top of Builder tab — ~5 lines)

## Estimated cost per generation

~1 Lovable AI call (Gemini Flash) = pennies. Compare to the 8-step campaign builder which fires multiple agent calls per step.

---

Approve and I'll build it.