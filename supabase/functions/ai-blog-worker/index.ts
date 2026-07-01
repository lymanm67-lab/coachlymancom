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

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const CATEGORIES = [
  "Sacred Greeks",
  "Focused Driven Compliance",
  "Focused Driven Lifestyle Coaching",
  "Leadership",
  "Personal Growth",
  "Focus & Productivity",
  "Faith & Identity",
];

const CATEGORY_IMAGES: Record<string, string[]> = {
  "Sacred Greeks": [
    "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1607013407627-6ee814329547?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1529390079861-591de354faf5?w=800&auto=format&fit=crop&q=60",
  ],
  "Focused Driven Compliance": [
    "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop&q=60",
  ],
  "Focused Driven Lifestyle Coaching": [
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&auto=format&fit=crop&q=60",
  ],
  "Leadership": [
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&auto=format&fit=crop&q=60",
  ],
  "Personal Growth": [
    "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=800&auto=format&fit=crop&q=60",
  ],
  "Focus & Productivity": [
    "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&auto=format&fit=crop&q=60",
  ],
  "Faith & Identity": [
    "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=800&auto=format&fit=crop&q=60",
  ],
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .substring(0, 80);
}

async function logAIUsage(model: string) {
  try {
    const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    await supa.from("ai_usage_log").insert({
      user_id: null,
      function_name: "ai-blog-worker",
      model,
      usage_date: new Date().toISOString().slice(0, 10),
      call_count: 1,
      cache_hit: false,
    });
  } catch (e) { console.error("ai-blog-worker usage log failed", e); }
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

async function generateBlogPost(supabase: any, taskId: string, requestedCategory?: string, trendTopic?: string, trendAngle?: string) {
  // Pull an approved money-keyword cluster (least-recently-used, weighted by priority)
  const { data: clusters } = await supabase
    .from("seo_keyword_clusters")
    .select("*")
    .eq("active", true)
    .order("last_used_at", { ascending: true, nullsFirst: true })
    .order("priority", { ascending: false })
    .limit(5);

  const cluster = clusters && clusters.length > 0
    ? clusters[Math.floor(Math.random() * Math.min(3, clusters.length))]
    : null;

  const pillarToCategory: Record<string, string> = {
    coaching: "Coaching",
    compliance: "Compliance",
    faith: "Sacred Greeks",
    geo: "Coaching",
  };
  const category = cluster
    ? (pillarToCategory[cluster.pillar] || "Coaching")
    : (requestedCategory && CATEGORIES.includes(requestedCategory) ? requestedCategory : CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)]);
  const images = CATEGORY_IMAGES[category] || Object.values(CATEGORY_IMAGES)[0];
  const imageUrl = images[Math.floor(Math.random() * images.length)];

  const clusterContext = cluster ? `\n\n=== APPROVED KEYWORD CLUSTER (MANDATORY) ===
Primary keyword: "${cluster.primary_keyword}"
Supporting keywords (use 2-3 naturally): ${(cluster.supporting_keywords || []).join(", ")}
${cluster.geo_modifier ? `Geo modifier: ${cluster.geo_modifier} (mention this location by name)` : ""}
Search intent: ${cluster.intent}
Primary internal link target: ${cluster.target_url || "/i-will-framework"}
Angle: ${cluster.content_angle || ""}

RULES:
- Title MUST contain the primary keyword exactly.
- First 100 words MUST contain the primary keyword.
- Include a strong internal link to ${cluster.target_url || "/i-will-framework"} using the primary keyword as anchor.
- Do NOT drift to generic self-help topics. Stay on this cluster.
=== END CLUSTER ===\n` : "";


  // Fetch existing published posts for internal linking
  const { data: existingPosts } = await supabase
    .from("blog_posts")
    .select("title, slug, category")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(20);

  const internalLinkContext = existingPosts?.length > 0
    ? `\n\nEXISTING BLOG POSTS for internal linking (use 3-5 of these as contextual internal links within the article body, using markdown links like [title](/blog/slug)):
${existingPosts.map((p: any) => `- "${p.title}" → /blog/${p.slug} (${p.category})`).join("\n")}`
    : "";

  const systemPrompt = `You are Dr. Lyman Montgomery's SEO content strategist, PR specialist, and publicist. Dr. Lyman is a leadership coach, entrepreneur advisor, and author who leads the Focused Driven Leadership Ecosystem. His brand covers THREE PRIMARY NICHES:

1. **Sacred Greeks** (for Pastors & Youth Leaders): Faith integration for Black Greek Letter Organization members. Helping pastors, youth leaders, and university professionals bridge Greek identity with spiritual calling.
2. **Focused Driven Compliance** (for DODD Service Providers & Founders): DODD compliance systems, scaling strategies, and operational excellence for founder-led service organizations and developmental disability providers.
3. **Focused Driven Lifestyle Coaching** (for Entrepreneurs & Emerging Coaches): Business coaching for entrepreneurs, coaches, and founders who want to build and scale their practice. Key book: "Shattered Masks" — a transformational guide on identity, authenticity, and breakthrough for founder-led growth.

KEY BOOKS TO REFERENCE:
- "Shattered Masks" — Dr. Lyman's popular book on shattering limiting identities. Reference under Coaching (life coaching) and Focused Driven Lifestyle (business coaching) articles.
- "Sacred, Not Sinful" — For Sacred Greeks articles about faith and Greek life.
- "72 Questions to Ask Before You Give Up" — For personal growth and coaching articles.
- "Harmony in the Hustle" — For lifestyle and work-life balance articles.
- "The 7-Minute Day Lifestyle Journal" — For productivity and daily habit articles.

Your content goals:
1. KEYWORD TARGETING: Research and naturally incorporate high-volume, low-competition keywords relevant to the category. Include primary keyword in title, first paragraph, and 2-3 subheadings.
2. INTERNAL LINKING: Always include 2-3 internal links using markdown format linking to relevant pages: /sacred-greeks, /focus-driven-coaching, /focused-driven-compliance, /blog, /free-guide, /quizzes, /sacred-not-sinful, /faq, /books
3. EXTERNAL BACKLINKS: Naturally weave in 2-4 of these high-value external backlinks where contextually relevant:
   - Medium article: https://medium.com/@drlyman/leading-with-faith-in-every-room (faith-based leadership)
   - Greek University speaker profile: reference Dr. Montgomery's speaking credentials
   - TrainHR speaker profile: reference HR/Six Sigma/executive training expertise
   - Focused Driven Compliance Advisors: https://focusdrivencompliance.com (compliance work)
   - SacredGreeks.com: https://sacredgreeks.com (faith + Greek life)
   - Article hub: https://coachlyman.com/blog (main media library)
4. SEO STRUCTURE: Use H2/H3 hierarchy, short paragraphs (2-3 sentences), bullet points, numbered lists, and a compelling meta description with a call-to-action.
5. E-E-A-T SIGNALS: Write from Dr. Lyman's first-person perspective to demonstrate Experience, Expertise, Authoritativeness, and Trustworthiness.
6. Write in a warm, authoritative, faith-informed voice. Be practical, direct, and inspiring.
7. BOOK REFERENCES: When writing Coaching/Lifestyle articles, naturally reference "Shattered Masks" and link to /books. For Sacred Greeks, reference "Sacred, Not Sinful". For productivity, reference "The 7-Minute Day Lifestyle Journal".
8. VIRALITY SCORE: At the end, estimate a virality score (0-100) based on the topic's shareability, emotional resonance, and trending potential.
9. ABOUT SECTION: Every article MUST end with an "About Dr. Lyman Montgomery" section (after the CTA) using this template:
   ## About Dr. Lyman Montgomery
   Dr. Lyman Montgomery is a leadership coach, compliance consultant, international speaker, and author of *Shattered Masks* and *Sacred, Not Sinful*. As the founder of [Sacred Greeks](https://sacredgreeks.com) and [Focused Driven Compliance Advisors](https://focusdrivencompliance.com), he helps mission-driven leaders align their faith, identity, and purpose while building compliant, scalable organizations. His integrated ecosystem—the [Focused Driven Leadership Ecosystem](/blog)—bridges personal growth, faith-based identity work, and operational excellence. Dr. Montgomery holds expertise in Six Sigma, HR strategy, and executive coaching, and has been featured on platforms including [Medium](https://medium.com/@drlyman/leading-with-faith-in-every-room), Greek University, and TrainHR Learning. Learn more and explore his work at [CoachLyman.com](https://coachlyman.com).`;

  const trendContext = trendTopic ? `\n\nIMPORTANT: This blog post is a DIRECT RESPONSE to a trending topic. The trending topic is: "${trendTopic}"${trendAngle ? `\nSuggested angle: ${trendAngle}` : ""}. Address this topic head-on in the post. Reference the trending discussion and provide Dr. Lyman's authoritative perspective.\n` : "";

  const prompt = `Write an SEO-optimized blog post in the category "${category}" for Dr. Lyman Montgomery's website CoachLyman.com.${clusterContext}${trendContext}${internalLinkContext}

IMPORTANT SEO REQUIREMENTS:
- Title must contain a primary keyword for the category
- Include 2-3 internal links to other pages on coachlyman.com (use relative paths like [Focused Driven Coaching](/focus-driven-coaching))
- CRITICAL: Include 3-5 contextual internal links to EXISTING blog posts listed above (use format like [post title](/blog/slug)). These cross-links are essential for SEO authority.
- Include 2-4 external backlinks to Dr. Lyman's profiles and articles (Medium, SacredGreeks.com, FocusDrivenCompliance.com, etc.)
- Structure content with H2 and H3 headers for featured snippet potential
- Include a FAQ section with 2-3 questions (great for "People Also Ask" rankings)
- End with a strong CTA directing readers to /free-guide or booking a clarity call
- MUST include the "About Dr. Lyman Montgomery" section at the very end of the article
- For Coaching/Lifestyle categories, reference the book "Shattered Masks" and link to /books
- For Sacred Greeks, reference "Sacred, Not Sinful" and link to /sacred-not-sinful

Return your response in this exact JSON format (no markdown code blocks):
{
  "title": "Blog post title with primary keyword (under 60 characters)",
  "excerpt": "A compelling 2-sentence summary with keyword (under 160 characters)",
  "content": "The full blog post in markdown format. Include ## and ### headers, bullet points, internal links, external backlinks, FAQ section, CTA, and the About Dr. Lyman Montgomery section at the end. Aim for 1200-1800 words for SEO depth.",
  "seo_title": "SEO optimized title with primary keyword (under 60 chars)",
  "seo_description": "SEO meta description with keyword and CTA (under 160 chars)",
  "social_caption": "An engaging social media caption with relevant hashtags (under 280 chars)",
  "email_summary": "A brief email-friendly summary with a teaser to read more (2-3 sentences)",
  "keywords": "comma-separated list of 5-8 target keywords for this post",
  "virality_score": 75
}`;

  try {
    const rawResponse = await callAI(prompt, systemPrompt);
    
    // Clean up response - remove markdown code blocks if present
    let cleaned = rawResponse.trim();
    if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
    if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
    if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
    cleaned = cleaned.trim();

    const parsed = JSON.parse(cleaned);
    const slug = slugify(parsed.title) + "-" + Date.now();

    // Always auto-publish for SEO indexing
    const autoPublish = true;

    // Extract primary keyword from the keywords list
    const keywords = parsed.keywords || "";
    const targetKeyword = keywords.split(",")[0]?.trim() || category;
    const wordCount = parsed.content ? Math.round(parsed.content.split(/\s+/).length) : null;

    const { data: post, error: postError } = await supabase
      .from("blog_posts")
      .insert({
        title: parsed.title,
        slug,
        excerpt: parsed.excerpt,
        content: parsed.content,
        category,
        image_url: imageUrl,
        seo_title: parsed.seo_title,
        seo_description: parsed.seo_description,
        social_caption: parsed.social_caption,
        email_summary: parsed.email_summary,
        target_keyword: targetKeyword,
        word_count: wordCount,
        virality_score: typeof parsed.virality_score === "number" ? parsed.virality_score : null,
        status: autoPublish ? "published" : "draft",
        auto_publish: autoPublish,
        published_at: autoPublish ? new Date().toISOString() : null,
      })
      .select()
      .single();

    if (postError) throw postError;

    if (cluster) {
      await supabase
        .from("seo_keyword_clusters")
        .update({ last_used_at: new Date().toISOString(), use_count: (cluster.use_count || 0) + 1 })
        .eq("id", cluster.id);
    }


    await supabase
      .from("ai_content_tasks")
      .update({
        status: "completed",
        output_data: { post_id: post.id, title: parsed.title, auto_published: autoPublish },
        related_post_id: post.id,
        completed_at: new Date().toISOString(),
      })
      .eq("id", taskId);

    // Ping search engines for the new post
    if (autoPublish && post.slug) {
      await pingSearchEngines(post.slug);
    }

    return post;
  } catch (error) {
    console.error("Blog generation error:", error);
    await supabase
      .from("ai_content_tasks")
      .update({
        status: "failed",
        error_message: error instanceof Error ? error.message : "Unknown error",
        completed_at: new Date().toISOString(),
      })
      .eq("id", taskId);
    throw error;
  }
}

