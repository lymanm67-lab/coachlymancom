import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, source_image_url } = await req.json();

    if (!prompt || !source_image_url) {
      return new Response(JSON.stringify({ error: "prompt and source_image_url are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    console.log(`Generating video from image, prompt: ${prompt.substring(0, 100)}...`);

    // Use Gemini Flash image model to create an "animated" version / storyboard frame
    // Since direct video gen isn't available via the gateway, we generate a motion-styled image
    // and return it as a preview. For full video, an external provider adapter would be needed.
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-image",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Create a cinematic motion-blur version of this image that conveys movement and animation. Apply this motion effect: ${prompt}. Make it look like a freeze-frame from a video with dynamic energy. 9:16 aspect ratio.`,
              },
              {
                type: "image_url",
                image_url: { url: source_image_url },
              },
            ],
          },
        ],
        modalities: ["image", "text"],
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "Service temporarily unavailable. Credits may need to be topped up." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errText);
      throw new Error(`AI gateway error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const imageData = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    const textResponse = aiData.choices?.[0]?.message?.content || "";

    if (!imageData) {
      return new Response(JSON.stringify({ error: "No video frame was generated. Try a different prompt." }), {
        status: 422,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Store the result
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.86.0");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    const base64Match = imageData.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!base64Match) {
      return new Response(JSON.stringify({
        video_url: imageData,
        description: textResponse,
        type: "motion_frame",
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const ext = base64Match[1];
    const rawBase64 = base64Match[2];
    const binaryData = Uint8Array.from(atob(rawBase64), (c) => c.charCodeAt(0));
    const fileName = `video-frame-${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await adminClient.storage
      .from("ai-images")
      .upload(fileName, binaryData, { contentType: `image/${ext}`, upsert: false });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      return new Response(JSON.stringify({
        video_url: imageData,
        description: textResponse,
        type: "motion_frame",
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(fileName);

    return new Response(JSON.stringify({
      video_url: publicUrl.publicUrl,
      description: textResponse,
      type: "motion_frame",
      stored: true,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-video error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
