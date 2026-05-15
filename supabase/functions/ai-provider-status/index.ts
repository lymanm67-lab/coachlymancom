import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

type Provider =
  | "openai"
  | "anthropic"
  | "elevenlabs"
  | "perplexity"
  | "fal"
  | "heygen"
  | "replicate"
  | "hedra"
  | "manus"
  | "gamma";

const PROVIDERS: Provider[] = [
  "openai",
  "anthropic",
  "elevenlabs",
  "perplexity",
  "fal",
  "heygen",
  "replicate",
  "hedra",
  "manus",
  "gamma",
];

const SECRET_NAMES: Record<Provider, string> = {
  openai: "OPENAI_API_KEY",
  anthropic: "ANTHROPIC_API_KEY",
  elevenlabs: "ELEVENLABS_API_KEY",
  perplexity: "PERPLEXITY_API_KEY",
  fal: "FAL_KEY",
  heygen: "HEYGEN_API_KEY",
  replicate: "REPLICATE_API_TOKEN",
  hedra: "HEDRA_API_KEY",
  manus: "MANUS_API_KEY",
  gamma: "GAMMA_API_KEY",
};

async function pingProvider(
  provider: Provider,
  key: string,
): Promise<{ ok: boolean; error?: string }> {
  try {
    let resp: Response;
    switch (provider) {
      case "openai":
        resp = await fetch("https://api.openai.com/v1/models", {
          headers: { Authorization: `Bearer ${key}` },
        });
        break;
      case "anthropic":
        resp = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "x-api-key": key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
          },
          body: JSON.stringify({
            model: "claude-haiku-4-5",
            max_tokens: 1,
            messages: [{ role: "user", content: "hi" }],
          }),
        });
        break;
      case "elevenlabs":
        resp = await fetch("https://api.elevenlabs.io/v1/voices", {
          headers: { "xi-api-key": key },
        });
        break;
      case "perplexity":
        resp = await fetch("https://api.perplexity.ai/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            model: "sonar",
            messages: [{ role: "user", content: "hi" }],
            max_tokens: 1,
          }),
        });
        break;
      case "fal":
        // Status endpoint for a non-existent request: 404 means key was accepted, 401 means bad key.
        // Avoids the deprecated /applications endpoint that redirect-loops.
        resp = await fetch(
          "https://queue.fal.run/fal-ai/fast-sdxl/requests/00000000-0000-0000-0000-000000000000/status",
          { headers: { Authorization: `Key ${key}` }, redirect: "manual" },
        );
        if (resp.status === 404) return { ok: true };
        break;
      case "heygen":
        resp = await fetch("https://api.heygen.com/v2/voices", {
          headers: { "x-api-key": key },
        });
        break;
      case "replicate":
        resp = await fetch("https://api.replicate.com/v1/account", {
          headers: { Authorization: `Token ${key}` },
        });
        break;
      case "hedra":
        resp = await fetch("https://api.hedra.com/web-app/public/voices", {
          headers: { "X-API-Key": key },
        });
        break;
      case "manus":
        // POST with empty body: 400 = key valid (missing fields), 401/403 = bad key.
        resp = await fetch("https://api.manus.ai/v2/task.create", {
          method: "POST",
          headers: {
            "x-manus-api-key": key,
            "Content-Type": "application/json",
          },
          body: "{}",
        });
        if (resp.status === 400) return { ok: true };
        break;
      case "gamma":
        // GET a non-existent generation: 404 = key valid, 401/403 = bad key.
        // Gamma generation IDs only allow letters and numbers.
        resp = await fetch(
          "https://api.gamma.app/v1.0/generations/00000000000000000000000000000000",
          { headers: { "X-API-KEY": key } },
        );
        if (resp.status === 404) return { ok: true };
        break;
    }
    if (resp.ok) return { ok: true };
    const text = await resp.text().catch(() => "");
    return { ok: false, error: `HTTP ${resp.status}: ${text.slice(0, 200)}` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabaseAuth = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const token = authHeader.replace("Bearer ", "");
    const { data: claims, error: claimsErr } = await supabaseAuth.auth.getClaims(token);
    if (claimsErr || !claims?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claims.claims.sub;

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: roleRow } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const requested: Provider[] = Array.isArray(body.providers) && body.providers.length
      ? body.providers.filter((p: string) => PROVIDERS.includes(p as Provider))
      : PROVIDERS;

    const results: Record<string, {
      configured: boolean;
      status: "ok" | "fail" | "untested";
      error: string | null;
      tested_at: string;
    }> = {};

    for (const provider of requested) {
      const secret = Deno.env.get(SECRET_NAMES[provider]);
      const tested_at = new Date().toISOString();
      if (!secret) {
        results[provider] = {
          configured: false,
          status: "fail",
          error: `Missing secret ${SECRET_NAMES[provider]}`,
          tested_at,
        };
      } else {
        const r = await pingProvider(provider, secret);
        results[provider] = {
          configured: true,
          status: r.ok ? "ok" : "fail",
          error: r.error ?? null,
          tested_at,
        };
      }

      await admin
        .from("ai_provider_settings")
        .update({
          last_status: results[provider].status,
          last_error: results[provider].error,
          last_tested_at: tested_at,
        })
        .eq("provider", provider);
    }

    return new Response(JSON.stringify({ results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-provider-status error", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
