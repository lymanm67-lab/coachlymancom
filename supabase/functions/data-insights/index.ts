// Data Insights Analyst — Gemini 2.5 Pro via Lovable AI Gateway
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

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) return json({ error: "LOVABLE_API_KEY not configured" }, 500);

    const { inputs, run_id } = await req.json();
    const dataset = String(inputs?.dataset ?? "").trim();
    const question = String(inputs?.question ?? "").trim();
    if (!dataset) return json({ error: "dataset required" }, 400);

    const sys = "You are a senior data analyst for founders. Read the data, find the signal, and explain it in plain language. Return: (1) Top 3 findings, (2) one chart description that would make the insight obvious, (3) 3 recommended actions ranked by ROI.";
    const user = `Data (CSV, JSON, or notes):\n${dataset}\n\nQuestion: ${question || "What should I do with this data?"}`;

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro",
        messages: [{ role: "system", content: sys }, { role: "user", content: user }],
      }),
    });

    if (!resp.ok) {
      if (resp.status === 429) return json({ error: "Rate limits exceeded, please try again later." }, 429);
      if (resp.status === 402) return json({ error: "Payment required. Add funds to your Lovable AI workspace." }, 402);
      const t = await resp.text();
      console.error("gateway error", resp.status, t);
      return json({ error: "AI gateway error" }, 502);
    }

    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content ?? "";
    const parsed = { insights: content };

    if (run_id) {
      const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      await admin.from("worker_runs").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", run_id);
      await admin.from("worker_outputs").insert({ worker_run_id: run_id, fields_json: parsed });
    }

    return json(parsed);
  } catch (e) {
    console.error("data-insights error", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
