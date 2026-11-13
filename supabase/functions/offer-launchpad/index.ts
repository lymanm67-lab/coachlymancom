// Offer Launchpad orchestrator.
// Single AI call returns a structured asset bundle: deck outline, funnel copy,
// VSL script, 5-email nurture, 3 social posts, ROI preset. Persists to
// offer_launches and returns a share token. Public preview mode returns a
// lighter bundle (deck outline + VSL hook only) for the marketing funnel.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";
import { loadDefaultVoice, voicePromptBlock } from "../_shared/voice.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

interface LaunchInput {
  offer_name: string;
  promise: string;
  audience: string;
  pillar: "Faith" | "Compliance" | "Coaching" | "Finance";
  price: string;
  proof_points?: string;
  email?: string;
  name?: string;
  mode?: "full" | "preview";
}

const FULL_SCHEMA = `{
  "deck_outline": [{"title":"string","bullets":["string"]}],
  "funnel_copy": {
    "headline":"string",
    "subheadline":"string",
    "hero_cta":"string",
    "problem":"string",
    "solution":"string",
    "benefits":["string"],
    "social_proof":"string",
    "offer_summary":"string",
    "final_cta":"string"
  },
  "vsl_script": "string (3-minute photorealistic VSL, Hook/Story/Offer/CTA, no dashes)",
  "email_sequence": [
    {"day":"number","subject":"string","preview":"string","body":"string"}
  ],
  "social_posts": [
    {"platform":"string","hook":"string","body":"string","cta":"string","hashtags":["string"]}
  ],
  "roi_preset": {
    "label":"string",
    "input_label":"string",
    "multiplier":"number",
    "unit":"string",
    "headline":"string"
  }
}`;

const PREVIEW_SCHEMA = `{
  "deck_outline": [{"title":"string","bullets":["string"]}],
  "vsl_hook": "string (60-90 word opener)"
}`;

function systemPrompt(pillar: string, mode: "full" | "preview") {
  const pillarVoice: Record<string, string> = {
    Faith: "Faith-driven, anchored in scripture-grounded business practice without compromising profit.",
    Compliance: "Authoritative, risk-aware, BOPA-pipeline aware, regulator-credible.",
    Coaching: "Direct, motivating, Focus-Driven Coaching tone, action-first.",
    Finance: "Numerate, Prism Budget aware, clear unit economics.",
  };
  return `You are Coach Lyman's senior offer architect.
Pillar voice: ${pillarVoice[pillar] ?? pillarVoice.Coaching}
Audience: founders and entrepreneurs.
Rules:
- No em-dashes or en-dashes. Use commas, periods, or "and".
- Use Coach Lyman IP names when natural: I WILL, PROOF, F.I.S.T, Workflow Office System, Rejection Advantage.
- VSL script must specify photorealistic shots (no on-screen text/titles) and default presenter (middle-aged bald Black male with glasses).
- Return STRICT JSON matching this schema exactly, no markdown, no preamble:
${mode === "full" ? FULL_SCHEMA : PREVIEW_SCHEMA}`;
}

