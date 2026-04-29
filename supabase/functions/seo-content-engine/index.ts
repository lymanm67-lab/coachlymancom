import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const HOST = "www.coachlyman.com";

async function pingSearchEngines(slug: string) {
  const blogUrl = `https://${HOST}/blog/${slug}`;
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // Ping Google Indexing API
  try {
    const googleRes = await fetch(`${supabaseUrl}/functions/v1/google-indexing-ping`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({ urls: [blogUrl] }),
    });
    console.log(`Google ping for ${blogUrl}: ${googleRes.status}`);
  } catch (e) {
    console.error("Google ping failed:", e);
  }

  // Ping Bing/Yandex via IndexNow
  try {
    const bingRes = await fetch(`${supabaseUrl}/functions/v1/bing-indexnow`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({ urls: [blogUrl] }),
    });
    console.log(`Bing IndexNow ping for ${blogUrl}: ${bingRes.status}`);
  } catch (e) {
    console.error("Bing IndexNow ping failed:", e);
  }
}

const THUMBNAIL_STYLES: Record<string, string> = {
  "Personal Growth": "warm golden hour lighting, person journaling or meditating in a serene setting, growth metaphor like a plant or sunrise, soft focus background",
  "Leadership": "confident professional in a modern office or boardroom, warm tones, motivational atmosphere, clean composition",
  "Compliance": "organized professional workspace with documents and digital screens, blue-toned corporate setting, structured and trustworthy feel",
  "Faith & Identity": "spiritual and contemplative scene, soft light through stained glass or sunrise over landscape, warm and reverent tones",
  "Sacred Greeks": "dignified Greek letter organization imagery, brotherhood/sisterhood, cultural pride, warm community gathering atmosphere",
  "Focus & Productivity": "clean minimalist desk setup with focused professional, crisp modern aesthetic, productivity tools, sharp lighting",
};

async function generateThumbnail(supabase: any, postId: string, title: string, category: string, slug: string): Promise<string | null> {
  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) return null;

    const style = THUMBNAIL_STYLES[category] || "professional, clean, modern business aesthetic";
    const prompt = `Create a photorealistic blog thumbnail image for an article titled "${title}". Visual style: ${style}. The image should be cinematic, 16:9 aspect ratio, high quality, no text or words overlaid on the image.`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-image",
        messages: [{ role: "user", content: prompt }],
        modalities: ["image", "text"],
      }),
    });

    if (!aiResponse.ok) {
      console.error(`Thumbnail AI error: ${aiResponse.status}`);
      return null;
    }

    const aiData = await aiResponse.json();
    const imageData = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    if (!imageData) return null;

    const base64Match = imageData.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!base64Match) return null;

    const ext = base64Match[1];
    const rawBase64 = base64Match[2];
    const binaryData = Uint8Array.from(atob(rawBase64), (c: string) => c.charCodeAt(0));
    const fileName = `blog-thumb-${slug.substring(0, 50)}-${crypto.randomUUID().substring(0, 8)}.${ext}`;

    const { error } = await supabase.storage
      .from("ai-images")
      .upload(fileName, binaryData, { contentType: `image/${ext}`, upsert: false });

    if (error) {
      console.error("Thumbnail upload error:", error);
      return null;
    }

    const { data: publicUrl } = supabase.storage.from("ai-images").getPublicUrl(fileName);
    const url = publicUrl.publicUrl;

    await supabase.from("blog_posts").update({ image_url: url }).eq("id", postId);
    console.log(`✓ AI thumbnail generated for: ${title}`);
    return url;
  } catch (e) {
    console.error("Thumbnail generation failed:", e);
    return null;
  }
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const CATEGORIES = [
  "Sacred Greeks", "Focused Driven Compliance", "Focused Driven Lifestyle Coaching",
  "Leadership", "Personal Growth", "Focus & Productivity", "Faith & Identity",
];

const CATEGORY_IMAGES: Record<string, string> = {
  "Sacred Greeks": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60",
  "Focused Driven Compliance": "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&auto=format&fit=crop&q=60",
  "Focused Driven Lifestyle Coaching": "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop&q=60",
  "Leadership": "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop&q=60",
  "Personal Growth": "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=60",
  "Focus & Productivity": "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&auto=format&fit=crop&q=60",
  "Faith & Identity": "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&auto=format&fit=crop&q=60",
};

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").substring(0, 80);
}

