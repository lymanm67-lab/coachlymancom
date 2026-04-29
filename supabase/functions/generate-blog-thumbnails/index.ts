import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const CATEGORY_STYLES: Record<string, string> = {
  "Personal Growth": "warm golden hour lighting, person journaling or meditating in a serene setting, growth metaphor like a plant or sunrise, soft focus background",
  "Leadership": "confident professional in a modern office or boardroom, warm tones, motivational atmosphere, clean composition",
  "Compliance": "organized professional workspace with documents and digital screens, blue-toned corporate setting, structured and trustworthy feel",
  "Faith & Identity": "spiritual and contemplative scene, soft light through stained glass or sunrise over landscape, warm and reverent tones",
  "Sacred Greeks": "dignified Greek letter organization imagery, brotherhood/sisterhood, cultural pride, warm community gathering atmosphere",
  "Focus & Productivity": "clean minimalist desk setup with focused professional, crisp modern aesthetic, productivity tools, sharp lighting",
  "coaching": "dynamic one-on-one coaching session, mentor and mentee in conversation, warm professional atmosphere, motivational energy, natural lighting",
};

function buildPrompt(title: string, category: string): string {
  const style = CATEGORY_STYLES[category] || "professional, clean, modern business aesthetic";
  return `Create a photorealistic blog thumbnail image for an article titled "${title}". Visual style: ${style}. The image should be cinematic, 16:9 aspect ratio, high quality, no text or words overlaid on the image. Make it visually distinct and compelling.`;
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Admin auth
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
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    const { data: isAdmin } = await adminClient.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });

    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { post_ids, quality, limit = 4, offset = 0, only_unsplash = true } = await req.json();
    const model = quality === "high"
      ? "google/gemini-3-pro-image-preview"
      : "google/gemini-2.5-flash-image";

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Fetch target posts
    let query = adminClient
      .from("blog_posts")
      .select("id, title, category, slug, image_url")
      .eq("status", "published");

    if (post_ids && post_ids.length > 0) {
      query = query.in("id", post_ids);
    }

    const { data: allPosts, error: postsError } = await query.order("published_at", { ascending: false });
    if (postsError) throw postsError;

    // Filter to only unsplash images if requested
    let targetPosts = allPosts || [];
    if (only_unsplash && !post_ids) {
      targetPosts = targetPosts.filter((p: any) =>
        !p.image_url || p.image_url.includes("unsplash.com")
      );
    }

    const totalRemaining = targetPosts.length;

    // Apply offset and limit
    const batch = targetPosts.slice(offset, offset + limit);

    if (batch.length === 0) {
      return new Response(JSON.stringify({
        results: [],
        summary: { total: 0, succeeded: 0, failed: 0, remaining: 0, totalEligible: totalRemaining },
        done: true,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Generating thumbnails for batch of ${batch.length} posts (offset ${offset}, ${totalRemaining} total eligible) using ${model}`);

    const results: Array<{ id: string; title: string; status: string; image_url?: string; error?: string }> = [];

    for (let i = 0; i < batch.length; i++) {
      const post = batch[i];
      console.log(`[${i + 1}/${batch.length}] Generating for: ${post.title}`);

      try {
        // Rate limit: wait between requests
        if (i > 0) {
          await sleep(4000);
        }

        const prompt = buildPrompt(post.title, post.category);

        const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content: prompt }],
            modalities: ["image", "text"],
          }),
        });

        try {
          await adminClient.from("ai_usage_log").insert({
            user_id: userId,
            function_name: "generate-blog-thumbnails",
            model,
            usage_date: new Date().toISOString().slice(0, 10),
            call_count: 1,
            cache_hit: false,
          });
        } catch (e) { console.error("blog-thumb usage log failed", e); }

        if (!aiResponse.ok) {
          const status = aiResponse.status;
          if (status === 429) {
            console.log("Rate limited, waiting 20s...");
            await sleep(20000);
            const retry = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${LOVABLE_API_KEY}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model,
                messages: [{ role: "user", content: prompt }],
                modalities: ["image", "text"],
              }),
            });
            try {
              await adminClient.from("ai_usage_log").insert({
                user_id: userId, function_name: "generate-blog-thumbnails", model,
                usage_date: new Date().toISOString().slice(0, 10), call_count: 1, cache_hit: false,
              });
            } catch (e) { console.error("blog-thumb retry log failed", e); }
            if (!retry.ok) {
              results.push({ id: post.id, title: post.title, status: "failed", error: `Rate limited (${status})` });
              continue;
            }
            const retryData = await retry.json();
            const retryImage = retryData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
            if (!retryImage) {
              results.push({ id: post.id, title: post.title, status: "failed", error: "No image in retry" });
              continue;
            }
            const url = await uploadImage(adminClient, retryImage, post.slug);
            if (url) {
              await adminClient.from("blog_posts").update({ image_url: url }).eq("id", post.id);
              results.push({ id: post.id, title: post.title, status: "success", image_url: url });
            } else {
              results.push({ id: post.id, title: post.title, status: "failed", error: "Upload failed" });
            }
            continue;
          }
          if (status === 402) {
            results.push({ id: post.id, title: post.title, status: "failed", error: "Credits exhausted" });
            break;
          }
          results.push({ id: post.id, title: post.title, status: "failed", error: `AI error ${status}` });
          continue;
        }

        const aiData = await aiResponse.json();
        const imageData = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        if (!imageData) {
          results.push({ id: post.id, title: post.title, status: "failed", error: "No image generated" });
          continue;
        }

        const publicUrl = await uploadImage(adminClient, imageData, post.slug);
        if (publicUrl) {
          await adminClient.from("blog_posts").update({ image_url: publicUrl }).eq("id", post.id);
          results.push({ id: post.id, title: post.title, status: "success", image_url: publicUrl });
          console.log(`✓ ${post.title}`);
        } else {
          results.push({ id: post.id, title: post.title, status: "failed", error: "Storage upload failed" });
        }
      } catch (err) {
        console.error(`Error for ${post.title}:`, err);
        results.push({ id: post.id, title: post.title, status: "failed", error: err instanceof Error ? err.message : "Unknown error" });
      }
    }

    const succeeded = results.filter((r) => r.status === "success").length;
    const failed = results.filter((r) => r.status === "failed").length;
    const nextOffset = offset + batch.length;
    const remaining = Math.max(0, totalRemaining - nextOffset);
    const done = remaining === 0;

    console.log(`Batch done: ${succeeded} succeeded, ${failed} failed. ${remaining} remaining.`);

    return new Response(JSON.stringify({
      results,
      summary: { total: batch.length, succeeded, failed, remaining, totalEligible: totalRemaining, nextOffset },
      done,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-blog-thumbnails error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function uploadImage(adminClient: any, imageData: string, slug: string): Promise<string | null> {
  const base64Match = imageData.match(/^data:image\/(\w+);base64,(.+)$/);
  if (!base64Match) return null;

  const ext = base64Match[1];
  const rawBase64 = base64Match[2];
  const binaryData = Uint8Array.from(atob(rawBase64), (c) => c.charCodeAt(0));
  const fileName = `blog-thumb-${slug.substring(0, 50)}-${crypto.randomUUID().substring(0, 8)}.${ext}`;

  const { error } = await adminClient.storage
    .from("ai-images")
    .upload(fileName, binaryData, { contentType: `image/${ext}`, upsert: false });

  if (error) {
    console.error("Upload error:", error);
    return null;
  }

  const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(fileName);
  return publicUrl.publicUrl;
}
