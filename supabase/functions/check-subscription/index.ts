import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });

    if (customers.data.length === 0) {
      logStep("No customer found");
      return new Response(JSON.stringify({ subscribed: false }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 1,
    });

    const hasActiveSub = subscriptions.data.length > 0;
    let productId = null;
    let subscriptionEnd = null;

    if (hasActiveSub) {
      const subscription = subscriptions.data[0];
      subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
      productId = subscription.items.data[0].price.product;
      logStep("Active subscription found", { subscriptionId: subscription.id, productId });

      // --- Referral conversion logic ---
      // Check if this user was referred and hasn't been marked converted yet
      const { data: referral } = await supabaseClient
        .from("referrals")
        .select("id, referrer_id, status")
        .eq("referred_user_id", user.id)
        .eq("status", "signed_up")
        .maybeSingle();

      if (referral) {
        logStep("Converting referral", { referralId: referral.id, referrerId: referral.referrer_id });

        // Mark referral as converted
        await supabaseClient
          .from("referrals")
          .update({ status: "converted", converted_at: new Date().toISOString() })
          .eq("id", referral.id);

        // Count total converted referrals for the referrer
        const { count } = await supabaseClient
          .from("referrals")
          .select("id", { count: "exact", head: true })
          .eq("referrer_id", referral.referrer_id)
          .eq("status", "converted");

        const totalConverted = count || 0;
        const REFERRALS_PER_REWARD = 3;

        // Check how many rewards already exist for this referrer
        const { count: existingRewards } = await supabaseClient
          .from("referral_rewards")
          .select("id", { count: "exact", head: true })
          .eq("user_id", referral.referrer_id);

        const expectedRewards = Math.floor(totalConverted / REFERRALS_PER_REWARD);
        const currentRewards = existingRewards || 0;

        if (expectedRewards > currentRewards) {
          // Grant new reward(s)
          const newRewards = expectedRewards - currentRewards;
          for (let i = 0; i < newRewards; i++) {
            await supabaseClient
              .from("referral_rewards")
              .insert({
                user_id: referral.referrer_id,
                reward_type: "free_month",
                referral_count: REFERRALS_PER_REWARD,
              });
          }
          logStep("Referral reward(s) granted", { referrerId: referral.referrer_id, newRewards });
        }
      }
      // --- End referral conversion logic ---
    } else {
      logStep("No active subscription found");
    }

    return new Response(JSON.stringify({
      subscribed: hasActiveSub,
      product_id: productId,
      subscription_end: subscriptionEnd,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