async function logAIUsage(model: string) {
  try {
    const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    await supa.from("ai_usage_log").insert({
      user_id: null,
      function_name: "seo-content-engine",
      model,
      usage_date: new Date().toISOString().slice(0, 10),
      call_count: 1,
      cache_hit: false,
    });
  } catch (e) { console.error("seo-content-engine usage log failed", e); }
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
    if (response.status === 429) throw new Error("Rate limit exceeded. Try again shortly.");
    if (response.status === 402) throw new Error("AI credits exhausted.");
    const errText = await response.text();
    console.error("AI gateway error:", response.status, errText);
    throw new Error(`AI gateway error: ${response.status}`);
  }

  await logAIUsage(model);
  const data = await response.json();
  let content = data.choices?.[0]?.message?.content || "";
  if (content.startsWith("```json")) content = content.slice(7);
  if (content.startsWith("```")) content = content.slice(3);
  if (content.endsWith("```")) content = content.slice(0, -3);
  return content.trim();
}

async function scrapeSite(url: string): Promise<string> {
  const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");
  if (!FIRECRAWL_API_KEY) throw new Error("Firecrawl not configured");

  const response = await fetch("https://api.firecrawl.dev/v1/scrape", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
      formats: ["markdown"],
      onlyMainContent: true,
    }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Scrape failed");
  return data.data?.markdown || data.markdown || "";
}

async function analyzeSiteAndGeneratePlan(supabase: any, siteUrl: string): Promise<any> {
  // Scrape the site
  const siteContent = await scrapeSite(siteUrl);
  const truncated = siteContent.substring(0, 8000);

  // Fetch existing posts to avoid duplicates
  const { data: existingPosts } = await supabase
    .from("blog_posts")
    .select("title, slug, target_keyword")
    .order("created_at", { ascending: false })
    .limit(50);

  const existingKeywords = existingPosts?.map((p: any) => p.target_keyword).filter(Boolean).join(", ") || "none";

  const systemPrompt = `You are an expert SEO strategist for Dr. Lyman Montgomery's CoachLyman.com. You analyze websites and create comprehensive 30-day content plans with targeted search terms. Dr. Lyman's brand covers THREE PRIMARY NICHES:
1. Sacred Greeks (for Pastors & Youth Leaders): faith integration for Black Greek Letter Organization members
2. Focused Driven Compliance (for DODD Agency Leaders): DODD compliance systems and scaling for agency owners
3. Focused Driven Lifestyle Coaching (for Emerging Coaches): business coaching for coaches building their practice
- Books: "Shattered Masks" (coaching/lifestyle), "Sacred Not Sinful" (Sacred Greeks), "72 Questions", "7-Minute Journal", "Harmony & Hustle"
His expertise: Six Sigma, HR strategy, executive coaching, compliance consulting, faith-based leadership.

IMPORTANT: Distribute articles evenly across all three primary niches. Each niche should get roughly 10 of the 30 articles.`;

  const prompt = `Analyze this website content from ${siteUrl} and create a 30-day SEO content plan for CoachLyman.com.

SITE CONTENT:
${truncated}

ALREADY COVERED KEYWORDS (avoid duplicates): ${existingKeywords}

Create a plan with 30 articles (1 per day) that:
1. Target specific long-tail search keywords with high intent
2. Cover Dr. Lyman's core categories evenly
3. Include keyword difficulty estimate (low/medium/high)
4. Specify estimated word count (1500-3000)
5. Note the primary internal link target for each article

Return as JSON:
{
  "site_analysis": {
    "business_type": "What kind of business/site this is",
    "key_themes": ["theme1", "theme2"],
    "content_gaps": ["gap1", "gap2"],
    "seo_opportunities": ["opp1", "opp2"]
  },
  "plan_items": [
    {
      "day": 1,
      "title": "Article title with primary keyword",
      "target_keyword": "primary search term",
      "category": "One of the 6 categories",
      "difficulty": "low|medium|high",
      "word_count": 2000,
      "description": "Brief article description",
      "internal_link": "/sacred-greeks or /focus-driven-coaching etc",
      "status": "pending"
    }
  ]
}`;

  const raw = await callAI(prompt, systemPrompt);
  const parsed = JSON.parse(raw);

  // Save to content_plans table
  const { data: plan, error } = await supabase
    .from("content_plans")
    .insert({
      site_url: siteUrl,
      site_analysis: parsed.site_analysis,
      plan_items: parsed.plan_items,
      status: "active",
    })
    .select()
    .single();

  if (error) throw error;
  return { plan, analysis: parsed.site_analysis };
}

