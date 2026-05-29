// Shared AI router: one place for CORS, auth, quota, cache, and provider dispatch.
// Used by deep-thinker, research-analyst, funnel-architect, brand-voice-editor,
// seo-strategist, data-insights. Keeps each worker tiny and consistent.
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export function adminClient(): SupabaseClient {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

async function authenticate(req: Request): Promise<{ user: any; supa: SupabaseClient } | Response> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return jsonResponse({ error: "Unauthorized" }, 401);
  const supa = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data, error } = await supa.auth.getUser();
  if (error || !data?.user) return jsonResponse({ error: "Unauthorized" }, 401);
  return { user: data.user, supa };
}

// ---- Quota (100 non-cached calls / user / UTC day) ----
const DAILY_LIMIT = 100;
async function checkQuota(admin: SupabaseClient, userId: string): Promise<{ ok: boolean; used: number }> {
  try {
    const { data } = await admin.rpc("get_daily_ai_usage", { _user_id: userId });
    const used = Number(data ?? 0);
    return { ok: used < DAILY_LIMIT, used };
  } catch {
    return { ok: true, used: 0 };
  }
}

async function logUsage(admin: SupabaseClient, userId: string, fnName: string, model: string, cacheHit: boolean) {
  try {
    await admin.from("ai_usage_log").insert({
      user_id: userId,
      function_name: fnName,
      model,
      call_count: 1,
      cache_hit: cacheHit,
    });
  } catch (e) {
    console.warn("logUsage failed", e);
  }
}

// ---- Cache (SHA-256 keyed, 24h) ----
async function hashKey(fnName: string, inputs: unknown): Promise<string> {
  const text = `${fnName}|${JSON.stringify(inputs ?? {})}`;
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function getCached(admin: SupabaseClient, cacheKey: string): Promise<any | null> {
  try {
    const { data } = await admin
      .from("ai_response_cache")
      .select("response, expires_at")
      .eq("cache_key", cacheKey)
      .maybeSingle();
    if (!data) return null;
    if (new Date(data.expires_at).getTime() < Date.now()) return null;
    admin.from("ai_response_cache")
      .update({ hit_count: (data as any).hit_count != null ? (data as any).hit_count + 1 : 1 })
      .eq("cache_key", cacheKey)
      .then(() => {});
    return data.response;
  } catch {
    return null;
  }
}

async function setCached(admin: SupabaseClient, cacheKey: string, fnName: string, model: string, response: unknown) {
  try {
    await admin.from("ai_response_cache").upsert({
      cache_key: cacheKey,
      function_name: fnName,
      model,
      response,
    }, { onConflict: "cache_key" });
  } catch (e) {
    console.warn("setCached failed", e);
  }
}

// ---- Provider dispatch ----
export type Provider = "lovable" | "anthropic" | "perplexity";

async function callProvider(
  provider: Provider,
  model: string,
  system: string,
  userMessage: string,
  extra: { recency?: string; maxTokens?: number } = {},
): Promise<{ content: string; citations?: string[] }> {
  if (provider === "lovable") {
    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) throw providerErr(500, "LOVABLE_API_KEY not configured");
    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: system }, { role: "user", content: userMessage }],
      }),
    });
    if (!resp.ok) {
      if (resp.status === 429) throw providerErr(429, "Rate limits exceeded, please try again later.");
      if (resp.status === 402) throw providerErr(402, "Payment required. Add funds to your Lovable AI workspace.");
      console.error("lovable gateway error", resp.status, await resp.text());
      throw providerErr(502, "AI gateway error");
    }
    const data = await resp.json();
    return { content: data?.choices?.[0]?.message?.content ?? "" };
  }
  if (provider === "anthropic") {
    const key = Deno.env.get("ANTHROPIC_API_KEY");
    if (!key) throw providerErr(500, "ANTHROPIC_API_KEY not configured");
    const resp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        max_tokens: extra.maxTokens ?? 2048,
        system,
        messages: [{ role: "user", content: userMessage }],
      }),
    });
    if (!resp.ok) {
      console.error("anthropic error", resp.status, await resp.text());
      throw providerErr(502, `Claude error (${resp.status})`);
    }
    const data = await resp.json();
    const content = (data?.content ?? [])
      .filter((b: any) => b?.type === "text")
      .map((b: any) => b.text)
      .join("\n\n");
    return { content };
  }
  if (provider === "perplexity") {
    const key = Deno.env.get("PERPLEXITY_API_KEY");
    if (!key) throw providerErr(500, "PERPLEXITY_API_KEY not configured");
    const recency = ["day", "week", "month", "year"].includes(extra.recency ?? "")
      ? extra.recency
      : "month";
    const resp = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: system }, { role: "user", content: userMessage }],
        search_recency_filter: recency,
      }),
    });
    if (!resp.ok) {
      console.error("perplexity error", resp.status, await resp.text());
      throw providerErr(502, `Perplexity error (${resp.status})`);
    }
    const data = await resp.json();
    return {
      content: data?.choices?.[0]?.message?.content ?? "",
      citations: data?.citations ?? [],
    };
  }
  throw providerErr(500, `Unknown provider: ${provider}`);
}

