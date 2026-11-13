import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createAIGuard } from "../_shared/aiGuard.ts";
import { safeChat } from "../_shared/anonLimit.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Provider = "lovable" | "openai" | "perplexity" | "manus";

interface Body {
  provider: Provider;
  model?: string;
  messages: { role: "system" | "user" | "assistant"; content: string }[];
  system?: string;
  stream?: boolean;
  // Perplexity extras
  search_recency_filter?: "day" | "week" | "month" | "year";
  search_domain_filter?: string[];
  return_citations?: boolean;
}

const ENDPOINTS: Record<Provider, string> = {
  lovable: "https://ai.gateway.lovable.dev/v1/chat/completions",
  openai: "https://api.openai.com/v1/chat/completions",
  perplexity: "https://api.perplexity.ai/chat/completions",
  manus: "https://api.manus.im/v1/chat/completions",
};

const DEFAULT_MODELS: Record<Provider, string> = {
  lovable: "google/gemini-3-flash-preview",
  openai: "gpt-4o-mini",
  perplexity: "sonar",
  manus: "manus-1",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const body = (await req.json()) as Body;
    const provider = body.provider || "lovable";
    const model = body.model || DEFAULT_MODELS[provider];
    const stream = body.stream !== false;

    const guard = await createAIGuard({ req, functionName: `ai-router:${provider}`, model });
    if (guard.quotaExceeded) return guard.quotaResponse!;
    await guard.logUsage(false);

    const keyName =
      provider === "openai" ? "OPENAI_API_KEY" :
      provider === "perplexity" ? "PERPLEXITY_API_KEY" :
      provider === "manus" ? "MANUS_API_KEY" :
      "LOVABLE_API_KEY";
    const apiKey = Deno.env.get(keyName);
    if (!apiKey) throw new Error(`${keyName} is not configured`);

    // Only the signed-in admin's own system text is used; chat turns can't add more instructions.
    const turns = safeChat(body.messages, 16000);
    const messages = typeof body.system === "string" && body.system.trim()
      ? [{ role: "system" as const, content: body.system.slice(0, 8000) }, ...turns]
      : turns;

    const payload: Record<string, unknown> = { model, messages, stream };

    if (provider === "perplexity") {
      if (body.search_recency_filter) payload.search_recency_filter = body.search_recency_filter;
      if (body.search_domain_filter) payload.search_domain_filter = body.search_domain_filter;
      if (body.return_citations !== false) payload.return_citations = true;
    }

    const upstream = await fetch(ENDPOINTS[provider], {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!upstream.ok) {
      const t = await upstream.text();
      console.error(`[ai-router:${provider}] ${upstream.status}`, t);
      const status = upstream.status === 429 ? 429 : upstream.status === 402 ? 402 : 500;
      const message =
        status === 429 ? `Rate limited by ${provider}. Try again shortly.` :
        status === 402 ? `${provider} credits/quota exhausted.` :
        `${provider} error: ${t.slice(0, 300)}`;
      return new Response(JSON.stringify({ error: message }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (stream) {
      return new Response(upstream.body, {
        headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
      });
    }
    const json = await upstream.json();
    return new Response(JSON.stringify(json), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-router error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
