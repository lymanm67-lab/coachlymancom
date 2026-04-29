import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const HUNTER_FREE_LIMIT = 25;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const HUNTER_API_KEY = Deno.env.get("HUNTER_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!HUNTER_API_KEY) {
      return new Response(JSON.stringify({ error: "HUNTER_API_KEY not configured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Invalid auth" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userData.user.id;

    const { data: roleData } = await supabase
      .from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
    if (!roleData) {
      return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { first_name, last_name, domain, company, result_id } = await req.json();
    if (!domain && !company) {
      return new Response(JSON.stringify({ error: "domain or company required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!first_name || !last_name) {
      return new Response(JSON.stringify({ error: "first_name and last_name required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const periodMonth = new Date().toISOString().slice(0, 7) + "-01";
    const { data: credits } = await supabase
      .from("prospect_api_credits")
      .select("*")
      .eq("user_id", userId)
      .eq("provider", "hunter")
      .eq("period_month", periodMonth)
      .maybeSingle();

    const used = credits?.credits_used ?? 0;
    if (used >= HUNTER_FREE_LIMIT) {
      return new Response(JSON.stringify({ error: "Hunter monthly free limit reached (25)", used, limit: HUNTER_FREE_LIMIT }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const params = new URLSearchParams({
      first_name,
      last_name,
      api_key: HUNTER_API_KEY,
    });
    if (domain) params.set("domain", domain);
    else if (company) params.set("company", company);

    const hunterRes = await fetch(`https://api.hunter.io/v2/email-finder?${params}`);
    if (!hunterRes.ok) {
      const errText = await hunterRes.text();
      return new Response(JSON.stringify({ error: `Hunter API error: ${hunterRes.status}`, detail: errText }), {
        status: hunterRes.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const hunterData = await hunterRes.json();
    const found = hunterData.data ?? {};

    let email: string | null = found.email ?? null;
    let emailStatus: string = found.verification?.status === "valid"
      ? "verified"
      : (found.verification?.status ?? "unverified");
    let source = "apollo+hunter";
    let perplexityCitations: string[] | null = null;
    let perplexityUsed = false;

    // Fallback: Perplexity if Hunter returned no email OR unknown/unverifiable
    const hunterFailed = !email || emailStatus === "unknown" || emailStatus === "unverified";
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    if (hunterFailed && PERPLEXITY_API_KEY) {
      try {
        const target = domain || company;
        const pxRes = await fetch("https://api.perplexity.ai/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${PERPLEXITY_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "sonar",
            messages: [
              { role: "system", content: "You find verified work emails from public sources (staff directories, press releases, conference bios). Output ONLY in this exact format with no extra prose:\nEMAIL: <email or NONE>\nCONFIDENCE: <high|medium|low>\nSOURCE: <url>" },
              { role: "user", content: `Find the work email for ${first_name} ${last_name} at ${target}. Only return an email you can cite from a public source.` },
            ],
            temperature: 0,
          }),
        });
        if (pxRes.ok) {
          const pxJson = await pxRes.json();
          const content: string = pxJson.choices?.[0]?.message?.content ?? "";
          perplexityCitations = pxJson.citations ?? null;
          const emailMatch = content.match(/EMAIL:\s*([^\s]+@[^\s]+)/i);
          const confMatch = content.match(/CONFIDENCE:\s*(high|medium|low)/i);
          if (emailMatch && emailMatch[1].toUpperCase() !== "NONE") {
            email = emailMatch[1].trim().replace(/[.,;]$/, "");
            emailStatus = `unverified-perplexity-${(confMatch?.[1] ?? "low").toLowerCase()}`;
            source = "apollo+perplexity";
            perplexityUsed = true;
          }
        } else {
          console.warn("Perplexity fallback failed", pxRes.status, await pxRes.text());
        }
      } catch (pxErr) {
        console.error("Perplexity fallback error", pxErr);
      }
    }

    // Update result if result_id provided
    if (result_id && email) {
      await supabase.from("prospect_results")
        .update({ email, email_status: emailStatus, source })
        .eq("id", result_id)
        .eq("user_id", userId);
    }

    await supabase.from("prospect_api_credits").upsert({
      user_id: userId,
      provider: "hunter",
      period_month: periodMonth,
      credits_used: used + 1,
      credits_limit: HUNTER_FREE_LIMIT,
    }, { onConflict: "user_id,provider,period_month" });

    return new Response(JSON.stringify({
      email,
      email_status: emailStatus,
      source,
      score: found.score,
      verification: found.verification,
      sources: found.sources,
      perplexity_used: perplexityUsed,
      perplexity_citations: perplexityCitations,
      credits_used: used + 1,
      credits_limit: HUNTER_FREE_LIMIT,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("prospect-find-email error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
