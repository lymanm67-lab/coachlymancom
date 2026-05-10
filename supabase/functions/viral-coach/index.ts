// @ts-nocheck
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const DAILY_QUOTA = 20;
const FN_NAME = "viral-coach";

async function sha256(s: string) {
  const data = new TextEncoder().encode(s);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const LOVABLE_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_KEY) throw new Error("LOVABLE_API_KEY missing");

    const auth = req.headers.get("Authorization") || "";
    const token = auth.replace("Bearer ", "");
    if (!token) return json({ error: "unauthorized" }, 401);

    const userClient = createClient(SUPABASE_URL, SERVICE_KEY, {
      global: { headers: { Authorization: auth } },
    });
    const { data: userData } = await userClient.auth.getUser(token);
    const user = userData?.user;
    if (!user) return json({ error: "unauthorized" }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);

    const body = await req.json();
    const { platform, goal, video_url, thumbnail_url, script_text } = body || {};
    if (!platform || !goal) return json({ error: "platform and goal required" }, 400);
    if (!video_url && !thumbnail_url && !script_text) {
      return json({ error: "Provide a video URL, thumbnail URL, or script text." }, 400);
    }

    // Quota
    const { data: usage } = await admin.rpc("get_daily_ai_usage", { _user_id: user.id });
    if ((usage ?? 0) >= DAILY_QUOTA) {
      return json({ error: `Daily quota reached (${DAILY_QUOTA}). Try again tomorrow.` }, 429);
    }

    // Cache
    const cacheInput = JSON.stringify({ platform, goal, video_url, thumbnail_url, script_text });
    const cacheKey = `${FN_NAME}:${await sha256(cacheInput)}`;
    const { data: cached } = await admin
      .from("ai_response_cache")
      .select("response, id, hit_count")
      .eq("cache_key", cacheKey)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    if (cached) {
      await admin.from("ai_response_cache").update({ hit_count: (cached.hit_count ?? 0) + 1 }).eq("id", cached.id);
      await admin.from("ai_usage_log").insert({ user_id: user.id, function_name: FN_NAME, model: "cache", cache_hit: true });
      await admin.from("viral_coach_runs").insert({
        user_id: user.id, platform, goal,
        input_script: script_text ?? null,
        input_thumbnail_url: thumbnail_url ?? null,
        input_video_url: video_url ?? null,
        result: cached.response, cache_hit: true,
      });
      return json({ result: cached.response, cached: true });
    }

    // Build messages
    const userParts: Array<Record<string, unknown>> = [];
    let prompt = `You are a viral short-form video coach. Critique this draft for ${platform} with the goal: ${goal}.\n`;
    if (script_text) prompt += `\nSCRIPT/CAPTION:\n${script_text.slice(0, 6000)}\n`;
    if (video_url) prompt += `\nVIDEO URL: ${video_url}\n`;
    if (thumbnail_url) prompt += `\nTHUMBNAIL URL: ${thumbnail_url}\n`;
    prompt += `\nReturn structured feedback via the critique_reel tool. Be brutally honest, specific, and actionable.`;

    userParts.push({ type: "text", text: prompt });
    if (thumbnail_url) userParts.push({ type: "image_url", image_url: { url: thumbnail_url } });

    const tools = [{
      type: "function",
      function: {
        name: "critique_reel",
        description: "Return structured viral critique",
        parameters: {
          type: "object",
          properties: {
            hook_score: { type: "number", description: "0-10" },
            retention_risk_seconds: { type: "number", description: "Approx second viewers likely drop off" },
            caption_critique: { type: "string" },
            cta_strength: { type: "string", enum: ["weak", "okay", "strong"] },
            top_3_fixes: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 3 },
            rewritten_hook: { type: "string", description: "A stronger first 3 seconds" },
            predicted_performance: { type: "string", enum: ["low", "medium", "high"] },
            why: { type: "string", description: "One-sentence rationale for the prediction" },
          },
          required: ["hook_score","retention_risk_seconds","caption_critique","cta_strength","top_3_fixes","rewritten_hook","predicted_performance","why"],
          additionalProperties: false,
        },
      },
    }];

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${LOVABLE_KEY}` },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a world-class viral short-form content coach. Be specific, honest, no fluff." },
          { role: "user", content: userParts },
        ],
        tools,
        tool_choice: { type: "function", function: { name: "critique_reel" } },
      }),
    });

    if (aiResp.status === 429) return json({ error: "AI rate limit, try again shortly." }, 429);
    if (aiResp.status === 402) return json({ error: "AI credits exhausted. Add funds in workspace usage." }, 402);
    if (!aiResp.ok) {
      const txt = await aiResp.text();
      console.error("AI error", aiResp.status, txt);
      return json({ error: "AI gateway error" }, 500);
    }

    const aiJson = await aiResp.json();
    const call = aiJson.choices?.[0]?.message?.tool_calls?.[0];
    if (!call?.function?.arguments) return json({ error: "No critique returned" }, 500);
    let result: unknown;
    try { result = JSON.parse(call.function.arguments); } catch { return json({ error: "Bad JSON from model" }, 500); }

    // Cache + log
    await admin.from("ai_response_cache").insert({ cache_key: cacheKey, function_name: FN_NAME, model: "google/gemini-3-flash-preview", response: result });
    await admin.from("ai_usage_log").insert({ user_id: user.id, function_name: FN_NAME, model: "google/gemini-3-flash-preview", cache_hit: false });
    await admin.from("viral_coach_runs").insert({
      user_id: user.id, platform, goal,
      input_script: script_text ?? null,
      input_thumbnail_url: thumbnail_url ?? null,
      input_video_url: video_url ?? null,
      result, cache_hit: false,
    });

    return json({ result, cached: false });
  } catch (e) {
    console.error("viral-coach error", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
