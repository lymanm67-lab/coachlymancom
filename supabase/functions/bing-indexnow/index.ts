import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// IndexNow API key — must match the key file at https://www.coachlyman.com/{key}.txt
const INDEXNOW_KEY = "coachlyman2026indexnow";
const INDEXNOW_API = "https://api.indexnow.org/indexnow";
const HOST = "www.coachlyman.com";
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;

const SITE_URLS = [
  `https://${HOST}`,
  `https://${HOST}/sacred-greeks`,
  `https://${HOST}/books`,
  `https://${HOST}/training`,
  `https://${HOST}/press`,
  `https://${HOST}/blog`,
  `https://${HOST}/sacred-not-sinful`,
  `https://${HOST}/faqs`,
  `https://${HOST}/focus-driven-coaching`,
  `https://${HOST}/focused-driven-compliance`,
  `https://${HOST}/podcast`,
  `https://${HOST}/quizzes`,
  `https://${HOST}/privacy-policy`,
  `https://${HOST}/terms-of-service`,
  `https://${HOST}/roi-calculator`,
  `https://${HOST}/free-guide`,
  `https://${HOST}/example-articles`,
  `https://${HOST}/pay`,
  `https://${HOST}/prism-budget`,
];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Fetch published blog post slugs from database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: posts } = await supabase
      .from("blog_posts")
      .select("slug")
      .eq("status", "published");

    const blogUrls = (posts || []).map(
      (p: { slug: string }) => `https://${HOST}/blog/${p.slug}`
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

    const allUrls = [...SITE_URLS, ...blogUrls, ...extraUrls];

    console.log(`Submitting ${allUrls.length} URLs to IndexNow (Bing/Yandex)`);

    // IndexNow batch API — submit up to 10,000 URLs at once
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
    try {
      responseText = await response.text();
    } catch {
      // empty response is normal for 200/202
    }

    // IndexNow returns:
    // 200 = OK, URLs submitted
    // 202 = Accepted, key validation pending
    // 400 = Bad request
    // 403 = Key not valid
    // 422 = URLs don't belong to host
    // 429 = Too many requests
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
        success,
        statusCode,
        message,
        urlCount: allUrls.length,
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
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
