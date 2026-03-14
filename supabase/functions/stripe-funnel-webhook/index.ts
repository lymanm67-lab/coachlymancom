import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2025-08-27.basil",
});

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
      },
    });
  }

  try {
    const body = await req.text();
    const sig = req.headers.get("stripe-signature");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

    let event: Stripe.Event;

    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
    } else {
      // Fallback: parse without signature verification (dev mode)
      event = JSON.parse(body);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const email = session.customer_email || session.customer_details?.email;
      const sessionId = session.id;

      if (email) {
        // Update funnel_leads: mark as converted
        const { error: leadError } = await supabase
          .from("funnel_leads")
          .update({ converted: true, stripe_session_id: sessionId })
          .eq("email", email)
          .eq("converted", false)
          .order("created_at", { ascending: false })
          .limit(1);

        if (leadError) {
          console.error("[WEBHOOK] Lead update error:", leadError.message);
        }

        // Auto-enroll in welcome sequence if one exists with trigger_type = 'funnel_purchase'
        const { data: sequences } = await supabase
          .from("broadcast_sequences")
          .select("id")
          .eq("trigger_type", "funnel_purchase")
          .eq("is_active", true)
          .limit(1);

        if (sequences?.length) {
          // Find or create broadcast contact
          const { data: contacts } = await supabase
            .from("broadcast_contacts")
            .select("id")
            .eq("email", email)
            .limit(1);

          const contactId = contacts?.[0]?.id;
          if (contactId) {
            // Check not already enrolled
            const { data: existing } = await supabase
              .from("broadcast_enrollments")
              .select("id")
              .eq("contact_id", contactId)
              .eq("sequence_id", sequences[0].id)
              .limit(1);

            if (!existing?.length) {
              await supabase.from("broadcast_enrollments").insert({
                contact_id: contactId,
                sequence_id: sequences[0].id,
                current_step: 0,
                status: "active",
                next_send_at: new Date().toISOString(),
              });
              console.log("[WEBHOOK] Enrolled in funnel_purchase sequence:", email);
            }
          }
        }

        console.log("[WEBHOOK] Processed checkout.session.completed for:", email);
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[WEBHOOK] Error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { "Content-Type": "application/json" },
      status: 400,
    });
  }
});
