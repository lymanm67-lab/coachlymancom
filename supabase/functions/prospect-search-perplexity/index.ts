import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const PPLX_FREE_LIMIT = 75;

interface SearchFilters {
  job_titles?: string[];
  seniorities?: string[];
  company_size?: string[];
  industries?: string[];
  locations?: string[];
  keywords?: string;
  per_page?: number;
}

function hashFilters(f: SearchFilters): string {
  return btoa(JSON.stringify(f)).slice(0, 64);
}

function buildPrompt(f: SearchFilters, n: number): string {
  const parts: string[] = [];
  if (f.job_titles?.length) parts.push(`- Job titles: ${f.job_titles.join(", ")}`);
  if (f.seniorities?.length) parts.push(`- Seniority: ${f.seniorities.join(", ")}`);
  if (f.industries?.length) parts.push(`- Industries: ${f.industries.join(", ")}`);
  if (f.locations?.length) parts.push(`- Locations: ${f.locations.join(", ")}`);
  if (f.company_size?.length) parts.push(`- Company size (employees): ${f.company_size.join(", ")}`);
  if (f.keywords) parts.push(`- Keywords / niche: ${f.keywords}`);
  return `Identify ${n} REAL named individuals (first name + last name) who currently hold leadership roles matching ALL of the criteria below. Search public sources: company "About" / "Team" pages, LinkedIn public profiles, press releases, state licensing directories, news articles.

Criteria:
${parts.join("\n")}

Hard rules:
1. Each prospect must be a real person you can cite from a public source. NO placeholders like "John Doe", "Jane Smith", "Owner of XYZ".
2. If you cannot find ${n} real people, return fewer - quality over quantity.
3. Prefer small/mid business owners and operators over enterprise execs unless criteria say otherwise.
4. Do NOT include people from generic articles about job titles or salary guides - only people who actually hold the role at a real, named company matching the criteria.
5. Leave email as null - do not guess emails.

Return ONLY a JSON object: { "prospects": [ { first_name, last_name, full_name, title, company, company_domain, linkedin_url, location } ] }`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!PERPLEXITY_API_KEY) {
      return new Response(JSON.stringify({ error: "PERPLEXITY_API_KEY not configured" }), {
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

    const filters: SearchFilters = await req.json();
    const queryHash = hashFilters(filters);
    const periodMonth = new Date().toISOString().slice(0, 7) + "-01";
    const perPage = Math.min(filters.per_page ?? 15, 20);

    // Quota check
    const { data: credits } = await supabase
      .from("prospect_api_credits")
      .select("*")
      .eq("user_id", userId)
      .eq("provider", "perplexity")
      .eq("period_month", periodMonth)
      .maybeSingle();

    const used = credits?.credits_used ?? 0;
    if (used >= PPLX_FREE_LIMIT) {
      return new Response(JSON.stringify({ error: `Perplexity monthly limit reached (${PPLX_FREE_LIMIT})`, used, limit: PPLX_FREE_LIMIT }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Cache (7 days)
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
      return new Response(JSON.stringify({ cached: true, search_id: cached.id, results: cached.results, credits_used: used, credits_limit: PPLX_FREE_LIMIT }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const prompt = buildPrompt(filters, perPage);

    const pplxRes = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${PERPLEXITY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "sonar-pro",
        messages: [
          { role: "system", content: "You are a B2B prospect researcher. Return only verified, real people from public web sources. Output strict JSON." },
          { role: "user", content: prompt },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "prospects",
            schema: {
              type: "object",
              properties: {
                prospects: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      first_name: { type: "string" },
                      last_name: { type: "string" },
                      full_name: { type: "string" },
                      title: { type: "string" },
                      company: { type: "string" },
                      company_domain: { type: ["string", "null"] },
                      linkedin_url: { type: ["string", "null"] },
                      location: { type: ["string", "null"] },
                    },
                    required: ["first_name", "last_name", "full_name", "title", "company"],
                  },
                },
              },
              required: ["prospects"],
            },
          },
        },
      }),
    });

    if (!pplxRes.ok) {
      const errText = await pplxRes.text();
      console.error("Perplexity error", pplxRes.status, errText);
      return new Response(JSON.stringify({ error: `Perplexity API error: ${pplxRes.status}`, detail: errText }), {
        status: pplxRes.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const pplxData = await pplxRes.json();
    const content = pplxData.choices?.[0]?.message?.content ?? "{}";
    let parsed: { prospects?: Array<Record<string, unknown>> } = {};
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      console.error("JSON parse failed", content.slice(0, 500));
      return new Response(JSON.stringify({ error: "Perplexity returned invalid JSON" }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const prospects = parsed.prospects ?? [];
    const citations: string[] = pplxData.citations ?? [];

    const { data: search } = await supabase
      .from("prospect_searches")
      .insert({
        user_id: userId,
        provider: "perplexity",
        filters,
        query_hash: queryHash,
        result_count: prospects.length,
      })
      .select()
      .single();

    const resultRows = prospects.map((p) => ({
      search_id: search!.id,
      user_id: userId,
      source: "perplexity",
      external_id: null,
      first_name: p.first_name ?? null,
      last_name: p.last_name ?? null,
      full_name: p.full_name ?? `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim(),
      title: p.title ?? null,
      company: p.company ?? null,
      company_domain: p.company_domain ?? null,
      email: null,
      email_status: "unknown",
      linkedin_url: p.linkedin_url ?? null,
      location: p.location ?? null,
      raw_payload: { ...p, _citations: citations },
    }));

    if (resultRows.length) {
      await supabase.from("prospect_results").insert(resultRows);
    }

    await supabase.from("prospect_api_credits").upsert({
      user_id: userId,
      provider: "perplexity",
      period_month: periodMonth,
      credits_used: used + 1,
      credits_limit: PPLX_FREE_LIMIT,
    }, { onConflict: "user_id,provider,period_month" });

    return new Response(JSON.stringify({
      cached: false,
      search_id: search!.id,
      results: resultRows,
      credits_used: used + 1,
      credits_limit: PPLX_FREE_LIMIT,
      citations,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("prospect-search-perplexity error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
