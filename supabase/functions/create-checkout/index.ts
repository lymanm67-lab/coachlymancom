import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { amount_cents, description, customer_email, priceId, mode, success_url, cancel_url } = body;

    // Validate: either priceId OR (amount_cents + description) must be provided
    if (!priceId && (!amount_cents || !description)) {
      throw new Error("Missing required fields: provide priceId or (amount_cents + description)");
    }

    // Input validation
    if (amount_cents != null && (typeof amount_cents !== "number" || amount_cents < 50 || amount_cents > 99999999)) {
      return new Response(JSON.stringify({ error: "amount_cents must be between 50 and 99999999" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (description && (typeof description !== "string" || description.length > 500)) {
      return new Response(JSON.stringify({ error: "description must be under 500 characters" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (customer_email && (typeof customer_email !== "string" || customer_email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer_email))) {
      return new Response(JSON.stringify({ error: "Invalid email address" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (mode && !["payment", "subscription"].includes(mode)) {
      return new Response(JSON.stringify({ error: "mode must be 'payment' or 'subscription'" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Find existing customer if email provided
    let customerId: string | undefined;
    if (customer_email) {
      const customers = await stripe.customers.list({ email: customer_email, limit: 1 });
      if (customers.data.length > 0) {
        customerId = customers.data[0].id;
      }
    }

    const origin = req.headers.get("origin") || "https://coachlyman.com";

    const isSubscription = (mode || "payment") === "subscription";
    const interval = body.interval === "quarter" ? "month" : "month";
    const intervalCount = body.interval === "quarter" ? 3 : 1;

    // Build line_items based on whether priceId or price_data is used
    const line_items = priceId
      ? [{ price: priceId, quantity: 1 }]
      : [{
          price_data: {
            currency: "usd",
            product_data: { name: description },
            unit_amount: amount_cents,
            ...(isSubscription ? { recurring: { interval: interval as "month", interval_count: intervalCount } } : {}),
          },
          quantity: 1,
        }];

    // Enable BNPL/financing options for one-time payments above $50.
    // Stripe auto-displays only the methods enabled in your dashboard + within their amount limits.
    const isOneTime = (mode || "payment") === "payment";
    const enableBNPL = isOneTime && body.enable_bnpl !== false && (amount_cents ?? 0) >= 5000;
    const paymentMethodTypes = enableBNPL
      ? ["card", "affirm", "klarna", "afterpay_clearpay"]
      : undefined;

    const buildParams = (pmTypes?: string[]) => ({
      customer: customerId,
      customer_email: customerId ? undefined : customer_email || undefined,
      line_items,
      mode: mode || "payment",
      ...(pmTypes ? { payment_method_types: pmTypes as any } : {}),
      success_url: success_url || `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancel_url || `${origin}/payment-canceled`,
    });

    let session;
    let bnplFallback = false;
    try {
      session = await stripe.checkout.sessions.create(buildParams(paymentMethodTypes));
    } catch (e: any) {
      if (paymentMethodTypes && /payment method type/i.test(e?.message || "")) {
        console.warn("[CREATE-CHECKOUT] BNPL not activated, retrying card-only:", e.message);
        bnplFallback = true;
        session = await stripe.checkout.sessions.create(buildParams(undefined));
      } else {
        throw e;
      }
    }

    return new Response(JSON.stringify({
      url: session.url,
      payment_method_types: session.payment_method_types,
      amount_total: session.amount_total,
      bnpl_fallback: bnplFallback,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CREATE-CHECKOUT] Error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
