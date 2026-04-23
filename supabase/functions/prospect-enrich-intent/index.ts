// Free intent enrichment: HTML tech-stack scrape + Perplexity news/hiring signals
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ---------- Tech fingerprint patterns (WebReveal-style) ----------
const TECH_PATTERNS: { name: string; category: string; patterns: RegExp[] }[] = [
  { name: "HubSpot", category: "crm", patterns: [/js\.hs-scripts\.com/i, /js\.hsforms\.net/i, /hubspot/i] },
  { name: "Salesforce", category: "crm", patterns: [/salesforce\.com/i, /pardot\.com/i, /force\.com/i] },
  { name: "Mailchimp", category: "email", patterns: [/mailchimp\.com/i, /list-manage\.com/i, /mc\.us\d+\.list-manage/i] },
  { name: "ConvertKit", category: "email", patterns: [/convertkit\.com/i, /ck\.page/i] },
  { name: "ActiveCampaign", category: "email", patterns: [/activecampaign\.com/i, /trackcmp\.net/i] },
  { name: "Klaviyo", category: "email", patterns: [/klaviyo\.com/i, /static\.klaviyo/i] },
  { name: "Intercom", category: "support", patterns: [/intercom\.io/i, /widget\.intercom/i] },
  { name: "Zendesk", category: "support", patterns: [/zendesk\.com/i, /zdassets\.com/i] },
  { name: "Drift", category: "support", patterns: [/drift\.com/i, /js\.driftt\.com/i] },
  { name: "Calendly", category: "booking", patterns: [/calendly\.com/i, /assets\.calendly/i] },
  { name: "Acuity", category: "booking", patterns: [/acuityscheduling\.com/i] },
  { name: "Stripe", category: "payments", patterns: [/js\.stripe\.com/i, /checkout\.stripe/i] },
  { name: "PayPal", category: "payments", patterns: [/paypal\.com\/sdk/i, /paypalobjects/i] },
  { name: "Shopify", category: "ecommerce", patterns: [/cdn\.shopify\.com/i, /myshopify\.com/i] },
  { name: "WooCommerce", category: "ecommerce", patterns: [/woocommerce/i, /wp-content\/plugins\/woocommerce/i] },
  { name: "WordPress", category: "cms", patterns: [/wp-content/i, /wp-includes/i, /wordpress/i] },
  { name: "Webflow", category: "cms", patterns: [/webflow\.com/i, /assets\.website-files/i] },
  { name: "Squarespace", category: "cms", patterns: [/squarespace\.com/i, /static1\.squarespace/i] },
  { name: "Wix", category: "cms", patterns: [/wix\.com/i, /wixstatic\.com/i] },
  { name: "Google Analytics", category: "analytics", patterns: [/google-analytics\.com/i, /gtag\(/i, /googletagmanager/i] },
  { name: "Meta Pixel", category: "analytics", patterns: [/connect\.facebook\.net/i, /fbq\(/i] },
  { name: "TikTok Pixel", category: "analytics", patterns: [/analytics\.tiktok\.com/i, /ttq\.load/i] },
  { name: "LinkedIn Insight", category: "analytics", patterns: [/snap\.licdn\.com/i, /_linkedin_partner_id/i] },
  { name: "Hotjar", category: "analytics", patterns: [/hotjar\.com/i, /hj\(/i] },
  { name: "Segment", category: "analytics", patterns: [/segment\.com/i, /cdn\.segment\.io/i] },
  { name: "Kajabi", category: "course", patterns: [/kajabi\.com/i, /kajabi-app/i] },
  { name: "Teachable", category: "course", patterns: [/teachable\.com/i] },
  { name: "Thinkific", category: "course", patterns: [/thinkific\.com/i] },
  { name: "ClickFunnels", category: "funnel", patterns: [/clickfunnels\.com/i, /cf\.cdn\.clickfunnels/i] },
  { name: "Leadpages", category: "funnel", patterns: [/leadpages\.net/i, /lpcontent\.net/i] },
];

function detectTechStack(html: string): { name: string; category: string }[] {
  const found: { name: string; category: string }[] = [];
  for (const tech of TECH_PATTERNS) {
    if (tech.patterns.some((re) => re.test(html))) {
      found.push({ name: tech.name, category: tech.category });
    }
  }
  return found;
}

async function scrapeHomepage(domain: string): Promise<string | null> {
  const url = domain.startsWith("http") ? domain : `https://${domain}`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; ProspectIntentBot/1.0)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

async function getPerplexityIntent(company: string, domain?: string | null): Promise<{ summary: string; signals: string[] } | null> {
  const key = Deno.env.get("PERPLEXITY_API_KEY");
  if (!key) return null;
  const target = domain ? `${company} (${domain})` : company;
  try {
    const res = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "sonar",
        messages: [
          { role: "system", content: "You are a B2B sales intelligence analyst. Return ONLY a JSON object with two keys: summary (1 short sentence) and signals (array of 1-4 short signal strings like 'Hiring sales reps', 'Recent funding round', 'New product launch', 'Expanding to EU'). No prose." },
          { role: "user", content: `Recent buying-intent signals for ${target} in the last 90 days. Look for: hiring growth, funding, product launches, leadership changes, expansion. Respond as JSON only.` },
        ],
        max_tokens: 300,
        temperature: 0.2,
        search_recency_filter: "month",
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content: string = data?.choices?.[0]?.message?.content ?? "";
    const match = content.match(/\{[\s\S]*\}/);
    if (!match) return { summary: content.slice(0, 200), signals: [] };
    const parsed = JSON.parse(match[0]);
    return { summary: parsed.summary ?? "", signals: Array.isArray(parsed.signals) ? parsed.signals.slice(0, 4) : [] };
  } catch {
    return null;
  }
}

async function getZenserpHiringSignals(company: string): Promise<string[]> {
  const key = Deno.env.get("ZENSERP_API_KEY");
  if (!key) return [];
  try {
    const q = encodeURIComponent(`"${company}" (hiring OR "we're hiring" OR "open role" OR "join our team")`);
    const res = await fetch(`https://app.zenserp.com/api/v2/search?q=${q}&num=10&tbs=qdr:m`, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    const organic = Array.isArray(data?.organic) ? data.organic : [];
    const signals: string[] = [];
    const seen = new Set<string>();
    for (const r of organic.slice(0, 5)) {
      const title: string = r?.title ?? "";
      const url: string = r?.url ?? "";
      let label = "";
      if (/linkedin\.com\/jobs/i.test(url)) label = "Hiring (LinkedIn)";
      else if (/indeed\.com|glassdoor|greenhouse|lever\.co|ashbyhq/i.test(url)) label = "Active job postings";
      else if (/hiring|join our team|we'?re hiring/i.test(title)) label = `Hiring: ${title.slice(0, 60)}`;
      if (label && !seen.has(label)) { seen.add(label); signals.push(label); }
      if (signals.length >= 3) break;
    }
    return signals;
  } catch {
    return [];
  }
}

function computeIntentScore(tech: { name: string; category: string }[], signals: string[], hiringSignals: string[]): number {
  let score = 0;
  // Tech stack contributes up to 40
  if (tech.find((t) => t.category === "crm")) score += 12;
  if (tech.find((t) => t.category === "email")) score += 8;
  if (tech.find((t) => t.category === "analytics")) score += 6;
  if (tech.find((t) => t.category === "payments")) score += 8;
  if (tech.find((t) => ["funnel", "course", "booking"].includes(t.category))) score += 6;
  // Perplexity signals contribute up to 45
  score += Math.min(signals.length * 12, 45);
  // Hiring signals (Zenserp) contribute up to 15
  score += Math.min(hiringSignals.length * 8, 15);
  return Math.min(score, 100);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: userData } = await createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    }).auth.getUser();
    if (!userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const body = await req.json();
    const { result_id, company, domain } = body ?? {};
    if (!company) {
      return new Response(JSON.stringify({ error: "company required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Run scrape + perplexity + zenserp in parallel
    const [html, intent, hiringSignals] = await Promise.all([
      domain ? scrapeHomepage(domain) : Promise.resolve(null),
      getPerplexityIntent(company, domain),
      getZenserpHiringSignals(company),
    ]);

    const techStack = html ? detectTechStack(html) : [];
    const techNames = techStack.map((t) => t.name);
    const signals = intent?.signals ?? [];
    const score = computeIntentScore(techStack, signals, hiringSignals);

    const intentSignals = {
      summary: intent?.summary ?? "",
      signals: [...signals, ...hiringSignals],
      tech_categories: [...new Set(techStack.map((t) => t.category))],
      hiring: hiringSignals,
    };

    if (result_id) {
      await supabase
        .from("prospect_results")
        .update({
          intent_score: score,
          intent_signals: intentSignals,
          tech_stack: techNames,
          intent_enriched_at: new Date().toISOString(),
        })
        .eq("id", result_id)
        .eq("user_id", userData.user.id);
    }

    return new Response(
      JSON.stringify({ intent_score: score, intent_signals: intentSignals, tech_stack: techNames }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
