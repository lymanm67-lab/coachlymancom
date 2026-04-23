import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const HUNTER_FREE_LIMIT = 25;
const NB_FREE_LIMIT = 1000;

type NBResult = "valid" | "invalid" | "disposable" | "catchall" | "unknown";

function nbToConfidence(result: NBResult, flags: string[] = []): number {
  if (result === "valid") return 95;
  if (result === "catchall") return 65;
  if (result === "unknown") return 45;
  if (result === "disposable") return 15;
  if (result === "invalid") return 5;
  return 30;
}

function nbToStatus(result: NBResult): string {
  if (result === "valid") return "verified_deliverable";
  if (result === "catchall") return "catchall";
  if (result === "disposable") return "disposable";
  if (result === "invalid") return "invalid";
  return "unverified";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const HUNTER_API_KEY = Deno.env.get("HUNTER_API_KEY");
    const NEVERBOUNCE_API_KEY = Deno.env.get("NEVERBOUNCE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!NEVERBOUNCE_API_KEY) {
      return new Response(JSON.stringify({ error: "NEVERBOUNCE_API_KEY not configured" }), {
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

    const body = await req.json();
    const { first_name, last_name, domain, company, result_id, existing_email } = body;

    if (!result_id) {
      return new Response(JSON.stringify({ error: "result_id required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const periodMonth = new Date().toISOString().slice(0, 7) + "-01";

    let email: string | null = existing_email ?? null;
    let foundVia: string = email ? "apollo" : "";
    const sources: string[] = email ? ["apollo"] : [];

    // STEP 1: If no email, try Hunter
    if (!email) {
      if (!HUNTER_API_KEY) {
        return new Response(JSON.stringify({ error: "HUNTER_API_KEY not configured" }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (!first_name || !last_name || (!domain && !company)) {
        return new Response(JSON.stringify({ error: "Need first/last name + domain or company to find email" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: hunterCredits } = await supabase
        .from("prospect_api_credits")
        .select("*").eq("user_id", userId).eq("provider", "hunter").eq("period_month", periodMonth).maybeSingle();

      const hUsed = hunterCredits?.credits_used ?? 0;
      if (hUsed >= HUNTER_FREE_LIMIT) {
        return new Response(JSON.stringify({ error: "Hunter monthly limit reached", used: hUsed, limit: HUNTER_FREE_LIMIT }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const params = new URLSearchParams({ first_name, last_name, api_key: HUNTER_API_KEY });
      if (domain) params.set("domain", domain);
      else if (company) params.set("company", company);

      const hRes = await fetch(`https://api.hunter.io/v2/email-finder?${params}`);
      const hData = await hRes.json();
      email = hData?.data?.email ?? null;
      foundVia = "hunter";
      if (email) sources.push("hunter");

      await supabase.from("prospect_api_credits").upsert({
        user_id: userId, provider: "hunter", period_month: periodMonth,
        credits_used: hUsed + 1, credits_limit: HUNTER_FREE_LIMIT,
      }, { onConflict: "user_id,provider,period_month" });

      if (!email) {
        await supabase.from("prospect_results").update({
          email_status: "not_found", email_confidence: 0,
        }).eq("id", result_id).eq("user_id", userId);
        return new Response(JSON.stringify({
          email: null, email_status: "not_found", email_confidence: 0,
          message: "Hunter could not find an email",
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    // STEP 2: Verify with NeverBounce
    const { data: nbCredits } = await supabase
      .from("prospect_api_credits")
      .select("*").eq("user_id", userId).eq("provider", "neverbounce").eq("period_month", periodMonth).maybeSingle();

    const nbUsed = nbCredits?.credits_used ?? 0;
    if (nbUsed >= NB_FREE_LIMIT) {
      return new Response(JSON.stringify({ error: "NeverBounce monthly limit reached", used: nbUsed, limit: NB_FREE_LIMIT }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const nbParams = new URLSearchParams({ key: NEVERBOUNCE_API_KEY, email });
    const nbRes = await fetch(`https://api.neverbounce.com/v4/single/check?${nbParams}`);
    if (!nbRes.ok) {
      const errText = await nbRes.text();
      return new Response(JSON.stringify({ error: `NeverBounce error: ${nbRes.status}`, detail: errText }), {
        status: nbRes.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const nbData = await nbRes.json();
    const result: NBResult = nbData.result ?? "unknown";
    const flags: string[] = nbData.flags ?? [];
    const confidence = nbToConfidence(result, flags);
    const emailStatus = nbToStatus(result);

    sources.push("neverbounce");

    await supabase.from("prospect_api_credits").upsert({
      user_id: userId, provider: "neverbounce", period_month: periodMonth,
      credits_used: nbUsed + 1, credits_limit: NB_FREE_LIMIT,
    }, { onConflict: "user_id,provider,period_month" });

    await supabase.from("prospect_results").update({
      email,
      email_status: emailStatus,
      email_confidence: confidence,
      source: sources.join("+"),
    }).eq("id", result_id).eq("user_id", userId);

    return new Response(JSON.stringify({
      email,
      email_status: emailStatus,
      email_confidence: confidence,
      verification_result: result,
      flags,
      sources,
      found_via: foundVia,
      neverbounce_used: nbUsed + 1,
      neverbounce_limit: NB_FREE_LIMIT,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("prospect-verify-email-cascade error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
