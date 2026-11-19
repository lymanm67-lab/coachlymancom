import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const INDEXNOW_KEY = "coachlyman2026indexnow";
const INDEXNOW_API = "https://api.indexnow.org/indexnow";
const HOST = "www.coachlyman.com";
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;

const STATIC_URLS = [
  "", "/start", "/i-will-challenge", "/dodd-webinar", "/sacred-greeks", "/books", "/books/focused-driven-millionaire", "/training", "/press", "/blog",
  "/sacred-not-sinful", "/faqs", "/focus-driven-coaching",
  "/coaching-for-coaches", "/focused-driven-compliance", "/podcast", "/quizzes", "/i-will-framework",
  "/privacy-policy", "/terms-of-service", "/roi-calculator",
  "/free-guide", "/example-articles", "/pay", "/prism-budget",
  "/products", "/pricing", "/gifts", "/membership",
  "/strategy-call", "/leadership-assessment", "/results",
  "/compliance-scorecard", "/compliance-accelerator",
  "/reviews/submit", "/audio-library", "/webinar",
  "/rejection-advantage", "/rejection-advantage/assessment",
  "/rejection-advantage/value-score", "/rejection-advantage/scenarios",
  "/rejection-advantage/cold-leads",
  "/leadership-coaching", "/compliance-training", "/rejection-resilience",
  "/ebook/i-cant-to-i-will", "/ebook/sacred-greeks-field-guide",
  "/ebook/coachs-first-90-days", "/ebook/mask-you-wear-at-work",
  "/ebook/proof-pastoral-guide", "/faq",
  "/why-coach-lyman", "/case-studies", "/free-tools",
  "/enterprise", "/certification", "/success", "/price-sheet",
  "/find-your-market", "/market-report-2026",
  "/blog/8-highest-opportunity-agency-markets-2026",
  "/ebn", "/ebn/start", "/ebn/join", "/ebn/agendas", "/ebn/events",
  "/ebn/photos", "/ebn/videos", "/ebn/tbar", "/ebn/tbar/survey",
  "/ebn/tbar-committee", "/ebn/faq", "/ebn/businesses", "/ebn/scholarship",
  "/ebn/benefits", "/ebn/affiliates", "/ebn/history", "/ebn/documents",
  "/ebn/volunteer", "/ebn/text-reminders",
].map(p => `https://${HOST}${p}`);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Fetch published blog posts and active funnels in parallel
    const [postsResult, funnelsResult] = await Promise.all([
      supabase.from("blog_posts").select("slug").eq("status", "published"),
      supabase.from("funnels").select("slug").eq("is_active", true),
    ]);

    const blogUrls = (postsResult.data || []).map(
      (p: { slug: string }) => `https://${HOST}/blog/${p.slug}`
    );

    const funnelUrls = (funnelsResult.data || []).map(
      (f: { slug: string }) => `https://${HOST}/funnel/${f.slug}`
    );

    // Optionally accept extra URLs from request body
    let extraUrls: string[] = [];
    try {
      const body = await req.json();
      if (Array.isArray(body?.urls)) {
        extraUrls = body.urls.filter((u: string) => typeof u === "string" && u.startsWith("https://"));
      }
    } catch {
      // No body or invalid JSON — use defaults only
    }

    const allUrls = [...STATIC_URLS, ...blogUrls, ...funnelUrls, ...extraUrls];

    console.log(`Submitting ${allUrls.length} URLs to IndexNow (${blogUrls.length} blogs, ${funnelUrls.length} funnels)`);

    const response = await fetch(INDEXNOW_API, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key: INDEXNOW_KEY,
        keyLocation: KEY_LOCATION,
        urlList: allUrls,
      }),
    });

    const statusCode = response.status;
    let responseText = "";
    try { responseText = await response.text(); } catch { /* empty ok */ }

    const success = statusCode === 200 || statusCode === 202;

    const statusMessages: Record<number, string> = {
      200: "URLs submitted successfully",
      202: "Accepted — key validation pending",
      400: "Bad request — check URL format",
      403: "Key not valid — verify key file exists at site root",
      422: "URLs don't belong to the specified host",
      429: "Too many requests — try again later",
    };

    const message = statusMessages[statusCode] || `Unexpected status: ${statusCode}`;
    console.log(`IndexNow response: ${statusCode} — ${message}`);

    return new Response(
      JSON.stringify({
        success, statusCode, message,
        urlCount: allUrls.length,
        blogCount: blogUrls.length,
        funnelCount: funnelUrls.length,
        urls: allUrls,
        responseBody: responseText || undefined,
      }),
      {
        status: success ? 200 : 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("IndexNow ping error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
