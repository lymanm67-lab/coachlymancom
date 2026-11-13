import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createAIGuard } from "../_shared/aiGuard.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").substring(0, 80) + "-" + Date.now();
}
async function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
  const supabase = createClient(supabaseUrl, serviceKey);

  const { plan_id, articles } = await req.json();

  // Get existing posts for internal linking
  const { data: existingPosts } = await supabase
    .from("blog_posts").select("title, slug, category")
    .eq("status", "published").order("published_at", { ascending: false }).limit(20);
  const internalLinks = existingPosts?.map((p: any) => `- "${p.title}" → /blog/${p.slug} (${p.category})`).join("\n") || "";

  const results: any[] = [];

  for (let i = 0; i < articles.length; i++) {
    const art = articles[i];
    console.log(`[${i+1}/${articles.length}] Publishing: ${art.title}`);
    if (i > 0) await sleep(5000);

    const systemPrompt = `You are Dr. Lyman Montgomery's SEO content strategist for CoachLyman.com. Write comprehensive articles of 1500+ words. Dr. Lyman is a leadership coach, entrepreneur advisor, and founder of FocusDrivenCompliance.com and SacredGreeks.com. He helps entrepreneurs, founders, and small business owners build focused, scalable businesses.

Requirements: TARGET KEYWORD: "${art.keyword}", 3-5 internal links, external backlinks to SacredGreeks.com and FocusDrivenCompliance.com, H2/H3 structure, FAQ section (3-5 questions), About Dr. Lyman Montgomery section. MINIMUM 1500 WORDS.`;

    const prompt = `Write a comprehensive 1800+ word SEO article: "${art.title}"
TARGET KEYWORD: ${art.keyword} | CATEGORY: ${art.category}
DESCRIPTION: ${art.description}

EXISTING BLOG POSTS for internal linking:
${internalLinks}

Write the FULL article with substantial depth. Do not abbreviate.`;

    try {
    const __guard = await createAIGuard({ req, functionName: "batch-publish", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
      const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-2.5-pro",
          messages: [{ role: "system", content: systemPrompt }, { role: "user", content: prompt }],
          tools: [{
            type: "function",
            function: {
              name: "publish_article",
              description: "Publish the article.",
              parameters: {
                type: "object",
                properties: {
                  title: { type: "string" }, excerpt: { type: "string" },
                  content: { type: "string", description: "Full markdown, 1500+ words" },
                  seo_title: { type: "string" }, seo_description: { type: "string" },
                  social_caption: { type: "string" }, email_summary: { type: "string" },
                },
                required: ["title", "excerpt", "content", "seo_title", "seo_description", "social_caption", "email_summary"],
                additionalProperties: false,
              },
            },
          }],
          tool_choice: { type: "function", function: { name: "publish_article" } },
        }),
      });

      if (!aiResponse.ok) {
        results.push({ title: art.title, status: "failed", error: `AI ${aiResponse.status}` });
        if (aiResponse.status === 402) break;
        continue;
      }

      const aiData = await aiResponse.json();
      let parsed: any;
      const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
      if (toolCall) {
        parsed = JSON.parse(toolCall.function.arguments);
      } else {
        let raw = aiData.choices?.[0]?.message?.content || "";
        raw = raw.replace(/^```json\s*\n?/i, "").replace(/\n?```\s*$/i, "").trim();
        parsed = JSON.parse(raw);
      }

      const wordCount = parsed.content.split(/\s+/).length;
      const slug = slugify(parsed.title || art.title);
      console.log(`✓ Generated "${parsed.title}" (${wordCount} words)`);

      const { data: post, error: insertErr } = await supabase.from("blog_posts").insert({
        title: parsed.title || art.title, slug, content: parsed.content, excerpt: parsed.excerpt,
        category: art.category, status: "published", published_at: new Date().toISOString(),
        seo_title: parsed.seo_title, seo_description: parsed.seo_description,
        social_caption: parsed.social_caption, email_summary: parsed.email_summary,
        target_keyword: art.keyword, word_count: wordCount, auto_publish: true,
      }).select("id").single();

      if (insertErr) { results.push({ title: art.title, status: "failed", error: insertErr.message }); continue; }

      // Update plan status
      if (plan_id) {
        const { data: plan } = await supabase.from("content_plans").select("plan_items").eq("id", plan_id).single();
        if (plan) {
          const items = plan.plan_items as any[];
          const item = items.find((it: any) => it.priority === art.priority);
          if (item) { item.status = "published"; item.post_id = post.id; }
          await supabase.from("content_plans").update({ plan_items: items }).eq("id", plan_id);
        }
      }

      // Thumbnail
      try {
        await sleep(2000);
        const thumbRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model: "google/gemini-2.5-flash-image", messages: [{ role: "user", content: `Photorealistic blog thumbnail for "${parsed.title}": professional, warm lighting, cinematic 16:9, no text overlay. ${art.category === "Compliance" ? "organized office setting" : art.category === "Faith & Identity" ? "faith-centered spiritual setting" : "leadership and community gathering"}` }], modalities: ["image", "text"] }),
        });
        if (thumbRes.ok) {
          const td = await thumbRes.json();
          const imgUrl = td.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          if (imgUrl) {
            const b64 = imgUrl.replace(/^data:image\/\w+;base64,/, "");
            const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
            const fn = `blog-thumb-${slug.substring(0, 50)}-${crypto.randomUUID().substring(0, 8)}.jpg`;
            await supabase.storage.from("ai-images").upload(fn, bytes, { contentType: "image/jpeg", upsert: true });
            const { data: pu } = supabase.storage.from("ai-images").getPublicUrl(fn);
            await supabase.from("blog_posts").update({ image_url: pu.publicUrl }).eq("id", post.id);
            console.log("✓ Thumbnail");
          }
        }
      } catch (e) { console.error("Thumb error:", e); }

      // Ping search engines
      const blogUrl = `https://www.coachlyman.com/blog/${slug}`;
      try { await fetch(`${supabaseUrl}/functions/v1/google-indexing-ping`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` }, body: JSON.stringify({ urls: [blogUrl] }) }); } catch {}
      try { await fetch(`${supabaseUrl}/functions/v1/bing-indexnow`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` }, body: JSON.stringify({ urls: [blogUrl] }) }); } catch {}

      // Auto-syndicate to Mastodon
      try {
        await sleep(2000);
        await fetch(`${supabaseUrl}/functions/v1/post-to-mastodon`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${serviceKey}` },
          body: JSON.stringify({ post_id: post.id }),
        });
        console.log("✓ Auto-syndicated to Mastodon");
      } catch (e) { console.error("Mastodon syndication error:", e); }

      results.push({ title: parsed.title, status: "success", wordCount, id: post.id });
      console.log(`✓ Published: ${parsed.title}`);
    } catch (e) {
      console.error(`Error:`, e);
      results.push({ title: art.title, status: "failed", error: e instanceof Error ? e.message : "Unknown" });
    }
  }

  const succeeded = results.filter(r => r.status === "success").length;
  console.log(`=== BATCH: ${succeeded}/${articles.length} succeeded ===`);
  return new Response(JSON.stringify({ results, succeeded, total: articles.length }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
