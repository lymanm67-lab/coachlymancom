import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// COD-style card-decline recovery: list failed Stripe payment intents from the
// last 30 days, optionally retry one, and send a recovery email via Resend.
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY not configured");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

    // Auth: require admin
    const auth = req.headers.get("authorization") ?? req.headers.get("Authorization");
    if (!auth?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Authentication required" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: userData } = await supabase.auth.getUser(auth.replace("Bearer ", ""));
    const userId = userData.user?.id;
    if (!userId) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { action = "list", payment_intent_id, customer_email, custom_message } = await req.json().catch(() => ({}));

    // Helper: Stripe API call
    const stripe = async (path: string, init?: RequestInit) => {
      const r = await fetch(`https://api.stripe.com/v1/${path}`, {
        ...init,
        headers: {
          Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
          "Content-Type": "application/x-www-form-urlencoded",
          ...(init?.headers || {}),
        },
      });
      if (!r.ok) {
        const t = await r.text();
        throw new Error(`Stripe ${r.status}: ${t}`);
      }
      return r.json();
    };

    if (action === "list") {
      const since = Math.floor((Date.now() - 30 * 24 * 3600 * 1000) / 1000);
      const list = await stripe(`payment_intents?limit=100&created[gte]=${since}`);
      const failed = (list.data || []).filter((pi: any) =>
        pi.status === "requires_payment_method" || pi.status === "canceled" || pi.last_payment_error
      );

      // Cache to failed_charge_recoveries (best effort)
      for (const pi of failed) {
        await supabase.from("failed_charge_recoveries").upsert({
          user_id: userId,
          stripe_payment_intent_id: pi.id,
          customer_email: pi.receipt_email || pi.charges?.data?.[0]?.billing_details?.email || null,
          customer_name: pi.charges?.data?.[0]?.billing_details?.name || null,
          amount: pi.amount,
          currency: pi.currency,
          failure_reason: pi.last_payment_error?.message || pi.cancellation_reason || pi.status,
          status: "open",
        }, { onConflict: "stripe_payment_intent_id" });
      }

      const { data: rows } = await supabase
        .from("failed_charge_recoveries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      return new Response(JSON.stringify({ recoveries: rows || [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "send_email") {
      if (!customer_email || !payment_intent_id) {
        return new Response(JSON.stringify({ error: "customer_email and payment_intent_id required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");

      const message = custom_message || `Hi,\n\nWe noticed your recent payment didn't go through. No worries — these things happen.\n\nReply to this email and we'll send you a fresh secure link to complete your payment, or share an alternative method (different card, ACH, or financing) that works for you.\n\nWe're here to help,\nThe Coach Lyman Team`;

      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "Coach Lyman <hello@coachlyman.com>",
          to: customer_email,
          reply_to: "Lymanm67@gmail.com",
          subject: "Quick note about your recent payment",
          text: message,
        }),
      });
      if (!r.ok) {
        const t = await r.text();
        throw new Error(`Resend ${r.status}: ${t}`);
      }

      await supabase.from("failed_charge_recoveries")
        .update({ status: "contacted", recovery_email_sent_at: new Date().toISOString() })
        .eq("stripe_payment_intent_id", payment_intent_id);

      return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "retry") {
      if (!payment_intent_id) {
        return new Response(JSON.stringify({ error: "payment_intent_id required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const result = await stripe(`payment_intents/${payment_intent_id}/confirm`, { method: "POST" });
      if (result.status === "succeeded") {
        await supabase.from("failed_charge_recoveries")
          .update({ status: "recovered", last_attempt_at: new Date().toISOString() })
          .eq("stripe_payment_intent_id", payment_intent_id);
      } else {
        await supabase.from("failed_charge_recoveries")
          .update({ last_attempt_at: new Date().toISOString() })
          .eq("stripe_payment_intent_id", payment_intent_id);
      }
      return new Response(JSON.stringify({ status: result.status, payment_intent: result }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("recover-failed-charge error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
