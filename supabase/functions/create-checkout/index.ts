import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireAuth } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

type Priced =
  | { amount_cents: number; description: string; mode?: "payment" | "subscription"; interval?: "quarter"; needs_shipping?: boolean }
  | { error: string; status: number };

const IWILL_PREORDER_CENTS: Record<string, number> = { paperback: 1499, hardcover: 2499 };

function svc() {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
}

async function priceFromItem(item: any, req: Request, body: any): Promise<Priced> {
  const kind = item?.kind;
  const db = svc();
  if (kind === "iwill_preorder") {
    const qty = Math.floor(Number(item.qty));
    if (!Number.isFinite(qty) || qty < 1 || qty > 500) return { error: "Choose 1 to 500 copies", status: 400 };
    const format = String(item.format ?? "").slice(0, 40).toLowerCase();
    const unit = IWILL_PREORDER_CENTS[format];
    if (!unit) return { error: "Choose paperback or hardcover", status: 400 };
    return {
      amount_cents: unit * qty,
      description: `From I CAN'T to I WILL pre-order (${qty} ${qty === 1 ? "copy" : "copies"}, ${format})`,
      mode: "payment",
      needs_shipping: true,
    };
  }
  if (kind === "track") {
    const { data: t } = await db.from("learning_tracks").select("title, price_cents").eq("id", String(item.track_id ?? "")).maybeSingle();
    if (!t || !t.price_cents || t.price_cents < 50) return { error: "Track not found", status: 404 };
    return { amount_cents: t.price_cents, description: t.title, mode: "payment" };
  }
  if (kind === "funnel_bump") {
    const { data: f } = await db.from("funnels")
      .select("main_price_cents, bump_price_cents, main_product_name, bump_product_name, is_active")
      .eq("slug", String(item.funnel_slug ?? "")).maybeSingle();
    if (!f || f.is_active === false || !f.main_price_cents) return { error: "Offer not found", status: 404 };
    return {
      amount_cents: f.main_price_cents + (f.bump_price_cents || 0),
      description: `${f.main_product_name} + ${f.bump_product_name}`,
      mode: "payment",
    };
  }
  if (kind === "promissory_payment") {
    const { data: note } = await db.from("promissory_notes").select("id, title").eq("share_token", String(item.token ?? "")).maybeSingle();
    if (!note) return { error: "Note not found", status: 404 };
    const { data: pay } = await db.from("promissory_payments")
      .select("total_cents, payment_number, status").eq("id", String(item.payment_id ?? "")).eq("note_id", note.id).maybeSingle();
    if (!pay || !pay.total_cents) return { error: "Payment not found", status: 404 };
    if (pay.status === "paid") return { error: "This payment is already paid", status: 400 };
    return { amount_cents: pay.total_cents, description: `${note.title}, Payment #${pay.payment_number}`, mode: "payment" };
  }
  if (kind === "proposal") {
    const { data: doc } = await db.rpc("get_proposal_by_token", { _token: String(item.token ?? "") });
    const proposal = (doc as any)?.proposal;
    if (!proposal) return { error: "Proposal not found", status: 404 };
    const lines = ((doc as any)?.line_items ?? []) as any[];
    const state = proposal.clients?.state ?? null;
    let rate: any = null;
    if (state) {
      const { data } = await db.from("sales_tax_rates").select("*").eq("state_code", state).maybeSingle();
      rate = data;
    }
    const lineTotal = (li: any) => Number(li.quantity) * Number(li.unit_price_cents) * (1 - Number(li.discount_pct || 0) / 100);
    const subtotal = lines.reduce((sum, li) => sum + lineTotal(li), 0);
    const taxable = rate ? lines.reduce((sum, li) => {
      const type = li.item_type || "service";
      if (type === "software" && rate.software_taxable) return sum + lineTotal(li);
      if ((type === "coaching" || type === "service") && rate.coaching_taxable) return sum + lineTotal(li);
      return sum;
    }, 0) : 0;
    const taxRate = rate ? (rate.software_taxable ? Number(rate.software_rate || rate.general_rate) : Number(rate.general_rate)) : 0;
    const total = Math.round(subtotal + Math.round(taxable * taxRate));
    if (total < 50) return { error: "Nothing to pay on this proposal", status: 400 };
    const desc = `Proposal: ${String(proposal.title ?? "").slice(0, 200)}`;
    const plan = item.plan;
    if (plan === "monthly") return { amount_cents: Math.round(total / 12), description: desc, mode: "subscription" };
    if (plan === "quarterly") return { amount_cents: Math.round(total / 4), description: desc, mode: "subscription", interval: "quarter" };
    if (plan === "three_split") return { amount_cents: Math.round(total / 3), description: desc, mode: "subscription" };
    return { amount_cents: total, description: desc, mode: "payment" };
  }
  if (kind === "open_payment") {
    const cents = Math.round(Number(item.amount_cents));
    if (!Number.isFinite(cents) || cents < 50 || cents > 5000000) return { error: "Enter an amount between $0.50 and $50,000", status: 400 };
    const note = String(item.note ?? "").trim().slice(0, 300);
    return { amount_cents: cents, description: `Payment to CoachLyman${note ? `: ${note}` : ""}`, mode: "payment" };
  }
  // Custom amounts from any other place need an admin.
  const auth = await requireAuth(req, { requireAdmin: true });
  if (!auth.ok) return { error: "Choose a listed product to check out", status: 403 };
  return { amount_cents: Number(body?.amount_cents), description: String(body?.description ?? ""), mode: body?.mode };
}

import { safeOrigin, safeReturnUrl } from "../_shared/safeOrigin.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { customer_email, priceId, success_url, cancel_url } = body;
    let { amount_cents, description, mode } = body;

    // Prices are decided here, never by the browser. A raw amount is only
    // accepted from an admin, or on the open "make a payment" page where the
    // payer types what they owe (nothing is unlocked by that payment).
    if (!priceId) {
      const priced = await priceFromItem(body.item, req, body);
      if ("error" in priced) {
        return new Response(JSON.stringify({ error: priced.error }), {
          status: priced.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      amount_cents = priced.amount_cents;
      description = priced.description;
      if (priced.mode) mode = priced.mode;
      if (priced.interval) body.interval = priced.interval;
      if (priced.needs_shipping) body.needs_shipping = true;
    }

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

    const origin = safeOrigin(req.headers.get("origin"));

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

    // Physical orders collect a shipping address, and show the buyer the
    // shipping speeds that already exist in the Stripe account (Product
    // catalog > Shipping rates). Rates are read here, server-side, so the
    // browser never chooses a shipping price.
    let shippingParams: Record<string, unknown> = {};
    if (body.needs_shipping) {
      shippingParams.shipping_address_collection = { allowed_countries: ["US", "CA"] };
      try {
        const rates = await stripe.shippingRates.list({ active: true, limit: 10 });
        const options = rates.data.map((r) => ({ shipping_rate: r.id }));
        if (options.length) shippingParams.shipping_options = options;
      } catch (e: any) {
        console.warn("[CREATE-CHECKOUT] shipping rates unavailable:", e?.message);
      }
    }

    const buildParams = (pmTypes?: string[]) => ({
      customer: customerId,
      customer_email: customerId ? undefined : customer_email || undefined,
      line_items,
      mode: mode || "payment",
      ...(pmTypes ? { payment_method_types: pmTypes as any } : {}),
      ...shippingParams,
      success_url: safeReturnUrl(success_url) || `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: safeReturnUrl(cancel_url) || `${origin}/payment-canceled`,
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