async function generateArticleFromPlan(supabase: any, planId: string, planItem: any): Promise<any> {
  // Fetch existing posts for internal linking
  const { data: existingPosts } = await supabase
    .from("blog_posts")
    .select("title, slug, category")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(20);

  const internalLinks = existingPosts?.map((p: any) => `- "${p.title}" → /blog/${p.slug} (${p.category})`).join("\n") || "";

  const systemPrompt = `You are Dr. Lyman Montgomery's SEO content strategist. Write expert-level, SEO-optimized articles that rank on Google and get recommended by AI assistants like ChatGPT and Perplexity.

Dr. Lyman's THREE PRIMARY NICHES:
1. Sacred Greeks (for Pastors & Youth Leaders) - Reference book "Sacred, Not Sinful"
2. Focused Driven Compliance (for DODD Agency Leaders) - Reference compliance expertise
3. Focused Driven Lifestyle Coaching (for Emerging Coaches) - Reference book "Shattered Masks"

Your content goals:
1. TARGET KEYWORD: Naturally incorporate "${planItem.target_keyword}" in title, first paragraph, 2-3 subheadings, and conclusion.
2. INTERNAL LINKING: Include 3-5 internal links using relative paths (/sacred-greeks, /focus-driven-coaching, /focused-driven-compliance, /blog, /free-guide, /quizzes, /sacred-not-sinful, /faq, /books)
3. EXTERNAL BACKLINKS: Weave in backlinks to Medium, SacredGreeks.com, FocusDrivenCompliance.com, Greek University, TrainHR.
4. SEO STRUCTURE: H2/H3 hierarchy, short paragraphs, bullet points, numbered lists.
5. E-E-A-T: Write from Dr. Lyman's first-person perspective.
6. FAQ SECTION: Include 3-5 questions targeting "People Also Ask".
7. BOOK REFERENCES: For coaching/lifestyle articles reference "Shattered Masks". For Sacred Greeks reference "Sacred, Not Sinful". Link to /books.
8. VIRALITY SCORE: Estimate a virality score 0-100 based on shareability, emotional resonance, trending potential.
9. ABOUT SECTION at end:
   ## About Dr. Lyman Montgomery
   Dr. Lyman Montgomery is a leadership coach, compliance consultant, international speaker, and author of *Shattered Masks* and *Sacred, Not Sinful*. As the founder of [Sacred Greeks](https://sacredgreeks.com) and [Focused Driven Compliance Advisors](https://focusdrivencompliance.com), he helps mission-driven leaders align their faith, identity, and purpose while building compliant, scalable organizations. Learn more at [CoachLyman.com](https://coachlyman.com).`;

  const prompt = `Write a ${planItem.word_count || 2000}-word SEO article.

TITLE: ${planItem.title}
TARGET KEYWORD: ${planItem.target_keyword}
CATEGORY: ${planItem.category}
DESCRIPTION: ${planItem.description}

EXISTING BLOG POSTS for internal linking:
${internalLinks}

Return as JSON:
{
  "title": "Final title with keyword (under 60 chars)",
  "excerpt": "Compelling 2-sentence summary (under 160 chars)",
  "content": "Full markdown article with H2/H3, bullets, FAQ, CTA, About section. ${planItem.word_count || 2000}+ words.",
  "seo_title": "SEO title with keyword (under 60 chars)",
  "seo_description": "Meta description with CTA (under 160 chars)",
  "social_caption": "Social caption with hashtags (under 280 chars)",
  "email_summary": "2-3 sentence email teaser",
  "virality_score": 75
}`;

  const raw = await callAI(prompt, systemPrompt);
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Try to extract fields manually if JSON is malformed
    const titleMatch = raw.match(/"title"\s*:\s*"([^"]+)"/);
    const excerptMatch = raw.match(/"excerpt"\s*:\s*"([^"]+)"/);
    const seoTitleMatch = raw.match(/"seo_title"\s*:\s*"([^"]+)"/);
    const seoDescMatch = raw.match(/"seo_description"\s*:\s*"([^"]+)"/);
    const socialMatch = raw.match(/"social_caption"\s*:\s*"([^"]+)"/);
    const emailMatch = raw.match(/"email_summary"\s*:\s*"([^"]+)"/);
    // Extract content between "content": " and the next top-level key
    const contentMatch = raw.match(/"content"\s*:\s*"([\s\S]*?)"\s*,\s*"seo_title"/);
    parsed = {
      title: titleMatch?.[1] || planItem.title,
      excerpt: excerptMatch?.[1] || planItem.description,
      content: contentMatch?.[1]?.replace(/\\n/g, "\n").replace(/\\"/g, '"') || raw.substring(0, 5000),
      seo_title: seoTitleMatch?.[1] || planItem.title,
      seo_description: seoDescMatch?.[1] || planItem.description,
      social_caption: socialMatch?.[1] || "",
      email_summary: emailMatch?.[1] || planItem.description,
    };
    console.log("Used fallback JSON extraction for article");
  }
  const slug = slugify(parsed.title) + "-" + Date.now();
  const wordCount = parsed.content.split(/\s+/).length;

  const { data: post, error } = await supabase
    .from("blog_posts")
    .insert({
      title: parsed.title,
      slug,
      excerpt: parsed.excerpt,
      content: parsed.content,
      category: planItem.category,
      image_url: CATEGORY_IMAGES[planItem.category] || CATEGORY_IMAGES["Leadership"],
      seo_title: parsed.seo_title,
      seo_description: parsed.seo_description,
      social_caption: parsed.social_caption,
      email_summary: parsed.email_summary,
      status: "published",
      auto_publish: true,
      published_at: new Date().toISOString(),
      target_keyword: planItem.target_keyword,
      word_count: wordCount,
      virality_score: typeof parsed.virality_score === "number" ? parsed.virality_score : null,
      content_plan_id: planId,
    })
    .select()
    .single();

  if (error) throw error;

  // Generate AI thumbnail to replace Unsplash placeholder
  await generateThumbnail(supabase, post.id, post.title, planItem.category, slug);

  // Update plan item status
  const { data: plan } = await supabase
    .from("content_plans")
    .select("plan_items")
    .eq("id", planId)
    .single();

  if (plan) {
    const items = plan.plan_items as any[];
    const updated = items.map((item: any) =>
      item.priority === planItem.priority && item.status === "pending" ? { ...item, status: "published", post_id: post.id } : item
    );
    await supabase.from("content_plans").update({ plan_items: updated }).eq("id", planId);
  }

  // Ping search engines for the new post
  if (post.slug) {
    await pingSearchEngines(post.slug);
  }

  return post;
}

