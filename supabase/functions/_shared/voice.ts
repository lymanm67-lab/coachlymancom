// Brand Voice helper: load a user's default voice card and produce a prompt fragment.
// Use from any AI edge function to make outputs sound like the user.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export interface VoiceCard {
  tone?: string[];
  pov?: "first" | "second" | "third";
  cadence?: { avg_sentence_words?: number; rhythm?: string };
  vocabulary?: { signature_phrases?: string[]; avoid?: string[] };
  formatting?: { uses_lists?: boolean; emoji?: boolean; dashes?: boolean };
  hooks?: string[];
  closers?: string[];
  notes?: string;
}

export async function loadDefaultVoice(userId: string | null): Promise<VoiceCard | null> {
  if (!userId) return null;
  try {
    const sb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data } = await sb
      .from("brand_voice_profiles")
      .select("voice_card")
      .eq("user_id", userId)
      .eq("is_default", true)
      .maybeSingle();
    const card = (data?.voice_card ?? null) as VoiceCard | null;
    if (!card || Object.keys(card).length === 0) return null;
    return card;
  } catch (e) {
    console.error("loadDefaultVoice failed", e);
    return null;
  }
}

export function voicePromptBlock(card: VoiceCard | null): string {
  if (!card) return "";
  const parts: string[] = ["WRITE IN THE USER'S TRAINED VOICE:"];
  if (card.tone?.length) parts.push(`Tone: ${card.tone.join(", ")}.`);
  if (card.pov) parts.push(`Point of view: ${card.pov} person.`);
  if (card.cadence?.avg_sentence_words) {
    parts.push(`Average sentence length: ~${card.cadence.avg_sentence_words} words. ${card.cadence.rhythm ?? ""}`.trim());
  }
  if (card.vocabulary?.signature_phrases?.length) {
    parts.push(`Use signature phrases naturally: ${card.vocabulary.signature_phrases.slice(0, 8).map(p => `"${p}"`).join(", ")}.`);
  }
  if (card.vocabulary?.avoid?.length) {
    parts.push(`Avoid these words/phrases: ${card.vocabulary.avoid.slice(0, 12).join(", ")}.`);
  }
  if (card.hooks?.length) {
    parts.push(`Hook style examples: ${card.hooks.slice(0, 3).map(h => `"${h}"`).join(" | ")}`);
  }
  if (card.closers?.length) {
    parts.push(`Closer style examples: ${card.closers.slice(0, 3).map(c => `"${c}"`).join(" | ")}`);
  }
  if (card.notes) parts.push(`Style notes: ${card.notes}`);
  parts.push("Never use em-dashes or en-dashes. Match this voice while respecting all other instructions.");
  return parts.join("\n");
}
