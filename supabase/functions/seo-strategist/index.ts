// SEO Strategist — Perplexity sonar-pro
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
    if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

    const supa = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: userData, error: uerr } = await supa.auth.getUser();
    if (uerr || !userData?.user) return json({ error: "Unauthorized" }, 401);

    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    if (!PERPLEXITY_API_KEY) return json({ error: "PERPLEXITY_API_KEY not configured" }, 500);

    const { inputs, run_id } = await req.json();
    const topic = String(inputs?.topic ?? "").trim();
    const audience = String(inputs?.audience ?? "").trim();
    const intent = String(inputs?.intent ?? "informational").trim();
    if (!topic) return json({ error: "topic required" }, 400);

    const userMessage = `Topic: ${topic}\nAudience: ${audience || "small-business founders"}\nSearch intent: ${intent}\n\nReturn: (1) 10 high-opportunity keywords with rough monthly volume estimates, (2) top 5 ranking competitors and their angle, (3) SERP gaps to exploit, (4) a content brief for a 1,500-word article (H1, H2 outline, target keywords, internal link ideas).`;

    const resp = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${PERPLEXITY_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "sonar-pro",
        messages: [
          { role: "system", content: "You are a senior SEO strategist. Be precise, cite sources, and produce build-ready briefs." },
          { role: "user", content: userMessage },
        ],
        search_recency_filter: "month",
      }),
    });

    if (!resp.ok) {
      const t = await resp.text();
      console.error("Perplexity error", resp.status, t);
      return json({ error: `Perplexity error (${resp.status})` }, 502);
    }

    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content ?? "";
    const citations: string[] = data?.citations ?? [];
    const parsed = { strategy: content, sources: citations };

    if (run_id) {
      const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      await admin.from("worker_runs").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", run_id);
      await admin.from("worker_outputs").insert({ worker_run_id: run_id, fields_json: parsed });
    }

    return json(parsed);
  } catch (e) {
    console.error("seo-strategist error", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
