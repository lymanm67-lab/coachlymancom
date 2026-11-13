import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

interface Row {
  name?: string;
  first_name?: string;
  last_name?: string;
  company?: string;
  domain?: string;
  title?: string;
  linkedin?: string;
}

interface Enriched extends Row {
  email: string | null;
  phone: string | null;
  found: boolean;
  source: string;
  error?: string;
}

const APOLLO_URL = "https://api.apollo.io/api/v1/people/match";

async function apolloLookup(row: Row, apiKey: string): Promise<Enriched> {
  const [first, ...rest] = (row.name || "").trim().split(/\s+/);
  const first_name = row.first_name || first || "";
  const last_name = row.last_name || rest.join(" ") || "";

  const body: Record<string, unknown> = {
    reveal_personal_emails: true,
    reveal_phone_number: false,
  };
  if (first_name) body.first_name = first_name;
  if (last_name) body.last_name = last_name;
  if (row.company) body.organization_name = row.company;
  if (row.domain) body.domain = row.domain.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (row.linkedin) body.linkedin_url = row.linkedin;

  try {
    const res = await fetch(APOLLO_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
        "X-Api-Key": apiKey,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const t = await res.text();
      return { ...row, email: null, phone: null, found: false, source: "apollo", error: `${res.status}: ${t.slice(0, 120)}` };
    }
    const data = await res.json();
    const person = data.person;
    const email = person?.email || person?.personal_emails?.[0] || null;
    return {
      ...row,
      name: row.name || `${person?.first_name || ""} ${person?.last_name || ""}`.trim(),
      title: row.title || person?.title || undefined,
      company: row.company || person?.organization?.name || undefined,
      email,
      phone: person?.phone_numbers?.[0]?.sanitized_number || null,
      found: !!email,
      source: "apollo",
    };
  } catch (e) {
    return { ...row, email: null, phone: null, found: false, source: "apollo", error: e instanceof Error ? e.message : "error" };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { rows } = await req.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return new Response(JSON.stringify({ error: "rows array required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (rows.length > 500) {
      return new Response(JSON.stringify({ error: "Max 500 rows per request" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const guard = await createAIGuard({ req, functionName: "enrich-contacts-bulk", model: "apollo-people-match" });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const apiKey = Deno.env.get("APOLLO_API_KEY");
    if (!apiKey) throw new Error("APOLLO_API_KEY not configured");

    // Sequential with small delay to respect Apollo rate limits (~50/min on basic)
    const results: Enriched[] = [];
    for (const row of rows as Row[]) {
      const r = await apolloLookup(row, apiKey);
      results.push(r);
      await new Promise((res) => setTimeout(res, 1200));
    }

    await guard.logUsage(false);

    return new Response(JSON.stringify({ results, total: results.length, found: results.filter((r) => r.found).length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("enrich-contacts-bulk error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
