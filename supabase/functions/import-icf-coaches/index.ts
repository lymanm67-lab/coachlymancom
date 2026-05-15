import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const FIRECRAWL_KEY = Deno.env.get("FIRECRAWL_API_KEY");
const LOVABLE_KEY = Deno.env.get("LOVABLE_API_KEY");
const APOLLO_KEY = Deno.env.get("APOLLO_API_KEY");
const HUNTER_KEY = Deno.env.get("HUNTER_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

console.log("[import-icf-coaches] keys configured:", {
  hunter: !!HUNTER_KEY,
  apollo: !!APOLLO_KEY,
  firecrawl: !!FIRECRAWL_KEY,
  lovable: !!LOVABLE_KEY,
});

async function findEmail(name: string, location: string, website: string): Promise<{ email: string | null; phone: string | null; source: string }> {
  const [first, ...rest] = (name || "").trim().split(/\s+/).filter(Boolean);
  const last = rest.join(" ");
  if (!first || !last) {
    console.log("[findEmail] skip — incomplete name:", name);
    return { email: null, phone: null, source: "none" };
  }

  // 1) Hunter email-finder FIRST (paid plan, higher accuracy on work emails). Needs a domain.
  if (HUNTER_KEY && website) {
    try {
      const domain = website.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
      const url = `https://api.hunter.io/v2/email-finder?domain=${encodeURIComponent(domain)}&first_name=${encodeURIComponent(first)}&last_name=${encodeURIComponent(last)}&api_key=${HUNTER_KEY}`;
      const res = await fetch(url);
      const data = await res.json().catch(() => ({}));
      console.log("[findEmail][hunter]", name, "domain:", domain, "status:", res.status, "email:", data?.data?.email || null, "score:", data?.data?.score ?? null);
      if (res.ok) {
        const email = data?.data?.email || null;
        if (email) return { email, phone: null, source: "hunter" };
      }
    } catch (e) { console.log("[findEmail][hunter] error:", (e as Error).message); }
  } else {
    console.log("[findEmail][hunter] skipped — hunter_key:", !!HUNTER_KEY, "website:", website || "(none)");
  }

  // 2) Apollo people/match fallback (free tier allows single-person match)
  if (APOLLO_KEY) {
    try {
      const body: Record<string, unknown> = { first_name: first, last_name: last, reveal_personal_emails: true };
      if (website) body.domain = website.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
      const res = await fetch("https://api.apollo.io/api/v1/people/match", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Api-Key": APOLLO_KEY, "Cache-Control": "no-cache" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      const p = data?.person;
      const email = p?.email || p?.personal_emails?.[0] || null;
      const phone = p?.phone_numbers?.[0]?.sanitized_number || null;
      console.log("[findEmail][apollo]", name, "status:", res.status, "email:", email, "phone:", phone, "err:", data?.error || null);
      if (res.ok && email) return { email, phone, source: "apollo" };
    } catch (e) { console.log("[findEmail][apollo] error:", (e as Error).message); }
  }

  console.log("[findEmail] no email found for", name);
  return { email: null, phone: null, source: "none" };
}

// Search ICF site for a coach profile, scrape it, and AI-extract email/phone/website
async function findFromIcfProfile(name: string, location: string): Promise<{ email: string | null; phone: string | null; website: string | null; profileUrl: string | null }> {
  if (!FIRECRAWL_KEY) return { email: null, phone: null, website: null, profileUrl: null };
  const cleanName = name.replace(/^(Dr\.?|Mr\.?|Mrs\.?|Ms\.?|Prof\.?)\s+/i, "").trim();
  const queries = [
    `"${cleanName}" ${location} ICF coach email contact`,
  ];
  const tried = new Set<string>();
  const isBadHost = (u: string) => /linkedin\.com|facebook\.com|instagram\.com|twitter\.com|x\.com|youtube\.com|tiktok\.com/i.test(u);
  const isPlaceholder = (e: string) => /(example|sentry|wixpress|domain|yourname|your\.email|noreply|no-reply)/i.test(e) || /\.(png|jpg|jpeg|gif|svg|webp)$/i.test(e);
  try {
    for (const query of queries) {
      const sRes = await fetch("https://api.firecrawl.dev/v2/search", {
        method: "POST",
        headers: { Authorization: `Bearer ${FIRECRAWL_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ query, limit: 5 }),
      });
      if (!sRes.ok) continue;
      const sJson = await sRes.json();
      const results = sJson?.data?.web || sJson?.data || sJson?.web || [];
      const list = (Array.isArray(results) ? results : []).filter((r: any) => r?.url && !isBadHost(r.url) && !tried.has(r.url));
      // Prefer any coachingfederation.org first, otherwise top results
      list.sort((a: any, b: any) => {
        const aIcf = /coachingfederation\.org/i.test(a.url) ? 0 : 1;
        const bIcf = /coachingfederation\.org/i.test(b.url) ? 0 : 1;
        return aIcf - bIcf;
      });
      for (const r of list.slice(0, 2)) {
        tried.add(r.url);
        const md = await scrapeProfile(r.url);
        if (!md) continue;
        const emails = (md.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).filter((e) => !isPlaceholder(e));
        if (emails.length === 0) continue;
        // Prefer emails whose local-part contains part of the name
        const first = cleanName.split(/\s+/)[0]?.toLowerCase() || "";
        const last = cleanName.split(/\s+/).slice(-1)[0]?.toLowerCase() || "";
        const ranked = emails.sort((a, b) => {
          const score = (e: string) => (e.toLowerCase().includes(last) ? 2 : 0) + (e.toLowerCase().includes(first) ? 1 : 0);
          return score(b) - score(a);
        });
        const phoneMatch = md.match(/(\+?\d[\d\s().-]{8,}\d)/);
        const websiteMatch = md.match(/https?:\/\/(?!apps\.coachingfederation\.org)[^\s)"']+/i);
        return { email: ranked[0], phone: phoneMatch?.[0] || null, website: websiteMatch?.[0] || null, profileUrl: r.url };
      }
    }
    return { email: null, phone: null, website: null, profileUrl: null };
  } catch (_) {
    return { email: null, phone: null, website: null, profileUrl: null };
  }
}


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
  if (!/^(https?:\/\/|\/|\.\/|\.\.\/|CCFDynamicPage\.aspx\?)/i.test(cleaned)) return null;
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
  const isIcf = /coachingfederation\.org/i.test(url);
  const body: Record<string, unknown> = {
    url,
    formats: ["markdown"],
    onlyMainContent: true,
  };
  if (isIcf) {
    // ICF profiles render contact info via JS; use stealth proxy + actions to wait/scroll
    body.proxy = "stealth";
    body.actions = [
      { type: "wait", milliseconds: 5000 },
      { type: "scroll", direction: "down" },
      { type: "wait", milliseconds: 2500 },
    ];
  } else {
    body.waitFor = 2000;
  }
  const res = await fetch("https://api.firecrawl.dev/v2/scrape", {
    method: "POST",
    headers: { Authorization: `Bearer ${FIRECRAWL_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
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

async function extractCoachesFromListing(markdown: string, sourceUrl: string, source: string, max: number): Promise<CoachData[]> {
  // Listing pages often render many cards; chunk to stay under model limits
  const text = markdown.slice(0, 30000);
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${LOVABLE_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: "Extract a list of coach cards from a directory listing page. Each card typically contains a name, optional credential (ACC/PCC/MCC), price/rate, and city/state/country. Return only valid JSON." },
        { role: "user", content: `Source: ${source} (${sourceUrl})\n\nExtract up to ${max} coaches from this listing markdown:\n\n${text}\n\nReturn an array. Empty string for missing fields. Do NOT invent emails/phones/websites.` },
      ],
      tools: [{
        type: "function",
        function: {
          name: "save_coaches",
          parameters: {
            type: "object",
            properties: {
              coaches: {
                type: "array",
                items: {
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
            },
            required: ["coaches"],
            additionalProperties: false,
          },
        },
      }],
      tool_choice: { type: "function", function: { name: "save_coaches" } },
    }),
  });
  if (!res.ok) throw new Error(`AI ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const args = data.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
  if (!args) return [];
  const parsed = JSON.parse(args);
  return (parsed.coaches || []).slice(0, max);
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

    const { urls: rawUrls, source, listingUrl, maxCount, pastedText, enrichEmail = true, mode, limit: backfillLimit, titles: bodyTitles, locations: bodyLocations, perPage: bodyPerPage, enrichCap: bodyEnrichCap } = await req.json();
    const enrichCap = Math.min(Math.max(parseInt(String(bodyEnrichCap)) || 1000, 1), 2000);
    let enrichCalls = 0;

    // BACKFILL MODE: visit ICF profiles for existing coaches with placeholder emails
    if (mode === "backfill") {
      const cap = Math.min(Math.max(parseInt(backfillLimit) || 25, 1), 50);
      const adminCli = createClient(SUPABASE_URL, SERVICE_ROLE);
      const { data: rows, error: fetchErr } = await adminCli
        .from("clients")
        .select("id, name, email, phone, address, state, notes, tags")
        .eq("lead_source", (typeof source === "string" && source.trim()) || "ICF Directory")
        .like("email", "%@no-email.directory")
        .limit(cap);
      if (fetchErr) throw new Error(`Backfill fetch failed: ${fetchErr.message}`);

      const updates: Array<{ name: string; status: string; email?: string; error?: string }> = [];
      let enriched = 0;
      for (const row of rows || []) {
        try {
          if (enrichCalls >= enrichCap) {
            updates.push({ name: row.name, status: "skip", error: `enrich cap ${enrichCap} reached` });
            continue;
          }
          const loc = row.address || row.state || "";
          enrichCalls++;
          const found = await findFromIcfProfile(row.name, loc);
          if (found.email) {
            const newTags = Array.from(new Set([...(row.tags || []), "enriched:icf-profile"]));
            const newNotes = [row.notes, `Backfilled email from ICF profile: ${found.profileUrl}`].filter(Boolean).join("\n");
            const { error: upErr } = await adminCli.from("clients").update({
              email: found.email.toLowerCase().trim(),
              phone: row.phone || found.phone || null,
              tags: newTags,
              notes: newNotes,
            }).eq("id", row.id);
            if (upErr) {
              updates.push({ name: row.name, status: "error", error: upErr.message });
            } else {
              enriched++;
              updates.push({ name: row.name, status: "ok", email: found.email });
            }
          } else {
            updates.push({ name: row.name, status: "skip", error: found.profileUrl ? "no email on profile" : "profile not found" });
          }
        } catch (e) {
          updates.push({ name: row.name, status: "error", error: (e as Error).message });
        }
      }
      return new Response(JSON.stringify({ mode: "backfill", scanned: rows?.length || 0, enriched, enrichCalls, enrichCap, results: updates }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // PERPLEXITY DISCOVERY MODE: use Perplexity to find coach names + websites,
    // then Hunter email-finder for emails. No Apollo needed.
    if (mode === "perplexity-discover") {
      const PPLX_KEY = Deno.env.get("PERPLEXITY_API_KEY");
      if (!PPLX_KEY) {
        return new Response(JSON.stringify({ error: "PERPLEXITY_API_KEY not configured" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      if (!HUNTER_KEY) {
        return new Response(JSON.stringify({ error: "HUNTER_API_KEY not configured — needed to find email addresses" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const cap = Math.min(Math.max(parseInt(String(maxCount)) || 25, 1), 100);
      const titles = Array.isArray(bodyTitles) && bodyTitles.length > 0
        ? bodyTitles.filter((t) => typeof t === "string")
        : ["ICF Coach", "Certified Coach", "Executive Coach", "Life Coach", "Business Coach"];
      const locations = Array.isArray(bodyLocations) && bodyLocations.length > 0
        ? bodyLocations.filter((l) => typeof l === "string")
        : ["United States"];
      const sourceLabelP = (typeof source === "string" && source.trim()) ? source.trim() : "Perplexity Coach Search";
      const adminCli = createClient(SUPABASE_URL, SERVICE_ROLE);

      // Step 1: Perplexity discovery
      const prompt = `Find ${cap} real, currently practicing professional coaches in ${locations.join(", ")} matching titles like ${titles.join(", ")}. For EACH coach return: full_name, company_or_practice_name, website_domain (e.g. "coachjane.com" — just the domain, no protocol or path), city, state, country, credential (ACC/PCC/MCC if known else ""), specialty (one short phrase). Use only public, verifiable info. Skip anyone without a real website domain.`;
      console.log("[perplexity-discover] querying perplexity, cap:", cap);
      const pplxRes = await fetch("https://api.perplexity.ai/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${PPLX_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "sonar-pro",
          messages: [
            { role: "system", content: "You are a B2B research assistant. Return only valid JSON matching the requested schema. Never invent websites or domains." },
            { role: "user", content: prompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "coach_list",
              schema: {
                type: "object",
                properties: {
                  coaches: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        full_name: { type: "string" },
                        company_or_practice_name: { type: "string" },
                        website_domain: { type: "string" },
                        city: { type: "string" },
                        state: { type: "string" },
                        country: { type: "string" },
                        credential: { type: "string" },
                        specialty: { type: "string" },
                      },
                      required: ["full_name", "website_domain"],
                    },
                  },
                },
                required: ["coaches"],
              },
            },
          },
        }),
      });
      if (!pplxRes.ok) {
        const t = await pplxRes.text();
        console.log("[perplexity-discover] perplexity error", pplxRes.status, t.slice(0, 300));
        return new Response(JSON.stringify({ error: `Perplexity ${pplxRes.status}: ${t.slice(0, 300)}` }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const pplxJson = await pplxRes.json();
      let coachList: any[] = [];
      try {
        const content = pplxJson?.choices?.[0]?.message?.content || "{}";
        coachList = JSON.parse(content)?.coaches || [];
      } catch (e) {
        console.log("[perplexity-discover] JSON parse failed:", (e as Error).message);
      }
      console.log("[perplexity-discover] perplexity returned", coachList.length, "coaches");
      const trimmed = coachList.slice(0, cap);

      // Step 2: Hunter email-finder + upsert, parallelized in batches to avoid 150s timeout
      const pResults: Array<{ url: string; status: string; name?: string; email?: string; error?: string }> = [];
      let okCount = 0;
      const processOne = async (c: any) => {
        const name = String(c.full_name || "").trim();
        const domainRaw = String(c.website_domain || "").trim();
        const domain = domainRaw.replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase();
        if (!name || !domain) {
          pResults.push({ url: domain || name, status: "skip", name, error: "missing name or domain" });
          return;
        }
        const [first, ...rest] = name.split(/\s+/).filter(Boolean);
        const last = rest.join(" ");
        let email: string | null = null;
        try {
          const ctrl = new AbortController();
          const tid = setTimeout(() => ctrl.abort(), 8000);
          const hRes = await fetch(
            `https://api.hunter.io/v2/email-finder?domain=${encodeURIComponent(domain)}&first_name=${encodeURIComponent(first)}&last_name=${encodeURIComponent(last)}&api_key=${HUNTER_KEY}`,
            { signal: ctrl.signal },
          );
          clearTimeout(tid);
          const hJson = await hRes.json().catch(() => ({}));
          email = hJson?.data?.email || null;
          console.log("[perplexity-discover][hunter]", name, "domain:", domain, "status:", hRes.status, "email:", email, "score:", hJson?.data?.score ?? null);
        } catch (e) {
          console.log("[perplexity-discover][hunter] error:", (e as Error).message);
        }
        const slug = sourceLabelP.toLowerCase().replace(/[^a-z0-9]/g, "");
        const finalEmail = (email || `${slug}-${crypto.randomUUID().slice(0, 8)}@no-email.directory`).toLowerCase().trim();
        const location = [c.city, c.state, c.country].filter(Boolean).join(", ");
        const tags = [sourceLabelP, email ? "enriched:hunter" : "enriched:perplexity-only"];
        const notes = [
          `Source: Perplexity discovery + Hunter email-finder`,
          c.company_or_practice_name && `Company: ${c.company_or_practice_name}`,
          domain && `Website: ${domain}`,
          location && `Location: ${location}`,
          c.specialty && `Specialty: ${c.specialty}`,
          c.credential && `Credential: ${c.credential}`,
        ].filter(Boolean).join("\n");
        const { error } = await adminCli.from("clients").upsert({
          name,
          email: finalEmail,
          phone: null,
          address: location || null,
          state: c.state || null,
          job_title: c.specialty || "Coach",
          lead_source: sourceLabelP,
          tags, notes, pipeline_stage: "lead",
        }, { onConflict: "email" });
        if (error) {
          pResults.push({ url: domain, status: "error", name, error: error.message });
        } else {
          okCount++;
          pResults.push({ url: domain, status: email ? "ok" : "ok-no-email", name, email: email || undefined });
        }
      };
      const BATCH = 10;
      for (let i = 0; i < trimmed.length; i += BATCH) {
        await Promise.all(trimmed.slice(i, i + BATCH).map(processOne));
      }
      return new Response(JSON.stringify({
        mode: "perplexity-discover",
        total: trimmed.length,
        ok: okCount,
        withEmail: pResults.filter((r) => r.status === "ok").length,
        results: pResults,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // APOLLO TITLE SEARCH MODE: skip scraping; pull coaches by job title from Apollo
    if (mode === "apollo-title") {
      if (!APOLLO_KEY) {
        return new Response(JSON.stringify({ error: "APOLLO_API_KEY not configured" }), { status: 400, headers: corsHeaders });
      }
      const titles = Array.isArray(bodyTitles) && bodyTitles.length > 0
        ? bodyTitles.filter((t) => typeof t === "string")
        : ["ICF Coach", "Certified Coach", "Executive Coach", "Life Coach", "Business Coach"];
      const locations = Array.isArray(bodyLocations) ? bodyLocations.filter((l) => typeof l === "string") : [];
      const perPage = Math.min(Math.max(parseInt(String(bodyPerPage)) || 25, 1), 100);
      const cap = Math.min(Math.max(parseInt(String(backfillLimit ?? maxCount)) || 25, 1), 100);
      const sourceLabelApollo = (typeof source === "string" && source.trim()) ? source.trim() : "Apollo Coach Search";
      const adminCli = createClient(SUPABASE_URL, SERVICE_ROLE);

      const apolloBody: Record<string, unknown> = {
        person_titles: titles,
        per_page: perPage,
        page: 1,
        reveal_personal_emails: true,
      };
      apolloBody.person_locations = locations.length > 0 ? locations : ["United States"];

      const apolloRes = await fetch("https://api.apollo.io/api/v1/mixed_people/search", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Api-Key": APOLLO_KEY, "Cache-Control": "no-cache" },
        body: JSON.stringify(apolloBody),
      });
      if (!apolloRes.ok) {
        const errTxt = await apolloRes.text();
        let friendly = `Apollo ${apolloRes.status}: ${errTxt.slice(0, 300)}`;
        if (apolloRes.status === 403 && /API_INACCESSIBLE|free plan/i.test(errTxt)) {
          friendly = "Apollo title search requires a paid Apollo plan (Basic or higher). Your current API key is on the free tier, which blocks the people-search endpoint. Upgrade at app.apollo.io, or use the paste-text or listing-URL import paths instead.";
        }
        return new Response(JSON.stringify({ error: friendly }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const apolloJson = await apolloRes.json();
      const people = (apolloJson?.people || []).slice(0, cap);
      const apolloResults: Array<{ url: string; status: string; name?: string; error?: string }> = [];
      let okCount = 0;
      const slug = sourceLabelApollo.toLowerCase().replace(/[^a-z0-9]/g, "");
      for (const p of people) {
        const name = [p.first_name, p.last_name].filter(Boolean).join(" ").trim();
        if (!name) continue;
        const email = (p.email || p.personal_emails?.[0] || `${slug}-${crypto.randomUUID().slice(0, 8)}@no-email.directory`).toLowerCase().trim();
        const phone = p.phone_numbers?.[0]?.sanitized_number || null;
        const city = p.city || "";
        const state = p.state || "";
        const country = p.country || "";
        const location = [city, state, country].filter(Boolean).join(", ");
        const title = p.title || "Coach";
        const website = p.organization?.website_url || "";
        const tags = [sourceLabelApollo, "enriched:apollo-title"];
        const notes = [
          `Source: Apollo title search (${titles.join(" | ")})`,
          location && `Location: ${location}`,
          title && `Title: ${title}`,
          website && `Org website: ${website}`,
          p.linkedin_url && `LinkedIn: ${p.linkedin_url}`,
        ].filter(Boolean).join("\n");
        const { error } = await adminCli.from("clients").upsert({
          name, email, phone,
          address: location || null,
          state: state || null,
          job_title: title,
          lead_source: sourceLabelApollo,
          tags, notes, pipeline_stage: "lead",
        }, { onConflict: "email" });
        if (error) {
          apolloResults.push({ url: p.linkedin_url || email, status: "error", name, error: error.message });
        } else {
          okCount++;
          apolloResults.push({ url: p.linkedin_url || email, status: "ok", name });
        }
      }
      return new Response(JSON.stringify({
        mode: "apollo-title",
        total: people.length,
        ok: okCount,
        discovered: apolloJson?.pagination?.total_entries || people.length,
        results: apolloResults,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const sourceLabel = (typeof source === "string" && source.trim()) ? source.trim() : "ICF Directory";

    const hasPasted = typeof pastedText === "string" && pastedText.trim().length > 20;

    // PRIORITY: pasted text wins over URLs (so default URL doesn't block paste mode)
    let urls: string[] = hasPasted
      ? []
      : (Array.isArray(rawUrls) ? rawUrls.filter((u) => typeof u === "string" && u.trim()) : []);
    let discovered: string[] = [];

    let listingMarkdown = "";
    const listingCap = Math.min(Math.max(parseInt(maxCount) || 50, 1), 100);
    console.log("[import-icf-coaches] mode:", { hasPasted, urlsIn: urls.length, hasListing: !!listingUrl, source: sourceLabel });

    if (!hasPasted && listingUrl && typeof listingUrl === "string") {
      const isIcf = /coachingfederation\.org/i.test(listingUrl);
      const scrapeBody: Record<string, unknown> = {
        url: listingUrl,
        formats: ["markdown", "links", "html"],
        // ICF filter sidebar dominates raw markdown; main-content drop nav/filters and leaves coach cards
        onlyMainContent: isIcf ? true : false,
      };
      if (isIcf) {
        // ICF listing is a JS-rendered iMIS/eWeb app; need stealth + scroll actions
        scrapeBody.proxy = "stealth";
        scrapeBody.actions = [
          { type: "wait", milliseconds: 6000 },
          { type: "scroll", direction: "down" },
          { type: "wait", milliseconds: 2500 },
          { type: "scroll", direction: "down" },
          { type: "wait", milliseconds: 2500 },
          { type: "scroll", direction: "down" },
          { type: "wait", milliseconds: 2500 },
        ];
      } else {
        scrapeBody.waitFor = 8000;
      }
      console.log("[import-icf-coaches] scrape request:", { url: listingUrl, isIcf, onlyMainContent: scrapeBody.onlyMainContent });
      const dRes = await fetch("https://api.firecrawl.dev/v2/scrape", {
        method: "POST",
        headers: { Authorization: `Bearer ${FIRECRAWL_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify(scrapeBody),
      });
      const dJson = await dRes.json();
      if (!dRes.ok) throw new Error(`Listing scrape failed: ${JSON.stringify(dJson).slice(0, 200)}`);
      const profileLinks = collectCandidateUrls(dJson, listingUrl).filter(isProfileUrl);
      discovered = Array.from(new Set(profileLinks)).slice(0, listingCap);
      urls = [...urls, ...discovered];
      listingMarkdown = dJson?.data?.markdown || dJson?.markdown || dJson?.data?.html || dJson?.html || "";
      console.log("[import-icf-coaches] listing markdown len:", listingMarkdown.length, "head:", listingMarkdown.slice(0, 600).replace(/\s+/g, " "));
    }

    // Pasted-text mode: user copied the raw card text from the directory page
    if (hasPasted) {
      listingMarkdown = pastedText.trim();
    }

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
    const results: Array<{ url: string; status: string; name?: string; error?: string }> = [];

    // Fallback: no profile URLs, AI-extract coach cards from raw text/markdown
    if (urls.length === 0 && listingMarkdown) {
      const refUrl = listingUrl || "pasted-text";
      console.log("[import-icf-coaches] extracting from text, length:", listingMarkdown.length);
      const allCoaches = await extractCoachesFromListing(listingMarkdown, refUrl, sourceLabel, listingCap);
      const isUS = (c: string) => {
        const v = (c || "").trim().toLowerCase();
        return v === "" || v === "us" || v === "usa" || v === "u.s." || v === "u.s.a." || v === "united states" || v === "united states of america";
      };
      const coaches = allCoaches.filter((c) => isUS(c.country));
      console.log("[import-icf-coaches] AI returned coaches:", allCoaches.length, "US-filtered:", coaches.length);
      if (coaches.length === 0) {
        return new Response(JSON.stringify({ error: "No coaches found in pasted text or listing" }), { status: 400, headers: corsHeaders });
      }
      const slug = sourceLabel.toLowerCase().replace(/[^a-z0-9]/g, "");
      let enrichedCount = 0;
      const processCoach = async (coach: typeof coaches[number]) => {
        try {
          const location = [coach.city, coach.state, coach.country].filter(Boolean).join(", ");
          let foundEmail = coach.email?.toLowerCase().trim() || "";
          let foundPhone = coach.phone || "";
          let enrichSource = "";
          if (!foundEmail && enrichEmail && enrichCalls < enrichCap) {
            enrichCalls++;
            const lookup = await findEmail(coach.name, location, coach.website || "");
            if (lookup.email) {
              foundEmail = lookup.email.toLowerCase().trim();
              enrichSource = lookup.source;
              enrichedCount++;
            }
            if (!foundPhone && lookup.phone) foundPhone = lookup.phone;
          }
          if (!foundEmail && sourceLabel === "ICF Directory" && enrichCalls < enrichCap) {
            enrichCalls++;
            const icf = await findFromIcfProfile(coach.name, location);
            if (icf.email) {
              foundEmail = icf.email.toLowerCase().trim();
              enrichSource = "icf-profile";
              enrichedCount++;
            }
            if (!foundPhone && icf.phone) foundPhone = icf.phone;
            if (!coach.website && icf.website) coach.website = icf.website;
          }
          const email = foundEmail || `${slug}-${crypto.randomUUID().slice(0, 8)}@no-email.directory`;
          const tags = [sourceLabel];
          if (coach.credential && coach.credential.toLowerCase() !== "none") tags.push(coach.credential);
          if (enrichSource) tags.push(`enriched:${enrichSource}`);
          const notes = [
            `Source: ${sourceLabel} (${pastedText ? "pasted text" : listingUrl})`,
            enrichSource && `Email enriched via ${enrichSource}`,
            coach.themes && `Themes: ${coach.themes}`,
            coach.methods && `Methods: ${coach.methods}`,
            coach.website && `Website: ${coach.website}`,
          ].filter(Boolean).join("\n");
          const { error } = await admin.from("clients").upsert({
            name: coach.name, email, phone: foundPhone || null,
            address: location || null, state: coach.state || null,
            job_title: coach.credential && coach.credential.toLowerCase() !== "none" ? `${coach.credential} Coach` : "Life/Business Coach",
            lead_source: sourceLabel, tags, notes, pipeline_stage: "lead",
          }, { onConflict: "email" });
          results.push({ url: refUrl, status: error ? "error" : "ok", name: coach.name, error: error?.message });
        } catch (e) {
          results.push({ url: refUrl, status: "error", error: (e as Error).message, name: coach.name });
        }
      };
      const BATCH = 10;
      for (let i = 0; i < coaches.length; i += BATCH) {
        await Promise.all(coaches.slice(i, i + BATCH).map(processCoach));
      }
      const okCount = results.filter(r => r.status === "ok").length;
      return new Response(JSON.stringify({ results, total: coaches.length, discovered: 0, ok: okCount, enriched: enrichedCount, enrichCalls, enrichCap, mode: pastedText ? "pasted" : "listing" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (urls.length === 0) {
      return new Response(JSON.stringify({ error: "No URLs provided or discovered", discovered: 0 }), { status: 400, headers: corsHeaders });
    }
    if (urls.length > 100) urls = urls.slice(0, 100);

    for (const url of urls) {
      try {
        const md = await scrapeProfile(url);
        if (!md) { results.push({ url, status: "error", error: "no content" }); continue; }
        const coach = await extractCoach(md, url, sourceLabel);
        if (!coach || !coach.name) { results.push({ url, status: "error", error: "no data extracted" }); continue; }
        const _country = (coach.country || "").trim().toLowerCase();
        const _isUS = _country === "" || _country === "us" || _country === "usa" || _country === "u.s." || _country === "u.s.a." || _country === "united states" || _country === "united states of america";
        if (!_isUS) { results.push({ url, status: "skip", name: coach.name, error: `non-US (${coach.country})` }); continue; }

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
