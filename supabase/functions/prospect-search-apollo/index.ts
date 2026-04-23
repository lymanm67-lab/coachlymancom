import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const APOLLO_FREE_LIMIT = 75;

interface SearchFilters {
  job_titles?: string[];
  seniorities?: string[];
  company_size?: string[];
  industries?: string[];
  locations?: string[];
  keywords?: string;
  page?: number;
  per_page?: number;
}

function hashFilters(f: SearchFilters): string {
  return btoa(JSON.stringify(f)).slice(0, 64);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!APOLLO_API_KEY) {
      return new Response(JSON.stringify({ error: "APOLLO_API_KEY not configured" }), {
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

    // Admin check
    const { data: roleData } = await supabase
      .from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
    if (!roleData) {
      return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const filters: SearchFilters = await req.json();
    const queryHash = hashFilters(filters);
    const periodMonth = new Date().toISOString().slice(0, 7) + "-01";

    // Check credits
    const { data: credits } = await supabase
      .from("prospect_api_credits")
      .select("*")
      .eq("user_id", userId)
      .eq("provider", "apollo")
      .eq("period_month", periodMonth)
      .maybeSingle();

    const used = credits?.credits_used ?? 0;
    if (used >= APOLLO_FREE_LIMIT) {
      return new Response(JSON.stringify({ error: "Apollo monthly free limit reached (75)", used, limit: APOLLO_FREE_LIMIT }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Cache check (7 days)
    const { data: cached } = await supabase
      .from("prospect_searches")
      .select("id, results:prospect_results(*)")
      .eq("user_id", userId)
      .eq("query_hash", queryHash)
      .gte("created_at", new Date(Date.now() - 7 * 86400000).toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (cached) {
      return new Response(JSON.stringify({ cached: true, search_id: cached.id, results: cached.results, credits_used: used, credits_limit: APOLLO_FREE_LIMIT }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build Apollo payload
    const apolloBody: Record<string, unknown> = {
      page: filters.page ?? 1,
      per_page: Math.min(filters.per_page ?? 25, 25),
    };
    if (filters.job_titles?.length) apolloBody.person_titles = filters.job_titles;
    if (filters.seniorities?.length) apolloBody.person_seniorities = filters.seniorities;
    if (filters.locations?.length) apolloBody.person_locations = filters.locations;
    if (filters.industries?.length) apolloBody.organization_industry_tag_ids = filters.industries;
    if (filters.company_size?.length) apolloBody.organization_num_employees_ranges = filters.company_size;
    if (filters.keywords) apolloBody.q_keywords = filters.keywords;

    const apolloRes = await fetch("https://api.apollo.io/api/v1/mixed_people/search", {
      method: "POST",
      headers: {
        "Cache-Control": "no-cache",
        "Content-Type": "application/json",
        "accept": "application/json",
        "x-api-key": APOLLO_API_KEY,
      },
      body: JSON.stringify(apolloBody),
    });

    if (!apolloRes.ok) {
      const errText = await apolloRes.text();
      return new Response(JSON.stringify({ error: `Apollo API error: ${apolloRes.status}`, detail: errText }), {
        status: apolloRes.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apolloData = await apolloRes.json();
    const people = apolloData.people ?? [];

    // Save search
    const { data: search } = await supabase
      .from("prospect_searches")
      .insert({
        user_id: userId,
        provider: "apollo",
        filters,
        query_hash: queryHash,
        result_count: people.length,
      })
      .select()
      .single();

    // Save results
    const resultRows = people.map((p: Record<string, unknown>) => ({
      search_id: search!.id,
      user_id: userId,
      source: "apollo",
      external_id: p.id,
      first_name: p.first_name ?? null,
      last_name: p.last_name ?? null,
      full_name: p.name ?? null,
      title: p.title ?? null,
      company: (p.organization as Record<string, unknown> | undefined)?.name ?? null,
      company_domain: (p.organization as Record<string, unknown> | undefined)?.primary_domain ?? null,
      email: p.email ?? null,
      email_status: p.email_status ?? "unknown",
      linkedin_url: p.linkedin_url ?? null,
      location: [p.city, p.state, p.country].filter(Boolean).join(", ") || null,
      raw_payload: p,
    }));

    if (resultRows.length) {
      await supabase.from("prospect_results").insert(resultRows);
    }

    // Increment credits (1 credit per search)
    await supabase.from("prospect_api_credits").upsert({
      user_id: userId,
      provider: "apollo",
      period_month: periodMonth,
      credits_used: used + 1,
      credits_limit: APOLLO_FREE_LIMIT,
    }, { onConflict: "user_id,provider,period_month" });

    return new Response(JSON.stringify({
      cached: false,
      search_id: search!.id,
      results: resultRows,
      credits_used: used + 1,
      credits_limit: APOLLO_FREE_LIMIT,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("prospect-search-apollo error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
