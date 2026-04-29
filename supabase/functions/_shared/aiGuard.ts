// Shared AI cost-control helper: quota check, 24h response cache, usage logging.
// Use from any edge function that calls the Lovable AI Gateway.
//
// Usage (non-streaming):
//   const guard = await createAIGuard({ req, functionName: "coach-chat", model: "google/gemini-3-flash-preview" });
//   if (guard.quotaExceeded) return guard.quotaResponse!;
//   const cached = await guard.getCached(messages);
//   if (cached) return guard.cachedResponse(cached);
//   const data = await callAI(messages);
//   await guard.saveCache(messages, data);
//   await guard.logUsage(false);
//   return new Response(JSON.stringify(data), ...);
//
// Usage (streaming): Cache is skipped for streams. Just do quota + log:
//   if (guard.quotaExceeded) return guard.quotaResponse!;
//   await guard.logUsage(false);
//   return streamResponse;

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

export const DAILY_AI_QUOTA = 100;
const CACHE_TTL_HOURS = 24;

async function sha256(text: string): Promise<string> {
  const buf = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export interface AIGuardOptions {
  req: Request;
  functionName: string;
  model: string;
  /** Allow anonymous (unauthenticated) calls. Defaults true. Anonymous calls still cache but don't count toward quota. */
  allowAnon?: boolean;
}

export interface AIGuard {
  supabase: SupabaseClient;
  userId: string | null;
  functionName: string;
  model: string;
  quotaExceeded: boolean;
  quotaResponse: Response | null;
  /** Look up a cached response. Returns null if miss. */
  getCached(payload: unknown): Promise<unknown | null>;
  /** Store a response in cache for 24h. */
  saveCache(payload: unknown, response: unknown): Promise<void>;
  /** Log a usage event. cacheHit=true means it didn't count against the model. */
  logUsage(cacheHit: boolean): Promise<void>;
  /** Helper to wrap a cached payload as an HTTP response. */
  cachedResponse(payload: unknown): Response;
}

export async function createAIGuard(opts: AIGuardOptions): Promise<AIGuard> {
  const { req, functionName, model, allowAnon = true } = opts;

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

  // Resolve user from JWT (best-effort).
  let userId: string | null = null;
  const auth = req.headers.get("authorization") ?? req.headers.get("Authorization");
  if (auth?.startsWith("Bearer ")) {
    try {
      const { data } = await supabase.auth.getUser(auth.replace("Bearer ", ""));
      userId = data.user?.id ?? null;
    } catch {
      // ignore
    }
  }

  // Quota check (only meaningful for authed users).
  let quotaExceeded = false;
  let quotaResponse: Response | null = null;
  if (userId) {
    const { data: used } = await supabase.rpc("get_daily_ai_usage", { _user_id: userId });
    if (typeof used === "number" && used >= DAILY_AI_QUOTA) {
      quotaExceeded = true;
      quotaResponse = new Response(
        JSON.stringify({
          error: `Daily AI limit reached (${DAILY_AI_QUOTA} calls). Resets at 00:00 UTC.`,
          quotaExceeded: true,
        }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
  } else if (!allowAnon) {
    quotaExceeded = true;
    quotaResponse = new Response(
      JSON.stringify({ error: "Authentication required" }),
      { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  const guard: AIGuard = {
    supabase,
    userId,
    functionName,
    model,
    quotaExceeded,
    quotaResponse,

    async getCached(payload) {
      try {
        const key = await sha256(`${functionName}:${model}:${JSON.stringify(payload)}`);
        const { data } = await supabase
          .from("ai_response_cache")
          .select("response, id, hit_count")
          .eq("cache_key", key)
          .gt("expires_at", new Date().toISOString())
          .maybeSingle();
        if (!data) return null;
        // bump hit count async; don't block response
        supabase
          .from("ai_response_cache")
          .update({ hit_count: (data.hit_count ?? 0) + 1 })
          .eq("id", data.id)
          .then(() => {});
        return data.response;
      } catch (e) {
        console.error(`[aiGuard:${functionName}] cache read failed`, e);
        return null;
      }
    },

    async saveCache(payload, response) {
      try {
        const key = await sha256(`${functionName}:${model}:${JSON.stringify(payload)}`);
        const expires = new Date(Date.now() + CACHE_TTL_HOURS * 3600 * 1000).toISOString();
        await supabase.from("ai_response_cache").upsert(
          {
            cache_key: key,
            function_name: functionName,
            model,
            response,
            expires_at: expires,
            hit_count: 0,
          },
          { onConflict: "cache_key" },
        );
      } catch (e) {
        console.error(`[aiGuard:${functionName}] cache write failed`, e);
      }
    },

    async logUsage(cacheHit) {
      try {
        await supabase.from("ai_usage_log").insert({
          user_id: userId,
          function_name: functionName,
          model,
          usage_date: new Date().toISOString().slice(0, 10),
          call_count: 1,
          cache_hit: cacheHit,
        });
      } catch (e) {
        console.error(`[aiGuard:${functionName}] usage log failed`, e);
      }
    },

    cachedResponse(payload) {
      return new Response(JSON.stringify(payload), {
        headers: { ...corsHeaders, "Content-Type": "application/json", "X-AI-Cache": "HIT" },
      });
    },
  };

  return guard;
}

/** Cap chat history to the last N user/assistant turns (system messages always kept). */
export function capHistory<T extends { role: string }>(messages: T[], maxTurns = 10): T[] {
  const system = messages.filter((m) => m.role === "system");
  const turns = messages.filter((m) => m.role !== "system");
  return [...system, ...turns.slice(-maxTurns)];
}
