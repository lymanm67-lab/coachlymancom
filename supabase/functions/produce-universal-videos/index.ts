import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const VIDEO_TYPES = ["bump", "otm", "downsell", "thankyou"] as const;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { type, step } = await req.json();
    // type: "bump" | "otm" | "downsell" | "thankyou" | "all"
    // step: "narrate" | "compose" | "status"

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const types = type === "all" ? [...VIDEO_TYPES] : [type];

    if (step === "narrate") {
      // Step 1: Generate narration for each type
      const results: Record<string, any> = {};

      for (const t of types) {
        const scriptUrl = `${SUPABASE_URL.replace('.supabase.co', '.supabase.co')}/storage/v1/object/public/ai-images/universal-scripts/${t}.txt`;
        
        // Read script from public folder via fetch to the deployed app
        // We'll pass the script text directly since we know the content
        const scripts: Record<string, string> = {
          bump: await getScript(SUPABASE_URL, "bump"),
          otm: await getScript(SUPABASE_URL, "otm"),
          downsell: await getScript(SUPABASE_URL, "downsell"),
          thankyou: await getScript(SUPABASE_URL, "thankyou"),
        };

        const scriptText = scripts[t];
        if (!scriptText) {
          results[t] = { error: `No script found for type: ${t}` };
          continue;
        }

        // Call the existing narration function
        const narrationRes = await fetch(`${SUPABASE_URL}/functions/v1/generate-vsl-narration`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          },
          body: JSON.stringify({
            scriptText,
            funnelSlug: `universal-${t}`,
            voiceId: "gyXGf6WExgNvq2dyemv3",
          }),
        });

        const narrationData = await narrationRes.json();
        results[t] = narrationData;
      }

      return new Response(JSON.stringify({ step: "narrate", results }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (step === "compose") {
      // Step 2: Compose video with existing clips + narration audio
      const { audio_urls, clip_urls } = await req.json();
      // audio_urls: { bump: "...", otm: "...", ... }
      // clip_urls: string[] — reusable AI video clips

      const results: Record<string, any> = {};

      for (const t of types) {
        const audioUrl = audio_urls?.[t];
        if (!audioUrl) {
          results[t] = { error: "No audio URL provided" };
          continue;
        }

        // Determine duration based on type
        const durations: Record<string, number> = {
          bump: 30,
          otm: 45,
          downsell: 35,
          thankyou: 25,
        };

        const composeRes = await fetch(`${SUPABASE_URL}/functions/v1/compose-vsl`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          },
          body: JSON.stringify({
            audio_url: audioUrl,
            video_clips: clip_urls || [],
            funnel_slug: `universal-${t}`,
            audio_duration_seconds: durations[t] || 30,
          }),
        });

        const composeData = await composeRes.json();
        results[t] = composeData;
      }

      return new Response(JSON.stringify({ step: "compose", results }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid step. Use 'narrate' or 'compose'" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("produce-universal-videos error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function getScript(_supabaseUrl: string, type: string): Promise<string> {
  const scripts: Record<string, string> = {
    bump: `Wait, before you go. I have something special for you.

Because you just made a great decision, I want to offer you an exclusive upgrade that goes perfectly with what you just purchased.

This resource was designed to accelerate your results. It gives you the tools, templates, and frameworks you need to implement faster and see results sooner.

Think of it this way. What you just bought gives you the knowledge. This upgrade gives you the shortcuts.

Most people spend weeks trying to figure this out on their own. With this resource, you can skip the trial and error and go straight to execution.

And because you are already a customer, I am offering this to you at a price that will not be available anywhere else.

This is a one time opportunity. Once you leave this page, this offer goes away.

So go ahead, add this to your order now. You will be glad you did.`,

    otm: `Congratulations on your purchase. You just made a smart move.

Now, before you go, I want to share one more thing with you. And honestly, this might be the most valuable part of your entire experience today.

What you just purchased is powerful on its own. But there is a next level version that takes everything further.

This upgraded resource includes advanced strategies, deeper frameworks, and done for you tools that most people never get access to.

Here is the thing. I normally sell this separately at a much higher price. But because you already took action today, I want to reward that decision.

For a limited time, you can add this to your order at a massive discount. We are talking about a fraction of the regular price.

But this offer is only available right now, on this page. Once you close this window, the price goes back to full.

So if you are serious about getting results faster, about going deeper, and about having every tool you need to succeed, then this is your moment.

Click the button below to add this to your order. You will not see this price again.`,

    downsell: `Hey, wait. Before you leave, I want to make sure you do not miss out.

I understand. Maybe the last offer was not the right fit, or maybe the price felt a little high. I get it.

So let me do something I almost never do.

I put together a lighter version of that resource, just for people like you, who want to get started but want a lower entry point.

It still includes the core strategies and the most important tools. You just get it at a much more affordable price.

Think of it as the starter kit. You get the essentials you need to make progress right away, without the full investment.

And if you decide later that you want the full version, you can always upgrade.

But right now, this discounted option is only available on this page. Once you leave, this offer disappears.

So take advantage of this while you can. Click below to grab the starter version at this special price.`,

    thankyou: `Thank you so much for your purchase. I truly appreciate your trust.

Your order is confirmed, and you should receive your access details in your email shortly.

Here is what I recommend you do next. First, check your inbox for the confirmation email. If you do not see it, check your spam or promotions folder.

Then, dive in right away. Do not wait. The sooner you start, the sooner you will see results.

And remember, you are not alone in this. If you ever have questions or need support, our team is here for you.

I am genuinely excited for you. You made a great decision today, and I cannot wait to see what you accomplish.

Thank you again, and welcome to the community.`,
  };

  return scripts[type] || "";
}