async function generateContentSuggestions(supabase: any, taskId: string) {
  const systemPrompt = `You are a content strategist for Dr. Lyman Montgomery's Focused Driven Leadership Ecosystem.`;

  const prompt = `Suggest 5 blog post ideas for Dr. Lyman Montgomery's website. Cover topics across leadership coaching, DODD compliance, Sacred Greeks (faith + Greek life), and personal growth.

Return as JSON (no markdown code blocks):
{
  "suggestions": [
    { "title": "Post title", "category": "Category", "description": "Brief description of what to cover", "priority": "high/medium/low" }
  ]
}`;

  try {
    const rawResponse = await callAI(prompt, systemPrompt);
    let cleaned = rawResponse.trim();
    if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
    if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
    if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
    const parsed = JSON.parse(cleaned.trim());

    await supabase
      .from("ai_content_tasks")
      .update({
        status: "completed",
        output_data: parsed,
        completed_at: new Date().toISOString(),
      })
      .eq("id", taskId);

    return parsed;
  } catch (error) {
    console.error("Suggestions error:", error);
    await supabase
      .from("ai_content_tasks")
      .update({
        status: "failed",
        error_message: error instanceof Error ? error.message : "Unknown error",
        completed_at: new Date().toISOString(),
      })
      .eq("id", taskId);
    throw error;
  }
}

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

    const { action, category, trend_topic, trend_angle } = await req.json();

    if (action === "generate_blog") {
      // Create task record
      const { data: task } = await supabase
        .from("ai_content_tasks")
        .insert({ task_type: "blog_post", status: "processing", input_data: trend_topic ? { trend_topic, trend_angle } : {} })
        .select()
        .single();

      const post = await generateBlogPost(supabase, task.id, category, trend_topic, trend_angle);
      return new Response(JSON.stringify({ success: true, post }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "generate_suggestions") {
      const { data: task } = await supabase
        .from("ai_content_tasks")
        .insert({ task_type: "content_suggestion", status: "processing" })
        .select()
        .single();

      const suggestions = await generateContentSuggestions(supabase, task.id);
      return new Response(JSON.stringify({ success: true, suggestions }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "publish_post") {
      const { post_id } = await req.json().catch(() => ({}));
      // Re-parse since we already consumed the body
      const body = JSON.parse(await new Response(req.body).text().catch(() => "{}"));
      
      return new Response(JSON.stringify({ error: "Use the direct update endpoint" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "weekly_batch") {
      // Generate 1 blog post + suggestions
      const { data: blogTask } = await supabase
        .from("ai_content_tasks")
        .insert({ task_type: "blog_post", status: "processing" })
        .select()
        .single();

      const { data: sugTask } = await supabase
        .from("ai_content_tasks")
        .insert({ task_type: "content_suggestion", status: "processing" })
        .select()
        .single();

      const [post, suggestions] = await Promise.all([
        generateBlogPost(supabase, blogTask.id),
        generateContentSuggestions(supabase, sugTask.id),
      ]);

      return new Response(
        JSON.stringify({ success: true, post, suggestions }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "score_thumbnails") {
      // Fetch all posts with images
      const { data: postsWithImages, error: fetchErr } = await supabase
        .from("blog_posts")
        .select("id, title, category, image_url, excerpt")
        .not("image_url", "is", null)
        .order("created_at", { ascending: false })
        .limit(50);

      if (fetchErr) throw fetchErr;

      const thumbnailSystemPrompt = `You are a digital marketing expert specializing in visual content optimization and click-through rate (CTR) analysis. You evaluate blog post thumbnail images based on their potential to attract clicks on social media, search results, and blog listings.`;

      const thumbnailPrompt = `Evaluate each of the following blog posts' thumbnail images for click-through potential. For each post, score the thumbnail from 0-100 based on these criteria:

1. **Visual Relevance** (0-25): How well does the image URL/category match the blog topic?
2. **Emotional Appeal** (0-25): Does the image type evoke curiosity, urgency, or connection?
3. **Contrast & Standout** (0-25): Would this type of image stand out in a feed or search results?
4. **Brand Alignment** (0-25): Does the image fit Dr. Lyman Montgomery's professional coaching/faith brand?

Posts to evaluate:
${postsWithImages.map((p: any, i: number) => `${i + 1}. Title: "${p.title}" | Category: ${p.category} | Image: ${p.image_url} | Excerpt: ${p.excerpt || "N/A"}`).join("\n")}

Return as JSON (no markdown code blocks):
{
  "scores": [
    {
      "post_id": "the post id",
      "score": 75,
      "grade": "A/B/C/D/F",
      "strengths": "Brief strength note",
      "weaknesses": "Brief weakness note",
      "suggestion": "One-line improvement suggestion"
    }
  ]
}`;

      const rawResponse = await callAI(thumbnailPrompt, thumbnailSystemPrompt);
      let cleaned = rawResponse.trim();
      if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
      if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
      if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
      const parsed = JSON.parse(cleaned.trim());

      // Map post IDs into the response
      const scoresWithIds = parsed.scores.map((s: any, i: number) => ({
        ...s,
        post_id: postsWithImages[i]?.id || s.post_id,
        title: postsWithImages[i]?.title,
        image_url: postsWithImages[i]?.image_url,
      }));

      return new Response(
        JSON.stringify({ success: true, scores: scoresWithIds }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid action. Use: generate_blog, generate_suggestions, weekly_batch, score_thumbnails" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Worker error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
