// Deep Thinker — Anthropic Claude-powered deep reasoning
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401);
    }

    const supa = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: userData, error: uerr } = await supa.auth.getUser();
    if (uerr || !userData?.user) return json({ error: "Unauthorized" }, 401);

    const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");
    if (!ANTHROPIC_API_KEY) return json({ error: "ANTHROPIC_API_KEY not configured" }, 500);

    const { inputs, run_id } = await req.json();
    const problem = String(inputs?.problem ?? "").trim();
    const context = String(inputs?.context ?? "").trim();
    if (!problem) return json({ error: "problem required" }, 400);

    const userMessage = [
      `Problem to think through deeply: ${problem}`,
      context ? `\nContext: ${context}` : "",
      `\nWalk through the problem step by step. Surface hidden assumptions, weigh trade-offs, and end with a clear recommendation and the strongest counter-argument to it.`,
    ].join("");

    const resp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-5",
        max_tokens: 2048,
        system:
          "You are a deep-reasoning strategic thinking partner for entrepreneurs and founders. Be rigorous, surface assumptions, and prefer clarity over cleverness.",
        messages: [{ role: "user", content: userMessage }],
      }),
    });

    if (!resp.ok) {
      const t = await resp.text();
      console.error("Anthropic error", resp.status, t);
      return json({ error: `Claude error (${resp.status})` }, 502);
    }

    const data = await resp.json();
    const content = (data?.content ?? [])
      .filter((b: any) => b?.type === "text")
      .map((b: any) => b.text)
      .join("\n\n");

    const parsed = {
      analysis: content,
    };

    if (run_id) {
      const admin = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      );
      await admin.from("worker_runs").update({
        status: "completed",
        completed_at: new Date().toISOString(),
      }).eq("id", run_id);
      await admin.from("worker_outputs").insert({
        worker_run_id: run_id,
        fields_json: parsed,
      });
    }

    return json(parsed);
  } catch (e) {
    console.error("deep-thinker error", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
