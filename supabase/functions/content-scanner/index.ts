import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SEARCH_QUERIES = [
  "renouncing Greek fraternity sorority faith Christian",
  "denouncing BGLO Black Greek Letter Organization",
  "leaving fraternity sorority Christian faith conflict",
  "renouncement Greek life testimony",
  "should Christians leave Greek organizations",
  "Greek life vs Christianity debate",
];

async function searchFirecrawl(query: string): Promise<any[]> {
  const apiKey = Deno.env.get("FIRECRAWL_API_KEY");
  if (!apiKey) throw new Error("FIRECRAWL_API_KEY not configured");

  const response = await fetch("https://api.firecrawl.dev/v1/search", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      limit: 5,
      scrapeOptions: { formats: ["markdown"] },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    console.error("Firecrawl search error:", data);
    return [];
  }

  return data.data || [];
}

async function logAIUsage(model: string) {
  try {
    const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    await supa.from("ai_usage_log").insert({
      user_id: null,
      function_name: "content-scanner",
      model,
      usage_date: new Date().toISOString().slice(0, 10),
      call_count: 1,
      cache_hit: false,
    });
  } catch (e) { console.error("content-scanner usage log failed", e); }
}

async function callAI(prompt: string, systemPrompt: string): Promise<string> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

  const model = "google/gemini-3-flash-preview";
  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error("AI gateway error:", response.status, errText);
    throw new Error(`AI gateway error: ${response.status}`);
  }

  await logAIUsage(model);
  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .substring(0, 80);
}

