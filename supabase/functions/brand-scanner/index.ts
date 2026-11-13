import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createAIGuard } from "../_shared/aiGuard.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const __guard = await createAIGuard({ req, functionName: "brand-scanner", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    const { url, action } = await req.json();

    if (action === "scan") {
      if (!url || typeof url !== "string") {
        return new Response(JSON.stringify({ error: "URL is required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");
      if (!FIRECRAWL_API_KEY) throw new Error("FIRECRAWL_API_KEY is not configured");

      const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
      if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

      // Step 1: Scrape website with Firecrawl (branding + markdown + links)
      console.log("Scraping URL:", url);
      const scrapeResp = await fetch("https://api.firecrawl.dev/v2/scrape", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url,
          formats: ["markdown", "links", "branding"],
          onlyMainContent: false,
        }),
      });

      if (!scrapeResp.ok) {
        const errText = await scrapeResp.text();
        console.error("Firecrawl scrape error:", scrapeResp.status, errText);
        throw new Error(`Website scan failed (${scrapeResp.status})`);
      }

      const scrapeData = await scrapeResp.json();
      const markdown = scrapeData.data?.markdown || scrapeData.markdown || "";
      const branding = scrapeData.data?.branding || scrapeData.branding || null;
      const links = scrapeData.data?.links || scrapeData.links || [];
      const metadata = scrapeData.data?.metadata || scrapeData.metadata || {};

      // Step 2: Map site to discover pages
      console.log("Mapping site URLs...");
      let sitePages: string[] = [];
      try {
        const mapResp = await fetch("https://api.firecrawl.dev/v2/map", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ url, limit: 50, includeSubdomains: false }),
        });
        if (mapResp.ok) {
          const mapData = await mapResp.json();
          sitePages = mapData.links || [];
        }
      } catch (e) {
        console.warn("Map failed, continuing:", e);
      }

      // Step 3: AI analysis of extracted brand data
      const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            {
              role: "system",
              content: `You are a brand intelligence analyst. Analyze the provided website data and extract a comprehensive brand profile. Return structured data using the provided tool.`,
            },
            {
              role: "user",
              content: `Analyze this website and extract brand intelligence:

URL: ${url}
Title: ${metadata.title || "N/A"}
Description: ${metadata.description || "N/A"}

Branding data extracted:
${JSON.stringify(branding, null, 2)}

Page content (first 3000 chars):
${markdown.substring(0, 3000)}

Site pages found (${sitePages.length}):
${sitePages.slice(0, 20).join("\n")}

Internal links found:
${links.slice(0, 15).join("\n")}`,
            },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "extract_brand_profile",
                description: "Extract comprehensive brand intelligence from website data",
                parameters: {
                  type: "object",
                  properties: {
                    business_name: { type: "string", description: "Business or brand name" },
                    industry: { type: "string", description: "Industry or niche" },
                    business_type: { type: "string", description: "B2B, B2C, B2B2C, etc." },
                    tagline: { type: "string", description: "Main tagline or value proposition" },
                    description: { type: "string", description: "1-2 sentence business description" },
                    target_audience: {
                      type: "array",
                      items: { type: "string" },
                      description: "Key audience segments",
                    },
                    brand_voice: {
                      type: "object",
                      properties: {
                        tone: { type: "string", description: "Primary brand tone (e.g., professional, friendly, authoritative)" },
                        personality_traits: { type: "array", items: { type: "string" }, description: "3-5 brand personality traits" },
                        writing_style: { type: "string", description: "Description of writing style" },
                      },
                      required: ["tone", "personality_traits", "writing_style"],
                    },
                    products_services: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          name: { type: "string" },
                          description: { type: "string" },
                        },
                        required: ["name", "description"],
                      },
                      description: "Key products or services offered",
                    },
                    unique_selling_points: {
                      type: "array",
                      items: { type: "string" },
                      description: "Key differentiators and USPs",
                    },
                    social_media_topics: {
                      type: "array",
                      items: { type: "string" },
                      description: "10-15 suggested social media content topics based on brand",
                    },
                    recommended_hashtags: {
                      type: "array",
                      items: { type: "string" },
                      description: "15-20 recommended hashtags with # prefix",
                    },
                    content_pillars: {
                      type: "array",
                      items: { type: "string" },
                      description: "3-5 content pillars for social strategy",
                    },
                  },
                  required: [
                    "business_name",
                    "industry",
                    "business_type",
                    "description",
                    "target_audience",
                    "brand_voice",
                    "products_services",
                    "unique_selling_points",
                    "social_media_topics",
                    "recommended_hashtags",
                    "content_pillars",
                  ],
                  additionalProperties: false,
                },
              },
            },
          ],
          tool_choice: { type: "function", function: { name: "extract_brand_profile" } },
        }),
      });

      if (!aiResp.ok) {
        if (aiResp.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (aiResp.status === 402) {
          return new Response(JSON.stringify({ error: "AI usage limit reached. Please add credits." }), {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const t = await aiResp.text();
        console.error("AI gateway error:", aiResp.status, t);
        throw new Error("AI analysis failed");
      }

      const aiData = await aiResp.json();
      const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
      if (!toolCall) throw new Error("No analysis result");

      const brandProfile = JSON.parse(toolCall.function.arguments);

      return new Response(
        JSON.stringify({
          brand_profile: brandProfile,
          branding: branding,
          site_pages: sitePages.slice(0, 30),
          metadata,
          scanned_at: new Date().toISOString(),
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("brand-scanner error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
