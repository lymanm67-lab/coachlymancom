// Generates branded YouTube thumbnails using Nano Banana 2 with strict brand rules
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.0";

async function logAIUsage(model: string, userId: string | null) {
  try {
    const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    await supa.from("ai_usage_log").insert({
      user_id: userId,
      function_name: "youtube-thumbnail-generate",
      model,
      usage_date: new Date().toISOString().slice(0, 10),
      call_count: 1,
      cache_hit: false,
    });
  } catch (e) { console.error("yt-thumb usage log failed", e); }
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;

const BRAND_RULES: Record<string, string> = {
  sacred_greeks: `BRAND: Sacred Greeks. Dark cinematic look, deep shadows, red accents, high contrast lighting. Serious, tension-filled, emotionally charged, theologically weighty. Polished and credible. Strong subject focus with slight background depth. Feels spiritually weighty, reflective, urgent, honest. Use BGLO-specific visual identity when relevant. NO blood, NO occult imagery, NO chaotic flames, NO meme style, NO cartoon, NO stock smiles, NO clutter.`,
  dodd: `BRAND: DODD / FocusOS. Dark cinematic style with deep navy and gold (optional deep blue and white accents). High contrast lighting. Realistic, professional, polished, credible. Serious, trustworthy, dramatic but not scary. Clean composition, strong framing. Visual cues: office, binder, clipboard, laptop, audit file, policy manual, compliance dashboard, training room, provider setting. Preferably an African American professional, agency owner, consultant, or trainer. NO red cinematic grading unless requested.`,
  coaching: `BRAND: Coach Lyman / Coaching. Dark teal and gold OR charcoal and gold. Cinematic and premium, clean and emotionally strong, professional and human. Reflective with depth, strong contrast, crisp subject focus, slightly softened background. Insightful, motivational, challenging, strategic, hopeful, growth-oriented, premium and thoughtful.`,
};

async function rewritePrompt(brand: string, userContext: string, hook: string, subjectType: string, userId: string | null): Promise<string> {
  const rules = BRAND_RULES[brand];
  const model = "google/gemini-3-flash-preview";
  const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: `You rewrite YouTube thumbnail prompts. Output ONE paragraph (no preamble) describing a 1280x720 cinematic photorealistic image. Apply these brand rules verbatim:\n\n${rules}\n\nThe image must include the short hook text "${hook}" rendered cleanly as a bold overlay (2-5 words max, mobile-readable, high contrast). One main subject. Curiosity/tension/urgency. NEVER include the full video title. NO clutter, NO cartoon, NO meme style.` },
        { role: "user", content: `Topic context: ${userContext}\nSubject type: ${subjectType}\nHook overlay text: "${hook}"\n\nRewrite into a single dense image-generation prompt.` },
      ],
    }),
  });
  await logAIUsage(model, userId);
  const j = await aiResp.json();
  return j.choices?.[0]?.message?.content?.trim() || `${userContext}, ${rules}`;
}

async function generateImage(prompt: string, userId: string | null): Promise<string> {
  const model = "google/gemini-3.1-flash-image-preview";
  const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: `${prompt}\n\nRender as 1280x720 YouTube thumbnail, photorealistic, sharp, mobile-readable.` }],
      modalities: ["image", "text"],
    }),
  });

  if (resp.status === 429) throw new Error("RATE_LIMIT");
  if (resp.status === 402) throw new Error("PAYMENT_REQUIRED");

  await logAIUsage(model, userId);
  const j = await resp.json();
  const dataUrl = j.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  if (!dataUrl) throw new Error("No image returned");
  return dataUrl;
}

async function uploadToStorage(supabase: any, dataUrl: string, userId: string): Promise<string> {
  const base64 = dataUrl.split(",")[1];
  const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
  const path = `thumbnails/${userId}/${Date.now()}-${crypto.randomUUID()}.png`;
  const { error } = await supabase.storage.from("ai-images").upload(path, bytes, { contentType: "image/png", upsert: false });
  if (error) throw error;
  const { data } = supabase.storage.from("ai-images").getPublicUrl(path);
  return data.publicUrl;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const auth = req.headers.get("Authorization");
    if (!auth) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { mode, brand, video_title, context, hook, subject_type, custom_prompt, video_id } = await req.json();
    if (!brand || !BRAND_RULES[brand]) return new Response(JSON.stringify({ error: "Invalid brand" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (!hook) return new Response(JSON.stringify({ error: "Hook required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Mode "preview": rewrite prompt only, return for user review (no image)
    if (mode === "preview") {
      const rewritten = custom_prompt || await rewritePrompt(brand, context || video_title || "", hook, subject_type || "main subject", user.id);
      return new Response(JSON.stringify({ rewritten_prompt: rewritten, hook, brand }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Mode "generate": user has approved, render the image
    const finalPrompt = custom_prompt || await rewritePrompt(brand, context || video_title || "", hook, subject_type || "main subject", user.id);
    const dataUrl = await generateImage(finalPrompt, user.id);
    const publicUrl = await uploadToStorage(supabase, dataUrl, user.id);

    // Persist on brief if linked
    if (video_id) {
      await supabase.from("yt_response_briefs").update({
        thumbnail_url: publicUrl,
        thumbnail_prompt: finalPrompt,
        thumbnail_hook: hook,
        brand_mode: brand,
      }).eq("user_id", user.id).eq("video_id", video_id);
    }

    return new Response(JSON.stringify({ thumbnail_url: publicUrl, prompt: finalPrompt, hook, brand }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e: any) {
    console.error("thumbnail error", e);
    const msg = e.message || "Unknown error";
    const status = msg === "RATE_LIMIT" ? 429 : msg === "PAYMENT_REQUIRED" ? 402 : 500;
    return new Response(JSON.stringify({ error: msg }), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
