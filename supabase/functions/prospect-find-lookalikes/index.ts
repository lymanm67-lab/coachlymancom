// Phase 6: Find lookalikes from a seed prospect using Apollo's people search
// Pulls the seed's title/seniority/industry/company_size as filters, returns 25 similar people
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Body {
  seed_result_id: string;
  per_page?: number;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const APOLLO_API_KEY = Deno.env.get("APOLLO_API_KEY");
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
    const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: u } = await supa.auth.getUser(authHeader.replace("Bearer ", ""));
    if (!u.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // Admin check
    const { data: roleData } = await supa
      .from("user_roles").select("role").eq("user_id", u.user.id).eq("role", "admin").maybeSingle();
    if (!roleData) {
      return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { seed_result_id, per_page = 25 } = (await req.json()) as Body;
    if (!seed_result_id) {
      return new Response(JSON.stringify({ error: "Missing seed_result_id" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: seed } = await supa.from("prospect_results")
      .select("title, company, company_domain, location, raw_payload")
      .eq("id", seed_result_id).eq("user_id", u.user.id).maybeSingle();
    if (!seed) {
      return new Response(JSON.stringify({ error: "Seed prospect not found" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const raw = (seed.raw_payload || {}) as Record<string, any>;
    const seniority = raw.seniority ? [raw.seniority] : [];
    const org = (raw.organization || {}) as Record<string, any>;
    const industries = org.industry ? [org.industry] : [];
    const sizeRange = org.estimated_num_employees ? bucketSize(org.estimated_num_employees) : null;

    const apolloBody: Record<string, unknown> = {
      page: 1,
      per_page: Math.min(per_page, 25),
      person_titles: seed.title ? [seed.title] : [],
      person_seniorities: seniority,
      ...(sizeRange ? { organization_num_employees_ranges: [sizeRange] } : {}),
      ...(seed.location ? { person_locations: [seed.location.split(",")[0]?.trim()] } : {}),
    };

    const r = await fetch("https://api.apollo.io/api/v1/mixed_people/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": APOLLO_API_KEY },
      body: JSON.stringify(apolloBody),
    });
    if (!r.ok) {
      const errText = await r.text();
      return new Response(JSON.stringify({ error: `Apollo error: ${r.status}`, detail: errText }), {
        status: r.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const data = await r.json();
    const people = (data.people || []).filter((p: any) => p.id !== raw.id);

    return new Response(JSON.stringify({
      seed: { title: seed.title, company: seed.company },
      lookalikes: people,
      filters_used: apolloBody,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function bucketSize(n: number): string {
  if (n <= 10) return "1,10";
  if (n <= 50) return "11,50";
  if (n <= 200) return "51,200";
  if (n <= 500) return "201,500";
  if (n <= 1000) return "501,1000";
  if (n <= 5000) return "1001,5000";
  return "5001,10000";
}
