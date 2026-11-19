import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const INDEXING_API_URL = "https://indexing.googleapis.com/v3/urlNotifications:publish";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/indexing";

// Base64url encode
function base64url(data: Uint8Array): string {
  return btoa(String.fromCharCode(...data))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// Create a JWT for Google service account auth
async function createServiceAccountJWT(
  clientEmail: string,
  privateKeyPem: string
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: clientEmail,
    scope: SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };

  const encoder = new TextEncoder();
  const headerB64 = base64url(encoder.encode(JSON.stringify(header)));
  const payloadB64 = base64url(encoder.encode(JSON.stringify(payload)));
  const unsignedToken = `${headerB64}.${payloadB64}`;

  // Import the private key - handle escaped newlines and quotes from env vars
  let cleanKey = privateKeyPem;
  // Remove surrounding quotes if present
  if (cleanKey.startsWith('"') && cleanKey.endsWith('"')) {
    cleanKey = cleanKey.slice(1, -1);
  }
    cleanKey = cleanKey.replace(/\\n/g, "\n").trim();
    let pemContent = cleanKey
      .replace(/-----BEGIN PRIVATE KEY-----/g, "")
      .replace(/-----END PRIVATE KEY-----/g, "")
      .replace(/[^A-Za-z0-9+/=]/g, "");
    
    // Ensure we start at the correct base64 offset (PKCS8 keys start with "MII")
    const miiIdx = pemContent.indexOf("MII");
    if (miiIdx > 0) pemContent = pemContent.substring(miiIdx);
  
  const binaryStr = atob(pemContent);
  const binaryKey = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    binaryKey[i] = binaryStr.charCodeAt(i);
  }

  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    binaryKey,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    encoder.encode(unsignedToken)
  );

  const signatureB64 = base64url(new Uint8Array(signature));
  return `${unsignedToken}.${signatureB64}`;
}

