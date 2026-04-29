import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createAIGuard } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { reviewerName, reviewText, rating, platform, format, brandName } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const model = "google/gemini-3.1-flash-image-preview";
    const guard = await createAIGuard({ req, functionName: "generate-review-image", model });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
    const platformLabel = platform === "google" ? "Google Review" : platform === "facebook" ? "Facebook Review" : platform === "yelp" ? "Yelp Review" : "Client Review";
    const isStory = format === "story";
    const brand = brandName || "CoachLyman.com";

    const prompt = `Create a premium branded social media review graphic for ${brand}. 
${isStory ? "Portrait 9:16 story format." : "Square 1:1 format."}

Design requirements:
- Dark luxurious background with subtle gradient (deep navy/charcoal tones)
- Elegant golden accent line near the top
- Brand name "${brand}" in small elegant text at top
- "${platformLabel}" badge in top right corner
- Large stylish opening quotation mark as a decorative element
- The review text in white elegant italic font: "${reviewText}"
- ${stars} star rating in golden/amber color below the quote
- Reviewer name "— ${reviewerName}" below the stars
- "Verified Client" label in small muted text
- Clean, modern, premium feel — like a luxury brand testimonial
- NO stock photos, NO faces — pure typography and design
- Subtle radial glow accent for depth
- Professional, shareable, Instagram-quality`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3.1-flash-image-preview",
        messages: [{ role: "user", content: prompt }],
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please top up." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    await guard.logUsage(false);
    const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;

    if (!imageUrl) {
      throw new Error("No image generated");
    }

    // Upload to storage
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const base64Data = imageUrl.replace(/^data:image\/\w+;base64,/, "");
    const bytes = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    const fileName = `review-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`;

    const { error: uploadError } = await supabase.storage
      .from("ai-images")
      .upload(`reviews/${fileName}`, bytes, { contentType: "image/png", upsert: true });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      // Return the base64 directly if upload fails
      return new Response(JSON.stringify({ imageUrl, storedUrl: null }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: publicUrl } = supabase.storage.from("ai-images").getPublicUrl(`reviews/${fileName}`);

    return new Response(JSON.stringify({
      imageUrl: publicUrl.publicUrl,
      storedUrl: publicUrl.publicUrl,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    console.error("generate-review-image error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
