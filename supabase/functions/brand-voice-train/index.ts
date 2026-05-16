// Brand Voice trainer. Accepts 3-10 writing samples and distills a structured
// voice_card via Lovable AI. Saves to brand_voice_profiles for the caller.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";

interface Sample { title?: string; text: string; type?: string }
interface TrainInput {
  name: string;
  samples: Sample[];
  set_default?: boolean;
  profile_id?: string;
}

const VOICE_SCHEMA = `{
  "tone": ["string (3-6 adjectives)"],
  "pov": "first | second | third",
  "cadence": { "avg_sentence_words": "number", "rhythm": "string (short description)" },
  "vocabulary": {
    "signature_phrases": ["string (6-12 distinctive phrases the author repeats)"],
    "avoid": ["string (words/phrases they never use)"]
  },
  "formatting": { "uses_lists": "boolean", "emoji": "boolean", "dashes": false },
  "hooks": ["string (3-5 example opening lines distilled from samples)"],
  "closers": ["string (3-5 example CTAs or closing lines)"],
  "notes": "string (2-4 sentence summary of the author's voice)"
}`;

function systemPrompt() {
  return `You are a voice profiler. Read the writing samples and extract a STRICT JSON voice_card matching this schema exactly:
${VOICE_SCHEMA}

Rules:
- Be specific. Quote actual phrases the author uses for signature_phrases, hooks, closers.
- Set formatting.dashes to false always (project rule: no em or en dashes).
- Return JSON only. No markdown, no commentary.`;
}

function userPrompt(samples: Sample[]) {
  const blocks = samples.map((s, i) => `--- SAMPLE ${i + 1}${s.title ? ` (${s.title})` : ""}${s.type ? ` [${s.type}]` : ""} ---\n${s.text}`).join("\n\n");
  return `Profile this author's voice from the following ${samples.length} samples:\n\n${blocks}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  let body: TrainInput;
  try { body = await req.json(); } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  if (!body.name?.trim() || !Array.isArray(body.samples) || body.samples.length < 3) {
    return new Response(JSON.stringify({ error: "Provide a profile name and at least 3 samples." }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  if (body.samples.length > 10) body.samples = body.samples.slice(0, 10);
  for (const s of body.samples) {
    if (!s.text || s.text.trim().length < 50) {
      return new Response(JSON.stringify({ error: "Each sample must be at least 50 characters." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    // cap each sample to ~6000 chars to keep token budget sane
    if (s.text.length > 6000) s.text = s.text.slice(0, 6000);
  }

  const guard = await createAIGuard({
    req,
    functionName: "brand-voice-train",
    model: "google/gemini-3-flash-preview",
    allowAnon: false,
  });
  if (!guard.userId) {
    return new Response(JSON.stringify({ error: "Sign in required" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  if (guard.quotaExceeded) return guard.quotaResponse!;

  const cacheKey = { samples: body.samples };
  const cached = await guard.getCached(cacheKey) as Record<string, unknown> | null;
  let voiceCard: Record<string, unknown> | null = null;

  if (cached) {
    voiceCard = cached;
    await guard.logUsage(true);
  } else {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "AI gateway not configured" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemPrompt() },
            { role: "user", content: userPrompt(body.samples) },
          ],
          response_format: { type: "json_object" },
        }),
      });
      if (!res.ok) {
        const txt = await res.text();
        console.error("AI gateway error", res.status, txt);
        if (res.status === 429) return new Response(JSON.stringify({ error: "AI rate limit. Try again in a minute." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        if (res.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        return new Response(JSON.stringify({ error: "AI generation failed" }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const json = await res.json();
      const content = json.choices?.[0]?.message?.content ?? "{}";
      try { voiceCard = JSON.parse(content); } catch { voiceCard = { notes: content }; }
      if (voiceCard) {
        // force dashes:false
        (voiceCard as any).formatting = { ...(voiceCard as any).formatting, dashes: false };
        await guard.saveCache(cacheKey, voiceCard);
      }
      await guard.logUsage(false);
    } catch (e) {
      console.error("AI call threw", e);
      return new Response(JSON.stringify({ error: "AI call failed" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
  }

  // Persist profile
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  if (body.set_default) {
    await sb.from("brand_voice_profiles").update({ is_default: false }).eq("user_id", guard.userId);
  }

  let profile;
  if (body.profile_id) {
    const { data, error } = await sb.from("brand_voice_profiles")
      .update({ name: body.name, source_samples: body.samples, voice_card: voiceCard, is_default: body.set_default ?? false })
      .eq("id", body.profile_id).eq("user_id", guard.userId)
      .select().single();
    if (error) console.error("Update failed", error);
    profile = data;
  } else {
    const { data, error } = await sb.from("brand_voice_profiles")
      .insert({
        user_id: guard.userId,
        name: body.name,
        source_samples: body.samples,
        voice_card: voiceCard,
        is_default: body.set_default ?? false,
        tone: (voiceCard as any)?.tone?.join(", ") ?? null,
      })
      .select().single();
    if (error) console.error("Insert failed", error);
    profile = data;
  }

  return new Response(JSON.stringify({ profile, voice_card: voiceCard }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