function userPrompt(input: LaunchInput) {
  return `Build the asset bundle for this offer.
Offer name: ${input.offer_name}
One-sentence promise: ${input.promise}
Target audience: ${input.audience}
Pillar: ${input.pillar}
Price point: ${input.price}
Proof / assets: ${input.proof_points ?? "n/a"}

Deliverables:
- 5-7 slide deck outline (title + 3-5 bullets each), starts with hook, ends with CTA.
- Funnel landing copy (headline, subheadline, hero CTA, problem, solution, 4-6 benefits, social proof, offer summary, final CTA).
- 3-minute VSL script (Hook 0-15s, Story 15-90s, Offer 90-150s, CTA 150-180s). Photorealistic, no titles.
- 5-email nurture (days 0, 1, 3, 5, 7). Each: subject, preview, body (120-180 words).
- 3 social posts (LinkedIn, Instagram, X). Each: hook, body, CTA, 3-5 hashtags.
- 1 ROI preset tied to the offer's core metric (e.g. revenue, hours saved, compliance findings).`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const started = Date.now();
  let body: LaunchInput;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const mode: "full" | "preview" = body.mode === "full" ? "full" : "preview";

  if (!body.offer_name || !body.promise || !body.audience || !body.pillar || !body.price) {
    return new Response(JSON.stringify({ error: "Missing required fields: offer_name, promise, audience, pillar, price" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  if (mode === "preview" && !body.email) {
    return new Response(JSON.stringify({ error: "Email required for preview mode" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const guard = await createAIGuard({
    req,
    functionName: "offer-launchpad",
    model: "google/gemini-3-flash-preview",
    allowAnon: false,
  });
  if (guard.quotaExceeded) return guard.quotaResponse!;
  if (mode === "full") {
    const __auth = await requireAuth(req, { requireAdmin: true });
    if (!__auth.ok) return guardFail(__auth, corsHeaders);
  }

  // Cache by input + mode
  const cacheKey = { ...body, email: undefined, name: undefined, mode };
  const cached = await guard.getCached(cacheKey) as Record<string, unknown> | null;
  let bundle: Record<string, unknown> | null = null;

  if (cached) {
    bundle = cached;
    await guard.logUsage(true);
  } else {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "AI gateway not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    try {
      const voiceCard = await loadDefaultVoice(guard.userId);
      const voiceBlock = voicePromptBlock(voiceCard);
      const finalSystem = voiceBlock
        ? `${systemPrompt(body.pillar, mode)}\n\n${voiceBlock}`
        : systemPrompt(body.pillar, mode);
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: finalSystem },
            { role: "user", content: userPrompt(body) },
          ],
          response_format: { type: "json_object" },
        }),
      });
      if (!res.ok) {
        const txt = await res.text();
        console.error("AI gateway error", res.status, txt);
        if (res.status === 429) {
          return new Response(JSON.stringify({ error: "AI rate limit. Try again in a minute." }),
            { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
        if (res.status === 402) {
          return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits in Settings > Workspace > Usage." }),
            { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
        return new Response(JSON.stringify({ error: "AI generation failed" }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const json = await res.json();
      const content = json.choices?.[0]?.message?.content ?? "{}";
      try {
        bundle = JSON.parse(content);
      } catch {
        bundle = { raw: content };
      }
      if (bundle) await guard.saveCache(cacheKey, bundle);
      await guard.logUsage(false);
    } catch (e) {
      console.error("AI call threw", e);
      return new Response(JSON.stringify({ error: "AI call failed" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
  }

  if (!bundle) bundle = {};

  // Normalize common AI key aliases so the frontend always sees canonical keys
  const aliases: Record<string, string> = {
    email_nurture: "email_sequence",
    nurture_emails: "email_sequence",
    emails: "email_sequence",
    nurture_sequence: "email_sequence",
    social: "social_posts",
    posts: "social_posts",
    funnel: "funnel_copy",
    landing_copy: "funnel_copy",
    vsl: "vsl_script",
    deck: "deck_outline",
    slides: "deck_outline",
    roi: "roi_preset",
    hook: "vsl_hook",
  };
  for (const [from, to] of Object.entries(aliases)) {
    if (bundle[from] !== undefined && bundle[to] === undefined) {
      bundle[to] = bundle[from];
    }
  }

  // Persist (best-effort; failure still returns the bundle so user isn't blocked)
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const sb = createClient(SUPABASE_URL, SERVICE_KEY);

  const elapsed = Math.round((Date.now() - started) / 1000);
  const insertRow: Record<string, unknown> = {
    user_id: guard.userId,
    email: body.email ?? null,
    input: { ...body, mode },
    pillar: body.pillar,
    status: "completed",
    elapsed_seconds: elapsed,
    completed_at: new Date().toISOString(),
  };

  if (mode === "full") {
    insertRow.deck_outline = bundle.deck_outline ?? null;
    insertRow.funnel_copy = bundle.funnel_copy ?? null;
    insertRow.vsl_script = bundle.vsl_script ?? null;
    insertRow.email_sequence = bundle.email_sequence ?? null;
    insertRow.social_posts = bundle.social_posts ?? null;
    insertRow.roi_preset = bundle.roi_preset ?? null;
  } else {
    insertRow.deck_outline = bundle.deck_outline ?? null;
    insertRow.vsl_script = bundle.vsl_hook ?? null;
  }

  let share_token: string | null = null;
  let row_id: string | null = null;
  try {
    const { data, error } = await sb.from("offer_launches").insert(insertRow)
      .select("id, share_token").single();
    if (error) console.error("Insert failed", error);
    if (data) {
      share_token = data.share_token;
      row_id = data.id;
    }
  } catch (e) {
    console.error("Insert threw", e);
  }

  // Lead score signal (best-effort)
  if (body.email) {
    try { await sb.rpc("compute_lead_score", { p_email: body.email }); } catch { /* noop */ }
  }

  return new Response(JSON.stringify({
    id: row_id,
    share_token,
    mode,
    elapsed_seconds: elapsed,
    bundle,
  }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