const UNSPLASH_IMAGES = [
  "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&auto=format&fit=crop&q=60",
];

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // --- Server-side admin authorization ---
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = claimsData.claims.sub as string;

    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });

    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // --- End admin authorization ---

    const { action, output_types } = await req.json();

    if (action === "evaluate_trends") {
      console.log("Starting trend evaluation...");

      const trendQueries = [
        "Greek fraternity faith controversy trending 2026",
        "BGLO renouncement viral social media",
        "Christian Greek life debate popular",
        "Black Greek Letter Organization news",
        "fraternity sorority faith testimony viral",
      ];

      const selectedQueries = trendQueries.sort(() => Math.random() - 0.5).slice(0, 3);
      const allResults: any[] = [];

      for (const query of selectedQueries) {
        const results = await searchFirecrawl(query);
        allResults.push(...results);
      }

      const uniqueResults = allResults
        .filter((r) => r.title || r.description)
        .slice(0, 10);

      if (uniqueResults.length === 0) {
        return new Response(
          JSON.stringify({ success: true, trends: [], message: "No trending content found" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const topicSummary = uniqueResults
        .map((r, i) => `${i + 1}. "${r.title || "Untitled"}" — ${r.url || "no url"}\n${(r.description || "").substring(0, 200)}`)
        .join("\n\n");

      const trendPrompt = `Analyze these online topics related to faith, Greek life, and renouncement/denouncement. Score each by virality potential and suggest which topics Dr. Lyman Montgomery should respond to.

FOUND TOPICS:
${topicSummary}

Return JSON (no markdown code blocks):
{
  "trends": [
    {
      "topic": "Short topic title (under 60 chars)",
      "source_title": "Original article/post title",
      "source_url": "URL of the source",
      "virality_score": 85,
      "virality_reason": "Why this is trending (1-2 sentences)",
      "sentiment": "positive|negative|neutral|mixed",
      "response_urgency": "high|medium|low",
      "suggested_angle": "How Dr. Lyman should respond (1-2 sentences)",
      "best_format": "blog|video|social|medium"
    }
  ],
  "overall_summary": "2-3 sentence summary of the current landscape",
  "top_recommendation": "The single best topic to respond to right now and why (2-3 sentences)"
}

Score virality 0-100 based on: recency, engagement potential, controversy level, relevance to Sacred Greeks audience, and shareability. Be honest — not everything is viral.`;

      const systemPrompt = `You are a content strategist specializing in faith-based content and Black Greek Letter Organizations. You analyze online discourse to identify trending topics and viral potential. Be data-driven, honest about scores, and strategic in recommendations.`;

      const raw = await callAI(trendPrompt, systemPrompt);
      let cleaned = raw.trim();
      if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
      if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
      if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);

      let trendData: any;
      try {
        trendData = JSON.parse(cleaned.trim());
      } catch (e) {
        console.error("Trend parse error:", e);
        trendData = { trends: [], overall_summary: "Failed to parse trend data", top_recommendation: "" };
      }

      // Sort by virality score descending
      if (trendData.trends) {
        trendData.trends.sort((a: any, b: any) => (b.virality_score || 0) - (a.virality_score || 0));
      }

      // Save as a task record
      await supabase
        .from("ai_content_tasks")
        .insert({
          task_type: "trend_evaluation",
          status: "completed",
          input_data: { queries_used: selectedQueries },
          output_data: trendData,
          completed_at: new Date().toISOString(),
        });

      return new Response(
        JSON.stringify({ success: true, ...trendData }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "scan_and_respond") {
      // Create task record
      const { data: task } = await supabase
        .from("ai_content_tasks")
        .insert({ task_type: "content_suggestion", status: "processing", input_data: { scan_type: "renouncement_denouncement" } })
        .select()
        .single();

      // Step 1: Search for content using multiple queries
      console.log("Starting web scan for renouncement/denouncement content...");
      const allResults: any[] = [];

      // Use 2-3 queries to get diverse results
      const selectedQueries = SEARCH_QUERIES.sort(() => Math.random() - 0.5).slice(0, 3);

      for (const query of selectedQueries) {
        console.log("Searching:", query);
        const results = await searchFirecrawl(query);
        allResults.push(...results);
      }

      console.log(`Found ${allResults.length} total results`);

      // Step 2: Summarize found content for the AI
      const contentSummary = allResults
        .filter((r) => r.markdown || r.description)
        .slice(0, 8)
        .map((r, i) => {
          const content = (r.markdown || "").substring(0, 1500);
          return `--- Source ${i + 1}: ${r.title || "Untitled"} (${r.url || "no url"}) ---\n${r.description || ""}\n${content}`;
        })
        .join("\n\n");

      if (!contentSummary.trim()) {
        await supabase
          .from("ai_content_tasks")
          .update({
            status: "completed",
            output_data: { message: "No relevant content found in this scan", sources: [] },
            completed_at: new Date().toISOString(),
          })
          .eq("id", task.id);

        return new Response(
          JSON.stringify({ success: true, message: "No relevant content found", results: [] }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Step 3: Generate response content
      const requestedTypes = output_types || ["blog", "video_script", "social", "medium"];
      const systemPrompt = `You are Dr. Lyman Montgomery, author of "Sacred, Not Sinful: A Case for Faith and Fraternity." You are a respected voice on the intersection of Christian faith and Black Greek Letter Organizations. You approach this topic with grace, authority, biblical grounding, and deep understanding of both BGLO culture and Christian theology.

Your position: Greek Life and faith are NOT mutually exclusive. You help believers in BGLOs understand that their membership can be sacred, purpose-driven, and aligned with their Christian walk. You address renouncement/denouncement arguments thoughtfully — never dismissively — while presenting a balanced, faith-filled perspective.

Tone: Warm, pastoral, scholarly, respectful of those who've left, but confident in your position.`;

      const outputs: any = {};

      // Generate blog post
      if (requestedTypes.includes("blog")) {
        const blogPrompt = `Based on the following content found online about renouncing/denouncing Greek life and faith conflicts, write a thoughtful response blog post for CoachLyman.com.

FOUND CONTENT:
${contentSummary}

Write a response blog post in JSON format (no markdown code blocks):
{
  "title": "Blog post title (under 60 chars)",
  "excerpt": "2-sentence summary (under 160 chars)",
  "content": "Full blog post in markdown, 800-1200 words. Address the arguments found, present your Sacred Greeks perspective, include scripture, end with a call to action.",
  "seo_title": "SEO title (under 60 chars)",
  "seo_description": "SEO meta (under 160 chars)",
  "social_caption": "Social media caption with hashtags (under 280 chars)",
  "email_summary": "Email teaser summary (2-3 sentences)",
  "sources_referenced": ["list of source URLs you're responding to"]
}`;

        const blogRaw = await callAI(blogPrompt, systemPrompt);
        let cleaned = blogRaw.trim();
        if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
        if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
        if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
        
        try {
          const blogData = JSON.parse(cleaned.trim());
          const slug = slugify(blogData.title) + "-" + Date.now();
          const imageUrl = UNSPLASH_IMAGES[Math.floor(Math.random() * UNSPLASH_IMAGES.length)];

          const { data: post } = await supabase
            .from("blog_posts")
            .insert({
              title: blogData.title,
              slug,
              excerpt: blogData.excerpt,
              content: blogData.content,
              category: "Sacred Greeks",
              image_url: imageUrl,
              seo_title: blogData.seo_title,
              seo_description: blogData.seo_description,
              social_caption: blogData.social_caption,
              email_summary: blogData.email_summary,
              status: "draft",
              auto_publish: false,
            })
            .select()
            .single();

          outputs.blog = { post_id: post?.id, title: blogData.title, slug };
        } catch (e) {
          console.error("Blog parse error:", e);
          outputs.blog = { error: "Failed to parse blog content" };
        }
      }

      // Generate video script
      if (requestedTypes.includes("video_script")) {
        const scriptPrompt = `Based on the following content found online about renouncing/denouncing Greek life, write a YouTube video script for Dr. Lyman Montgomery to record a response video.

FOUND CONTENT:
${contentSummary}

Write a video script in JSON format (no markdown code blocks):
{
  "video_title": "YouTube video title (compelling, under 70 chars)",
  "thumbnail_text": "Text overlay for thumbnail (3-5 words)",
  "hook": "Opening hook to grab attention (first 15 seconds, 2-3 sentences)",
  "script": "Full video script in markdown with ## section headers. Include timestamps like [0:00], [1:30], etc. Aim for a 8-12 minute video. Be conversational but authoritative.",
  "tags": ["relevant", "youtube", "tags"],
  "description": "YouTube video description with links and timestamps"
}`;

        const scriptRaw = await callAI(scriptPrompt, systemPrompt);
        let cleaned = scriptRaw.trim();
        if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
        if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
        if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
        
        try {
          outputs.video_script = JSON.parse(cleaned.trim());
        } catch (e) {
          console.error("Script parse error:", e);
          outputs.video_script = { error: "Failed to parse video script", raw: cleaned.substring(0, 500) };
        }
      }

      // Generate Medium article
      if (requestedTypes.includes("medium")) {
        const mediumPrompt = `Based on the following content found online about renouncing/denouncing Greek life, write a Medium article for Dr. Lyman Montgomery.

FOUND CONTENT:
${contentSummary}

Write a Medium-formatted article in JSON format (no markdown code blocks):
{
  "title": "Medium article title (compelling, thought-provoking)",
  "subtitle": "Medium subtitle",
  "content": "Full article in markdown. More editorial/essay style than a blog post. Use personal anecdotes, theological reasoning, and cultural analysis. 1200-2000 words. Include a personal sign-off.",
  "tags": ["5 Medium tags"],
  "call_to_action": "End CTA directing to CoachLyman.com or Sacred Greeks resources"
}`;

        const mediumRaw = await callAI(mediumPrompt, systemPrompt);
        let cleaned = mediumRaw.trim();
        if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
        if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
        if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
        
        try {
          outputs.medium = JSON.parse(cleaned.trim());
        } catch (e) {
          console.error("Medium parse error:", e);
          outputs.medium = { error: "Failed to parse Medium content" };
        }
      }

      // Generate social media responses
      if (requestedTypes.includes("social")) {
        const socialPrompt = `Based on the following content found online about renouncing/denouncing Greek life, create social media response content for Dr. Lyman Montgomery.

FOUND CONTENT:
${contentSummary}

Create social posts in JSON format (no markdown code blocks):
{
  "instagram_caption": "Instagram post caption (up to 2200 chars) with hashtags. Thoughtful, engaging, faith-based perspective.",
  "twitter_thread": ["Array of tweet-length posts (under 280 chars each) forming a thread. 5-8 tweets."],
  "linkedin_post": "Professional LinkedIn post (up to 1300 chars). More scholarly/professional tone.",
  "facebook_post": "Facebook post (conversational, community-building tone, up to 500 chars)"
}`;

        const socialRaw = await callAI(socialPrompt, systemPrompt);
        let cleaned = socialRaw.trim();
        if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
        if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
        if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
        
        try {
          outputs.social = JSON.parse(cleaned.trim());
        } catch (e) {
          console.error("Social parse error:", e);
          outputs.social = { error: "Failed to parse social content" };
        }
      }

      // Save results
      const sources = allResults.slice(0, 8).map((r) => ({
        title: r.title || "Untitled",
        url: r.url || "",
        description: r.description || "",
      }));

      await supabase
        .from("ai_content_tasks")
        .update({
          status: "completed",
          output_data: { outputs, sources, queries_used: selectedQueries },
          completed_at: new Date().toISOString(),
        })
        .eq("id", task.id);

      return new Response(
        JSON.stringify({ success: true, task_id: task.id, outputs, sources }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid action. Use: scan_and_respond, evaluate_trends" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Scanner error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
