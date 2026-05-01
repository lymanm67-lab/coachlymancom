import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const APOLLO = Deno.env.get("APOLLO_API_KEY");
  const PPLX = Deno.env.get("PERPLEXITY_API_KEY");

  // Apollo test
  const aRes = await fetch("https://api.apollo.io/v1/people/match", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Api-Key": APOLLO!, "Cache-Control": "no-cache" },
    body: JSON.stringify({ first_name: "Marielvic", last_name: "Encarnacion", organization_name: "Resolution Group, Inc.", reveal_personal_emails: false }),
  });
  const aJson = await aRes.json();

  // Perplexity test
  const pRes = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${PPLX}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "sonar-pro",
      messages: [
        { role: "system", content: "Return only an email or NONE." },
        { role: "user", content: "Find the work email for Pauli Escobedo, Director Global Diversity Equity & Inclusion at Cook, Inc. (Cook Medical) in Bloomington Indiana. Return only the email or NONE." }
      ],
      max_tokens: 100, temperature: 0,
    }),
  });
  const pJson = await pRes.json();

  return new Response(JSON.stringify({
    apollo: { status: aRes.status, body: aJson },
    perplexity: { status: pRes.status, content: pJson?.choices?.[0]?.message?.content, error: pJson?.error },
  }, null, 2), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
