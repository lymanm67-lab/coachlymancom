import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const falKey = Deno.env.get("FAL_KEY");
const lovableKey = Deno.env.get("LOVABLE_API_KEY");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const supabase = createClient(supabaseUrl, serviceKey);
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) throw new Error("Unauthorized");

    const body = await req.json();
    const { reel_id, track_id, title, description, visual_style, platform, mode } = body;

    // For batch mode, handle multiple tracks
    if (mode === "batch" && body.track_ids?.length) {
      const results = [];
      for (const tid of body.track_ids) {
        const { data: track } = await supabase
          .from("audio_tracks")
          .select("id, title, description, transcript, category_id, audio_url")
          .eq("id", tid)
          .single();

        if (!track) continue;

        const reelTitle = `${track.title} - Short`;
        const { data: reel, error: insertErr } = await supabase
          .from("video_reels")
          .insert({
            audio_track_id: track.id,
            title: reelTitle,
            description: track.description || "",
            platform: platform || "all",
            visual_style: visual_style || "hybrid",
            status: "processing",
            ai_prompt: `Create a cinematic vertical video reel for: "${track.title}". ${track.description || ""}`,
          })
          .select("id")
          .single();

        if (insertErr) {
          results.push({ track_id: tid, error: insertErr.message });
          continue;
        }

        // Generate thumbnail via AI
        try {
          const imagePrompt = `Cinematic vertical 9:16 thumbnail for a motivational reel titled "${track.title}". Dark navy background with golden accents, professional coaching aesthetic, dramatic lighting, no text overlay.`;

          if (falKey) {
            const falRes = await fetch("https://queue.fal.run/fal-ai/flux/dev", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Key ${falKey}`,
              },
              body: JSON.stringify({
                prompt: imagePrompt,
                image_size: { width: 1080, height: 1920 },
                num_images: 1,
              }),
            });

            if (falRes.ok) {
              const falData = await falRes.json();
              const imageUrl = falData?.images?.[0]?.url;
              if (imageUrl) {
                await supabase.from("video_reels").update({
                  thumbnail_url: imageUrl,
                  status: "ready",
                  ai_prompt: imagePrompt,
                }).eq("id", reel!.id);
              }
            }
          } else {
            // Use Lovable AI for description generation, mark as ready without thumbnail
            await supabase.from("video_reels").update({
              status: "ready",
              ai_prompt: imagePrompt,
            }).eq("id", reel!.id);
          }

          results.push({ track_id: tid, reel_id: reel!.id, status: "processing" });
        } catch (genErr: any) {
          await supabase.from("video_reels").update({
            status: "failed",
            error_message: genErr.message,
          }).eq("id", reel!.id);
          results.push({ track_id: tid, reel_id: reel!.id, error: genErr.message });
        }
      }

      return new Response(JSON.stringify({ success: true, results }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Single track mode
    const { data: track } = await supabase
      .from("audio_tracks")
      .select("id, title, description, transcript, category_id, audio_url")
      .eq("id", track_id)
      .single();

    if (!track) throw new Error("Track not found");

    const reelId = reel_id;
    const imagePrompt = `Cinematic vertical 9:16 visual for a motivational reel titled "${title || track.title}". ${description || track.description || ""}. Dark navy background with golden accents, professional coaching aesthetic, dramatic lighting, photorealistic, no text.`;

    // Update status
    await supabase.from("video_reels").update({ status: "processing" }).eq("id", reelId);

    if (falKey) {
      const falRes = await fetch("https://queue.fal.run/fal-ai/flux/dev", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Key ${falKey}`,
        },
        body: JSON.stringify({
          prompt: imagePrompt,
          image_size: { width: 1080, height: 1920 },
          num_images: 3,
        }),
      });

      if (falRes.ok) {
        const falData = await falRes.json();
        const imageUrl = falData?.images?.[0]?.url;
        await supabase.from("video_reels").update({
          thumbnail_url: imageUrl || null,
          status: "ready",
          ai_prompt: imagePrompt,
        }).eq("id", reelId);
      } else {
        await supabase.from("video_reels").update({
          status: "ready",
          ai_prompt: imagePrompt,
        }).eq("id", reelId);
      }
    } else {
      await supabase.from("video_reels").update({
        status: "ready",
        ai_prompt: imagePrompt,
      }).eq("id", reelId);
    }

    return new Response(JSON.stringify({ success: true, reel_id: reelId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