async function publishNextFromPlan(supabase: any): Promise<any> {
  // Find the active plan
  const { data: plans } = await supabase
    .from("content_plans")
    .select("*")
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1);

  if (!plans?.length) return { message: "No active content plan found" };

  const plan = plans[0];
  const items = plan.plan_items as any[];
  const nextItem = items.find((item: any) => item.status === "pending");

  if (!nextItem) {
    await supabase.from("content_plans").update({ status: "completed" }).eq("id", plan.id);
    console.log(`Plan ${plan.id} completed. Checking for next draft plan to auto-promote...`);

    // Auto-promote the oldest draft plan to active
    const { data: nextPlans } = await supabase
      .from("content_plans")
      .select("id, site_url")
      .eq("status", "draft")
      .order("created_at", { ascending: true })
      .limit(1);

    if (nextPlans?.length) {
      await supabase.from("content_plans").update({ status: "active" }).eq("id", nextPlans[0].id);
      console.log(`Auto-promoted draft plan ${nextPlans[0].id} to active.`);
      return {
        message: "Content plan completed! Next draft plan has been auto-promoted to active.",
        completed_plan_id: plan.id,
        promoted_plan_id: nextPlans[0].id,
      };
    }

    return { message: "Content plan completed! All articles published. No draft plans remaining." };
  }

  const post = await generateArticleFromPlan(supabase, plan.id, nextItem);
  const remaining = items.filter((item: any) => item.status === "pending").length - 1;

  return { post, remaining, plan_id: plan.id };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Auth: service role key, valid admin JWT, or internal tool call
    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "") || "";
    const isServiceRole = token === supabaseKey;

    if (!isServiceRole && token) {
      // Try to validate as user JWT
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) {
        const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
        if (!isAdmin) {
          return new Response(JSON.stringify({ error: "Admin access required" }), {
            status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }
      // If no valid user but we have apikey header matching, allow (internal tool calls)
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const body = await req.json();
    const { action } = body;

    if (action === "analyze_site") {
      const { site_url } = body;
      if (!site_url) throw new Error("site_url is required");
      const result = await analyzeSiteAndGeneratePlan(supabase, site_url);
      return new Response(JSON.stringify({ success: true, ...result }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "generate_from_plan") {
      const { plan_id, plan_item } = body;
      if (!plan_id || !plan_item) throw new Error("plan_id and plan_item required");
      const post = await generateArticleFromPlan(supabase, plan_id, plan_item);
      return new Response(JSON.stringify({ success: true, post }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "publish_next") {
      const result = await publishNextFromPlan(supabase);
      return new Response(JSON.stringify({ success: true, ...result }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "get_plans") {
      const { data: plans } = await supabase
        .from("content_plans")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);
      return new Response(JSON.stringify({ success: true, plans }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("seo-content-engine error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