// Exchange JWT for access token
async function getAccessToken(
  clientEmail: string,
  privateKey: string
): Promise<string> {
  const jwt = await createServiceAccountJWT(clientEmail, privateKey);

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Token exchange failed: ${res.status} ${err}`);
  }

  const data = await res.json();
  return data.access_token;
}

// Ping Google Indexing API for a single URL
async function pingUrl(
  accessToken: string,
  url: string,
  type: "URL_UPDATED" | "URL_DELETED" = "URL_UPDATED"
): Promise<{ url: string; success: boolean; error?: string }> {
  try {
    const res = await fetch(INDEXING_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url, type }),
    });

    if (!res.ok) {
      const err = await res.text();
      return { url, success: false, error: `${res.status}: ${err}` };
    }

    await res.json();
    return { url, success: true };
  } catch (e) {
    return { url, success: false, error: e instanceof Error ? e.message : "Unknown" };
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    let clientEmail = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_EMAIL");
    let privateKey = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY");

    if (!clientEmail || !privateKey) {
      throw new Error(
        "Missing GOOGLE_SERVICE_ACCOUNT_EMAIL or GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY secrets"
      );
    }

    // Auto-extract from JSON if the secret contains the full service account JSON
    try {
      const parsed = JSON.parse(privateKey);
      if (parsed.private_key) {
        privateKey = parsed.private_key;
        if (parsed.client_email) clientEmail = parsed.client_email;
        console.log("Extracted private_key from JSON service account");
      }
    } catch {
      // Not JSON, use as-is
    }

    // Fetch published blog post slugs from database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: posts } = await supabase
      .from("blog_posts")
      .select("slug")
      .eq("status", "published");

    const blogUrls = (posts || []).map(
      (p: { slug: string }) => `https://www.coachlyman.com/blog/${p.slug}`
    );

    // Only ping URLs on www.coachlyman.com (we have verified ownership)
    const sitePages = [
      "https://www.coachlyman.com",
      "https://www.coachlyman.com/start",
      "https://www.coachlyman.com/i-will-challenge",
      "https://www.coachlyman.com/dodd-webinar",
      "https://www.coachlyman.com/sacred-greeks",
      "https://www.coachlyman.com/books",
      "https://www.coachlyman.com/books/focused-driven-millionaire",
      "https://www.coachlyman.com/training",
      "https://www.coachlyman.com/press",
      "https://www.coachlyman.com/blog",
      "https://www.coachlyman.com/sacred-not-sinful",
      "https://www.coachlyman.com/faqs",
      "https://www.coachlyman.com/focus-driven-coaching",
      "https://www.coachlyman.com/coaching-for-coaches",
      "https://www.coachlyman.com/focused-driven-compliance",
      "https://www.coachlyman.com/compliance-scorecard",
      "https://www.coachlyman.com/compliance-accelerator",
      "https://www.coachlyman.com/podcast",
      "https://www.coachlyman.com/i-will-framework",
      "https://www.coachlyman.com/quizzes",
      "https://www.coachlyman.com/privacy-policy",
      "https://www.coachlyman.com/terms-of-service",
      "https://www.coachlyman.com/roi-calculator",
      "https://www.coachlyman.com/prism-budget",
      "https://www.coachlyman.com/products",
      "https://www.coachlyman.com/pricing",
      "https://www.coachlyman.com/gifts",
      "https://www.coachlyman.com/membership",
      "https://www.coachlyman.com/strategy-call",
      "https://www.coachlyman.com/free-guide",
      "https://www.coachlyman.com/leadership-assessment",
      "https://www.coachlyman.com/results",
      "https://www.coachlyman.com/example-articles",
      "https://www.coachlyman.com/reviews/submit",
      "https://www.coachlyman.com/audio-library",
      "https://www.coachlyman.com/webinar",
      "https://www.coachlyman.com/rejection-advantage",
      "https://www.coachlyman.com/rejection-advantage/assessment",
      "https://www.coachlyman.com/rejection-advantage/value-score",
      "https://www.coachlyman.com/rejection-advantage/scenarios",
      "https://www.coachlyman.com/rejection-advantage/cold-leads",
      "https://www.coachlyman.com/leadership-coaching",
      "https://www.coachlyman.com/compliance-training",
      "https://www.coachlyman.com/rejection-resilience",
      "https://www.coachlyman.com/ebook/i-cant-to-i-will",
      "https://www.coachlyman.com/ebook/sacred-greeks-field-guide",
      "https://www.coachlyman.com/ebook/coachs-first-90-days",
      "https://www.coachlyman.com/ebook/mask-you-wear-at-work",
      "https://www.coachlyman.com/ebook/proof-pastoral-guide",
      "https://www.coachlyman.com/why-coach-lyman",
      "https://www.coachlyman.com/case-studies",
      "https://www.coachlyman.com/free-tools",
      "https://www.coachlyman.com/enterprise",
      "https://www.coachlyman.com/certification",
      "https://www.coachlyman.com/success",
      "https://www.coachlyman.com/price-sheet",
      "https://www.coachlyman.com/find-your-market",
      "https://www.coachlyman.com/market-report-2026",
      "https://www.coachlyman.com/blog/8-highest-opportunity-agency-markets-2026",
      "https://www.coachlyman.com/ebn",
      "https://www.coachlyman.com/ebn/start",
      "https://www.coachlyman.com/ebn/join",
      "https://www.coachlyman.com/ebn/agendas",
      "https://www.coachlyman.com/ebn/events",
      "https://www.coachlyman.com/ebn/photos",
      "https://www.coachlyman.com/ebn/videos",
      "https://www.coachlyman.com/ebn/tbar",
      "https://www.coachlyman.com/ebn/tbar/survey",
      "https://www.coachlyman.com/ebn/tbar-committee",
      "https://www.coachlyman.com/ebn/faq",
      "https://www.coachlyman.com/ebn/businesses",
      "https://www.coachlyman.com/ebn/scholarship",
      "https://www.coachlyman.com/ebn/benefits",
      "https://www.coachlyman.com/ebn/affiliates",
      "https://www.coachlyman.com/ebn/history",
      "https://www.coachlyman.com/ebn/documents",
      "https://www.coachlyman.com/ebn/volunteer",
      "https://www.coachlyman.com/ebn/text-reminders",
    ];

    const urlsToPing = [...sitePages, ...blogUrls];

    console.log(`Pinging ${urlsToPing.length} URLs to Google Indexing API`);

    // Get access token
    const accessToken = await getAccessToken(clientEmail, privateKey);

    // Ping all URLs (Google has a daily quota of 200 requests)
    const results = [];
    for (const url of urlsToPing.slice(0, 50)) {
      const result = await pingUrl(accessToken, url);
      results.push(result);
      console.log(
        `${result.success ? "✓" : "✗"} ${url}${result.error ? ` — ${result.error}` : ""}`
      );
    }

    const succeeded = results.filter((r) => r.success).length;
    const failed = results.filter((r) => !r.success).length;

    return new Response(
      JSON.stringify({
        success: true,
        total: results.length,
        succeeded,
        failed,
        results,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Google indexing ping error:", error);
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
