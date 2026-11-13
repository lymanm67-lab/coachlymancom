import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { token, customer_email: givenEmail, customer_name, return_url } = await req.json();

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // The note is found by its private share link, never by a raw ID.
    const { data: noteRow } = typeof token === "string" && token.length >= 16
      ? await supabase.from("promissory_notes").select("id, client_id").eq("share_token", token).maybeSingle()
      : { data: null };
    if (!noteRow) {
      return new Response(
        JSON.stringify({ error: "Payment note not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const note_id = noteRow.id as string;
    let customer_email = String(givenEmail ?? "").trim().toLowerCase();
    if (noteRow.client_id) {
      const { data: client } = await supabase.from("clients").select("email").eq("id", noteRow.client_id).maybeSingle();
      if (client?.email) customer_email = String(client.email).trim().toLowerCase();
    }
    if (!customer_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer_email)) {
      return new Response(
        JSON.stringify({ error: "A valid email is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Find or create customer
    const customers = await stripe.customers.list({ email: customer_email, limit: 1 });
    let customerId: string;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
    } else {
      const newCustomer = await stripe.customers.create({
        email: customer_email,
        name: customer_name || undefined,
        metadata: { source: "promissory_note", note_id },
      });
      customerId = newCustomer.id;
    }

    // Create a SetupIntent for saving the payment method
    const setupIntent = await stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: ["card"],
      metadata: { note_id, type: "promissory_autopay" },
    });

    // Create a checkout session in setup mode to collect payment details
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "setup",
      payment_method_types: ["card"],
      success_url: return_url || `${req.headers.get("origin")}/payment-success?autopay=true`,
      cancel_url: return_url || `${req.headers.get("origin")}/`,
      metadata: { note_id, type: "promissory_autopay" },
    });

    // Update the note with customer ID for future charges

    // We store the Stripe customer ID in the notes field for reference
    await supabase
      .from("promissory_notes")
      .update({ notes: `stripe_customer:${customerId}` })
      .eq("id", note_id);

    console.log(`[SETUP-AUTOPAY] Created setup session for note ${note_id}, customer ${customerId}`);

    return new Response(
      JSON.stringify({ url: session.url, customer_id: customerId }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[SETUP-AUTOPAY] Error:", msg);
    return new Response(
      JSON.stringify({ error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
