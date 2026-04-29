// LinkedIn enrichment for a prospect:
// - Uses Perplexity to fetch current LinkedIn headline + 2–3 recent post snippets
// - Uses Lovable AI to generate a 1-sentence personalization line
// - Caches the Perplexity result for 14 days in ai_response_cache
// - Persists to prospect_results: linkedin_headline, linkedin_recent_posts, personalization_snippet, linkedin_enriched_at

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { createAIGuard } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Body {
  result_id: string;
  full_name?: string;
  first_name?: string;
  last_name?: string;
  title?: string;
  company?: string;
  linkedin_url?: string;
}

interface PerplexityFindings {
  headline: string | null;
  recent_posts: { snippet: string; topic?: string }[];
  about?: string | null;
}

const CACHE_TTL_DAYS = 14;

async function hashKey(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function callPerplexity(prompt: string, apiKey: string): Promise<string> {
  const r = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "sonar",
      messages: [
        { role: "system", content: "You are a concise B2B research assistant. Reply with valid JSON only — no prose, no code fences." },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
      max_tokens: 700,
    }),
  });
  if (!r.ok) throw new Error(`Perplexity ${r.status}: ${await r.text()}`);
  const j = await r.json();
  return j?.choices?.[0]?.message?.content ?? "{}";
}

function parseJsonLoose<T>(raw: string, fallback: T): T {
  try {
    const __guard = await createAIGuard({ req, functionName: "prospect-enrich-linkedin", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/, "").replace(/```$/, "").trim();
    return JSON.parse(cleaned) as T;
  } catch {
    const m = raw.match(/\{[\s\S]*\}/);
    if (m) {
      try { return JSON.parse(m[0]) as T; } catch { /* ignore */ }
    }
    return fallback;
  }
}

async function callLovableAI(prompt: string, apiKey: string): Promise<string> {
  const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: "You write hyper-personalized cold-email opening lines. Output a single sentence, max 30 words, no quotes, no preamble." },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!r.ok) throw new Error(`Lovable AI ${r.status}: ${await r.text()}`);
  const j = await r.json();
  return (j?.choices?.[0]?.message?.content ?? "").trim();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const PPLX = Deno.env.get("PERPLEXITY_API_KEY");
    const LOVABLE_AI = Deno.env.get("LOVABLE_API_KEY");
    if (!PPLX) throw new Error("PERPLEXITY_API_KEY not configured");
    if (!LOVABLE_AI) throw new Error("LOVABLE_API_KEY not configured");

    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const body = (await req.json()) as Body;
    if (!body.result_id) throw new Error("result_id is required");

    const fullName = body.full_name || [body.first_name, body.last_name].filter(Boolean).join(" ");
    if (!fullName) throw new Error("Missing full name");
    if (!body.company) throw new Error("Missing company");

    // Cache key based on identity (not result_id) so the same person across searches reuses the lookup
    const cacheKeyRaw = JSON.stringify({
      fn: "prospect-enrich-linkedin",
      name: fullName.toLowerCase(),
      company: body.company.toLowerCase(),
      li: (body.linkedin_url || "").toLowerCase(),
    });
    const cacheKey = await hashKey(cacheKeyRaw);

    let findings: PerplexityFindings | null = null;
    let cached = false;

    const { data: cacheHit } = await supabase
      .from("ai_response_cache")
      .select("response, expires_at")
      .eq("cache_key", cacheKey)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    if (cacheHit?.response) {
      findings = cacheHit.response as PerplexityFindings;
      cached = true;
      await supabase.from("ai_response_cache").update({ hit_count: 1 }).eq("cache_key", cacheKey);
    } else {
      const prompt = `Research this person on LinkedIn and return a JSON object with this exact shape:
{
  "headline": "their current LinkedIn headline (string or null)",
  "about": "1-2 sentence summary of their LinkedIn About / bio (string or null)",
  "recent_posts": [
    { "snippet": "first 1-2 sentences of a recent post or activity", "topic": "short topic label" }
  ]
}

Person: ${fullName}
Title: ${body.title ?? "unknown"}
Company: ${body.company}
${body.linkedin_url ? `LinkedIn: ${body.linkedin_url}` : ""}

Rules:
- Find their LinkedIn presence and any recent (last 90 days) posts, comments, articles, or activity
- Return up to 3 recent_posts; empty array if none found
- If you cannot confirm the person, return { "headline": null, "about": null, "recent_posts": [] }
- Never fabricate posts; only include items you can verify
- Output JSON only, no prose, no code fences`;

      const raw = await callPerplexity(prompt, PPLX);
      findings = parseJsonLoose<PerplexityFindings>(raw, { headline: null, recent_posts: [], about: null });

      // Normalize
      findings.recent_posts = (findings.recent_posts ?? []).slice(0, 3).filter((p) => p?.snippet);

      const expiresAt = new Date(Date.now() + CACHE_TTL_DAYS * 86400_000).toISOString();
      await supabase.from("ai_response_cache").upsert({
        cache_key: cacheKey,
        function_name: "prospect-enrich-linkedin",
        model: "sonar",
        response: findings,
        expires_at: expiresAt,
      }, { onConflict: "cache_key" });
    }

    // Generate personalization snippet (only if we have something useful)
    let snippet = "";
    const hasContent = findings?.headline || findings?.about || (findings?.recent_posts?.length ?? 0) > 0;
    if (hasContent) {
      const recentPostsText = (findings!.recent_posts ?? [])
        .map((p, i) => `${i + 1}. [${p.topic ?? "post"}] ${p.snippet}`)
        .join("\n") || "(none)";

      const persPrompt = `Write ONE cold-email opener (max 30 words) that references something specific from this person's LinkedIn. Be warm, specific, and never sycophantic. No "I came across…" clichés. No quotes around the output.

Name: ${fullName}
Role: ${body.title ?? "n/a"} at ${body.company}
LinkedIn headline: ${findings!.headline ?? "n/a"}
About: ${findings!.about ?? "n/a"}
Recent posts:
${recentPostsText}`;

      try {
        snippet = await callLovableAI(persPrompt, LOVABLE_AI);
      } catch (e) {
        console.error("Personalization generation failed", e);
        snippet = "";
      }
    }

    // Persist to prospect_results
    const updatePayload = {
      linkedin_headline: findings?.headline ?? null,
      linkedin_recent_posts: findings?.recent_posts ?? [],
      personalization_snippet: snippet || null,
      linkedin_enriched_at: new Date().toISOString(),
    };

    const { error: upErr } = await supabase
      .from("prospect_results")
      .update(updatePayload)
      .eq("id", body.result_id)
      .eq("user_id", user.id);
    if (upErr) console.error("Update error", upErr);

    // Log usage
    await supabase.from("ai_usage_log").insert({
      user_id: user.id,
      function_name: "prospect-enrich-linkedin",
      model: "sonar+gemini-flash",
      cache_hit: cached,
      call_count: 1,
    });

    return new Response(
      JSON.stringify({
        result_id: body.result_id,
        cached,
        linkedin_headline: updatePayload.linkedin_headline,
        linkedin_recent_posts: updatePayload.linkedin_recent_posts,
        personalization_snippet: updatePayload.personalization_snippet,
        about: findings?.about ?? null,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("prospect-enrich-linkedin error", e);
    const msg = e instanceof Error ? e.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
