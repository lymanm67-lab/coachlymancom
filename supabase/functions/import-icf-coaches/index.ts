import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const FIRECRAWL_KEY = Deno.env.get("FIRECRAWL_API_KEY");
const LOVABLE_KEY = Deno.env.get("LOVABLE_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

interface CoachData {
  name: string;
  email: string;
  phone: string;
  website: string;
  city: string;
  state: string;
  country: string;
  credential: string;
  themes: string;
  methods: string;
}

function normalizeUrl(value: unknown, baseUrl: string): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim().replace(/&amp;/g, "&");
  if (!cleaned || cleaned.startsWith("javascript:") || cleaned.startsWith("mailto:") || cleaned.startsWith("tel:")) return null;
  try {
    return new URL(cleaned, baseUrl).toString();
  } catch {
    return null;
  }
}

function collectCandidateUrls(payload: unknown, baseUrl: string): string[] {
  const candidates = new Set<string>();
  const add = (value: unknown) => {
    const normalized = normalizeUrl(value, baseUrl);
    if (normalized) candidates.add(normalized);
  };

  const visit = (value: unknown) => {
    if (!value) return;
    if (typeof value === "string") {
      add(value);
      for (const match of value.matchAll(/href=["']([^"']+)["']/gi)) add(match[1]);
      for (const match of value.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) add(match[1]);
      for (const match of value.matchAll(/https?:\/\/[^\s)"'<>]+/gi)) add(match[0]);
      for (const match of value.matchAll(/CCFDynamicPage\.aspx\?[^\s)"'<>]*coachcstkey=[^\s)"'<>]+/gi)) add(match[0]);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (typeof value === "object") {
      Object.values(value as Record<string, unknown>).forEach(visit);
    }
  };

  visit(payload);
  return Array.from(candidates);
}

function isProfileUrl(url: string): boolean {
  return /coachcstkey=/i.test(url) ||
    /\/coach(?:es)?\/[^/?#]+/i.test(url) ||
    /\/profile\/[^/?#]+/i.test(url) ||
    /\/users\/[^/?#]+/i.test(url) ||
    /\/find-a-coach\/[^/?#]+/i.test(url);
}

async function scrapeProfile(url: string): Promise<string> {
  const res = await fetch("https://api.firecrawl.dev/v2/scrape", {
    method: "POST",
    headers: { Authorization: `Bearer ${FIRECRAWL_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ url, formats: ["markdown"], onlyMainContent: true, waitFor: 2000 }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Firecrawl ${res.status}: ${JSON.stringify(json).slice(0, 200)}`);
  return json.data?.markdown || json.markdown || "";
}

async function extractCoach(markdown: string, sourceUrl: string, source: string): Promise<CoachData | null> {
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${LOVABLE_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: "Extract life/business coach profile data from any directory listing. Return only valid JSON." },
        {
          role: "user",
          content: `Extract from this coach profile on ${source} (source URL: ${sourceUrl}):\n\n${markdown.slice(0, 8000)}\n\nReturn JSON: {name, email, phone, website, city, state, country, credential (e.g. ACC/PCC/MCC/CPC/none), themes (specialties/niches), methods (modalities)}. Empty string if missing.`,
        },
      ],
      tools: [{
        type: "function",
        function: {
          name: "save_coach",
          parameters: {
            type: "object",
            properties: {
              name: { type: "string" }, email: { type: "string" }, phone: { type: "string" },
              website: { type: "string" }, city: { type: "string" }, state: { type: "string" },
              country: { type: "string" }, credential: { type: "string" },
              themes: { type: "string" }, methods: { type: "string" },
            },
            required: ["name", "email", "phone", "website", "city", "state", "country", "credential", "themes", "methods"],
            additionalProperties: false,
          },
        },
      }],
      tool_choice: { type: "function", function: { name: "save_coach" } },
    }),
  });
  if (!res.ok) throw new Error(`AI ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const args = data.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
  if (!args) return null;
  return JSON.parse(args);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    if (!FIRECRAWL_KEY || !LOVABLE_KEY) throw new Error("Missing API keys");

    // Auth: require admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    const { data: roleData } = await userClient.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
    if (!roleData) return new Response(JSON.stringify({ error: "Admin only" }), { status: 403, headers: corsHeaders });

    const { urls: rawUrls, source, listingUrl, maxCount } = await req.json();
    const sourceLabel = (typeof source === "string" && source.trim()) ? source.trim() : "ICF Directory";

    let urls: string[] = Array.isArray(rawUrls) ? rawUrls.filter((u) => typeof u === "string" && u.trim()) : [];
    let discovered: string[] = [];

    // Discovery mode: scrape a listing page, extract profile URLs
    if (listingUrl && typeof listingUrl === "string") {
      const cap = Math.min(Math.max(parseInt(maxCount) || 50, 1), 100);
      const dRes = await fetch("https://api.firecrawl.dev/v2/scrape", {
        method: "POST",
        headers: { Authorization: `Bearer ${FIRECRAWL_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ url: listingUrl, formats: ["links"], waitFor: 4000, onlyMainContent: false }),
      });
      const dJson = await dRes.json();
      if (!dRes.ok) throw new Error(`Listing scrape failed: ${JSON.stringify(dJson).slice(0, 200)}`);
      const links: string[] = dJson.data?.links || dJson.links || [];
      // Match ICF profile URLs (coachcstkey param) or generic profile patterns
      const profileLinks = links.filter((l) =>
        /coachcstkey=/i.test(l) ||
        /\/coach(?:es)?\/[^/?#]+/i.test(l) ||
        /\/profile\/[^/?#]+/i.test(l)
      );
      discovered = Array.from(new Set(profileLinks)).slice(0, cap);
      urls = [...urls, ...discovered];
    }

    if (urls.length === 0) {
      return new Response(JSON.stringify({ error: "No URLs provided or discovered", discovered: 0 }), { status: 400, headers: corsHeaders });
    }
    if (urls.length > 100) urls = urls.slice(0, 100);

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
    const results: Array<{ url: string; status: string; name?: string; error?: string }> = [];

    for (const url of urls) {
      try {
        const md = await scrapeProfile(url);
        if (!md) { results.push({ url, status: "error", error: "no content" }); continue; }
        const coach = await extractCoach(md, url, sourceLabel);
        if (!coach || !coach.name) { results.push({ url, status: "error", error: "no data extracted" }); continue; }

        const slug = sourceLabel.toLowerCase().replace(/[^a-z0-9]/g, "");
        const email = coach.email?.toLowerCase().trim() || `${slug}-${crypto.randomUUID().slice(0, 8)}@no-email.directory`;
        const tags = [sourceLabel];
        if (coach.credential && coach.credential.toLowerCase() !== "none") tags.push(coach.credential);
        const location = [coach.city, coach.state, coach.country].filter(Boolean).join(", ");
        const notes = [
          `Source: ${url}`,
          `Directory: ${sourceLabel}`,
          coach.themes && `Themes: ${coach.themes}`,
          coach.methods && `Methods: ${coach.methods}`,
          coach.website && `Website: ${coach.website}`,
        ].filter(Boolean).join("\n");

        const { error } = await admin.from("clients").upsert({
          name: coach.name,
          email,
          phone: coach.phone || null,
          address: location || null,
          state: coach.state || null,
          job_title: coach.credential && coach.credential.toLowerCase() !== "none"
            ? `${coach.credential} Coach`
            : "Life/Business Coach",
          lead_source: sourceLabel,
          tags,
          notes,
          pipeline_stage: "lead",
        }, { onConflict: "email" });

        if (error) results.push({ url, status: "error", name: coach.name, error: error.message });
        else results.push({ url, status: "ok", name: coach.name });
      } catch (e) {
        results.push({ url, status: "error", error: e instanceof Error ? e.message : String(e) });
      }
    }

    return new Response(JSON.stringify({ results, total: urls.length, discovered: discovered.length, ok: results.filter(r => r.status === "ok").length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
