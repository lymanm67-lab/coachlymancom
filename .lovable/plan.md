
# Plan: Brand Voice Model, One-Click Creatify, Length Positioning

Three tightly-scoped additions inspired by usenotch.ai — each higher-leverage than a direct clone.

---

## 1. Brand Voice Model (highest leverage)

Upload 5–10 past pieces (posts, scripts, VSLs, emails). System distills a reusable "Voice Profile" that every future AI generator (VSL, email, social, Offer Launchpad) automatically applies.

**Database**
- `brand_voice_profiles` — `user_id`, `name`, `is_default`, `source_samples` (jsonb array of {title, text, type}), `voice_card` (jsonb: tone, cadence, vocabulary, signature phrases, taboo words, sentence-length stats, POV, examples), `updated_at`. RLS: owner + admin.
- `brand_voice_samples` — optional split table if we want per-sample analytics; otherwise embed in `source_samples`.

**Edge function: `brand-voice-train`**
- Input: array of {title, text} (paste or upload).
- Uses Gemini 3 Flash with structured output (Zod schema) to produce a `voice_card`.
- Quota-checked (100/day), cached by SHA-256 of concatenated samples (24h).
- Returns the voice_card + saves profile.

**Edge function helper: `_shared/voice.ts`**
- `loadDefaultVoice(userId)` → returns voice_card or null.
- `voicePromptBlock(voiceCard)` → returns a system-prompt fragment ("Write in this voice: …") to inject into existing generators.

**Wire into existing generators**
- `offer-launchpad`, `engagement-ai` (content mode), social creator, VSL script generator, email composer: prepend `voicePromptBlock` when user has a default profile. Add a "Use my voice" toggle (default on).

**UI**
- New page `/admin/brand-voice` — list profiles, "Train new voice" wizard (paste 5–10 samples or pick from existing posts/funnels via picker), preview voice card, set default.
- Sidebar entry under Admin Hub → "Brand Voice".
- Small "Voice: [Name] ▼" chip in Offer Launchpad + Content Studio header so user can switch/disable per generation.

---

## 2. One-Click Creatify Handoff from Reels Generator

Currently the Creatify handoff lives in Content Studio audio mode. Mirror it inside the Reels generator.

- Add a "Send to Creatify" button on each generated reel card and on the batch results screen.
- Button copies a prebuilt prompt (hook + script + suggested visual style + aspect ratio) to clipboard, opens `creatify.ai` in a new tab, and shows a 3-step toast ("1. Paste prompt → 2. Pick avatar → 3. Render"). Matches the existing zero-API manual workflow per the Creatify Handoff memory.
- No new backend. Pure frontend addition to the existing reels components.

---

## 3. "Unrestricted Length" Positioning Hook

Add a positioning module that runs across marketing surfaces.

- New reusable component `<UnrestrictedLengthBadge />` and `<UnrestrictedLengthSection />`.
- Copy: "Other tools give you 60-second clips. We give you full VSLs that close." with sub-bullets (no time caps, full sales arcs, multi-scene, hook → close).
- Place on: `/launchpad` (preview page), homepage Guided Path section, Reels generator hero, Content Studio audio mode header.
- Plain frontend; uses existing pillar styling.

---

## Technical Details

**Files to create**
- `supabase/migrations/<ts>_create_brand_voice_profiles.sql`
- `supabase/functions/brand-voice-train/index.ts`
- `supabase/functions/_shared/voice.ts`
- `src/pages/admin/BrandVoiceAdmin.tsx`
- `src/components/voice/VoiceTrainerWizard.tsx`
- `src/components/voice/VoiceCardPreview.tsx`
- `src/components/voice/VoiceSelectorChip.tsx`
- `src/hooks/useDefaultVoice.ts`
- `src/components/positioning/UnrestrictedLengthBadge.tsx`
- `src/components/positioning/UnrestrictedLengthSection.tsx`

**Files to edit**
- `supabase/functions/offer-launchpad/index.ts` — inject voice block.
- `supabase/functions/engagement-ai/index.ts` — inject voice block in content mode.
- `src/components/AppSidebar.tsx` — add Brand Voice link.
- `src/routes/adminRoutes.tsx` — register `/admin/brand-voice`.
- Reels generator component (locate during build) — add Send-to-Creatify button.
- `src/pages/OfferLaunchpad.tsx` + admin variant — add VoiceSelectorChip + positioning section.
- Homepage / Content Studio — drop in `<UnrestrictedLengthSection />`.

**Voice card schema (Zod)**
```ts
{
  tone: string[],              // e.g. ["direct","motivating","plain-spoken"]
  pov: "first" | "second" | "third",
  cadence: { avg_sentence_words: number, rhythm: string },
  vocabulary: { signature_phrases: string[], avoid: string[] },
  formatting: { uses_lists: boolean, emoji: boolean, dashes: false },
  hooks: string[],             // 3-5 example opening lines distilled from samples
  closers: string[],           // 3-5 example CTAs/closes
  notes: string                // free-text style summary
}
```
Forced `dashes: false` (project no-dash rule).

**AI cost controls** — all three rules from `mem://features/ai-cost-controls` apply to `brand-voice-train`: 100/user/day quota, 24h SHA-256 cache, confirm-before-batch (single training call is fine without confirm).

---

## Out of scope (for this plan)
- Auto-retraining when new content is published (manual re-train only for v1).
- Voice scoring/diff against samples.
- Multi-language voice profiles.
- Any change to Creatify's API (still manual handoff per existing memory).

Reply "go" to build, or tell me which of the three to drop/sequence first.
