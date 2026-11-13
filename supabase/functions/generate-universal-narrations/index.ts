import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const VOICE_ID = "gyXGf6WExgNvq2dyemv3";

const scripts: Record<string, string> = {
  bump: `Wait, before you go. I have something special for you. Because you just made a great decision, I want to offer you an exclusive upgrade that goes perfectly with what you just purchased. This resource was designed to accelerate your results. It gives you the tools, templates, and frameworks you need to implement faster and see results sooner. Think of it this way. What you just bought gives you the knowledge. This upgrade gives you the shortcuts. Most people spend weeks trying to figure this out on their own. With this resource, you can skip the trial and error and go straight to execution. And because you are already a customer, I am offering this to you at a price that will not be available anywhere else. This is a one time opportunity. Once you leave this page, this offer goes away. So go ahead, add this to your order now. You will be glad you did.`,
  otm: `Congratulations on your purchase. You just made a smart move. Now, before you go, I want to share one more thing with you. And honestly, this might be the most valuable part of your entire experience today. What you just purchased is powerful on its own. But there is a next level version that takes everything further. This upgraded resource includes advanced strategies, deeper frameworks, and done for you tools that most people never get access to. Here is the thing. I normally sell this separately at a much higher price. But because you already took action today, I want to reward that decision. For a limited time, you can add this to your order at a massive discount. We are talking about a fraction of the regular price. But this offer is only available right now, on this page. Once you close this window, the price goes back to full. So if you are serious about getting results faster, about going deeper, and about having every tool you need to succeed, then this is your moment. Click the button below to add this to your order. You will not see this price again.`,
  downsell: `Hey, wait. Before you leave, I want to make sure you do not miss out. I understand. Maybe the last offer was not the right fit, or maybe the price felt a little high. I get it. So let me do something I almost never do. I put together a lighter version of that resource, just for people like you, who want to get started but want a lower entry point. It still includes the core strategies and the most important tools. You just get it at a much more affordable price. Think of it as the starter kit. You get the essentials you need to make progress right away, without the full investment. And if you decide later that you want the full version, you can always upgrade. But right now, this discounted option is only available on this page. Once you leave, this offer disappears. So take advantage of this while you can. Click below to grab the starter version at this special price.`,
  thankyou: `Thank you so much for your purchase. I truly appreciate your trust. Your order is confirmed, and you should receive your access details in your email shortly. Here is what I recommend you do next. First, check your inbox for the confirmation email. If you do not see it, check your spam or promotions folder. Then, dive in right away. Do not wait. The sooner you start, the sooner you will see results. And remember, you are not alone in this. If you ever have questions or need support, our team is here for you. I am genuinely excited for you. You made a great decision today, and I cannot wait to see what you accomplish. Thank you again, and welcome to the community.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    if (!ELEVENLABS_API_KEY) throw new Error("ELEVENLABS_API_KEY not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    const { type } = await req.json(); // "bump" | "otm" | "downsell" | "thankyou" | "all"
    const types = type === "all" ? Object.keys(scripts) : [type];
    const results: Record<string, string> = {};

    for (const t of types) {
      const script = scripts[t];
      if (!script) continue;

      console.log(`Generating narration for: ${t}`);

      // Generate audio via ElevenLabs
      const ttsRes = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
        {
          method: "POST",
          headers: {
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: script,
            model_id: "eleven_monolingual_v1",
            voice_settings: { stability: 0.5, similarity_boost: 0.75 },
          }),
        }
      );

      if (!ttsRes.ok) {
        const err = await ttsRes.text();
        throw new Error(`ElevenLabs error for ${t}: ${err}`);
      }

      const audioBytes = new Uint8Array(await ttsRes.arrayBuffer());
      const fileName = `vsl-narrations/universal-${t}-narration.mp3`;

      await adminClient.storage.from("ai-images").upload(fileName, audioBytes, {
        contentType: "audio/mpeg",
        upsert: true,
      });

      const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(fileName);
      results[t] = publicUrl.publicUrl;
      console.log(`Uploaded ${t}: ${publicUrl.publicUrl}`);
    }

    // Update all funnels with the audio URLs
    if (results.otm) {
      await adminClient.from("funnels").update({ otm_audio_url: results.otm }).neq("slug", "");
    }

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