function providerErr(status: number, message: string): Error & { status?: number } {
  const e = new Error(message) as Error & { status?: number };
  e.status = status;
  return e;
}

// ---- High-level worker handler ----
export interface WorkerConfig<TInputs> {
  fnName: string;
  provider: Provider;
  model: string;
  system: string;
  parseInputs: (inputs: any) => TInputs;
  buildPrompt: (parsed: TInputs) => string;
  formatOutput: (raw: { content: string; citations?: string[] }, parsed: TInputs) => Record<string, unknown>;
  recency?: string;
  maxTokens?: number;
}

export async function handleWorker<T>(req: Request, cfg: WorkerConfig<T>): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const authResult = await authenticate(req);
    if (authResult instanceof Response) return authResult;
    const { user } = authResult;

    const admin = adminClient();

    // Quota
    const quota = await checkQuota(admin, user.id);
    if (!quota.ok) {
      return jsonResponse({ error: `Daily AI quota reached (${quota.used}/${DAILY_LIMIT}). Try again tomorrow.` }, 429);
    }

    const { inputs, run_id } = await req.json().catch(() => ({ inputs: {}, run_id: null }));

    let parsed: T;
    try {
      parsed = cfg.parseInputs(inputs);
    } catch (e: any) {
      return jsonResponse({ error: e?.message ?? "Invalid input" }, 400);
    }

    const cacheKey = await hashKey(cfg.fnName, parsed);
    const cached = await getCached(admin, cacheKey);
    if (cached) {
      await logUsage(admin, user.id, cfg.fnName, cfg.model, true);
      if (run_id) {
        await admin.from("worker_runs").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", run_id);
        await admin.from("worker_outputs").insert({ worker_run_id: run_id, fields_json: cached });
      }
      return jsonResponse({ ...cached, _cached: true });
    }

    const userMessage = cfg.buildPrompt(parsed);
    let raw: { content: string; citations?: string[] };
    try {
      raw = await callProvider(cfg.provider, cfg.model, cfg.system, userMessage, {
        recency: cfg.recency,
        maxTokens: cfg.maxTokens,
      });
    } catch (e: any) {
      return jsonResponse({ error: e?.message ?? "Provider error" }, e?.status ?? 502);
    }

    const output = cfg.formatOutput(raw, parsed);

    await Promise.all([
      logUsage(admin, user.id, cfg.fnName, cfg.model, false),
      setCached(admin, cacheKey, cfg.fnName, cfg.model, output),
    ]);

    if (run_id) {
      await admin.from("worker_runs").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", run_id);
      await admin.from("worker_outputs").insert({ worker_run_id: run_id, fields_json: output });
    }

    return jsonResponse(output);
  } catch (e) {
    console.error(`[${cfg.fnName}] handler error`, e);
    return jsonResponse({ error: "An internal error occurred" }, 500);
  }
}
