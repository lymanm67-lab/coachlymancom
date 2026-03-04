import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const ADMIN_CC_EMAIL = "Lymanm67@gmail.com";

async function sendCcEmail(invoice: any, customerEmail: string, description: string) {
  const resendKey = Deno.env.get("RESEND_API_KEY");
  if (!resendKey) {
    console.warn("[CC-EMAIL] RESEND_API_KEY not set, skipping CC email");
    return;
  }
  try {
    const amount = invoice.amount_due ? `$${(invoice.amount_due / 100).toFixed(2)}` : "N/A";
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Coach Lyman Invoicing <invoices@notify.coachlyman.com>",
        to: [ADMIN_CC_EMAIL],
        subject: `Invoice Sent: ${amount} to ${customerEmail}`,
        html: `<h2>Invoice Sent</h2>
<p><strong>To:</strong> ${customerEmail}</p>
<p><strong>Amount:</strong> ${amount}</p>
<p><strong>Description:</strong> ${description}</p>
<p><strong>Status:</strong> ${invoice.status}</p>
<p><a href="${invoice.hosted_invoice_url}">View Invoice</a></p>`,
      }),
    });
  } catch (err) {
    console.error("[CC-EMAIL] Failed to send CC email:", err);
  }
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    // Verify admin
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: userData } = await supabaseClient.auth.getUser(token);
    const user = userData.user;
    if (!user) throw new Error("Not authenticated");

    // Check admin role
    const { data: roles } = await createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    ).from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin");

    if (!roles || roles.length === 0) throw new Error("Unauthorized: admin role required");

    const { customer_email, customer_name, amount_cents, description, due_days, recurring, recurring_interval } = await req.json();

    if (!customer_email || !amount_cents || !description) {
      throw new Error("Missing required fields: customer_email, amount_cents, description");
    }

    // Input validation
    if (typeof customer_email !== "string" || customer_email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer_email)) {
      throw new Error("Invalid email address");
    }
    if (typeof amount_cents !== "number" || amount_cents < 50 || amount_cents > 99999999) {
      throw new Error("amount_cents must be between 50 and 99999999");
    }
    if (typeof description !== "string" || description.length > 500) {
      throw new Error("description must be under 500 characters");
    }
    if (customer_name && (typeof customer_name !== "string" || customer_name.length > 200)) {
      throw new Error("customer_name must be under 200 characters");
    }
    if (due_days != null && (typeof due_days !== "number" || due_days < 0 || due_days > 365)) {
      throw new Error("due_days must be between 0 and 365");
    }
    if (recurring_interval && !["day", "week", "month", "year"].includes(recurring_interval)) {
      throw new Error("recurring_interval must be day, week, month, or year");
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
      });
      customerId = newCustomer.id;
    }

    if (recurring) {
      // Create a product and recurring price for the subscription
      const product = await stripe.products.create({
        name: description,
      });

      const price = await stripe.prices.create({
        product: product.id,
        unit_amount: amount_cents,
        currency: "usd",
        recurring: {
          interval: recurring_interval || "month",
        },
      });

      // Create subscription
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: price.id }],
        collection_method: "send_invoice",
        days_until_due: due_days || 30,
      });

      // The first invoice is created automatically — finalize & send it
      if (subscription.latest_invoice) {
        const invoiceId = typeof subscription.latest_invoice === "string"
          ? subscription.latest_invoice
          : subscription.latest_invoice.id;
        const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoiceId);
        await stripe.invoices.sendInvoice(finalizedInvoice.id);
        await sendCcEmail(finalizedInvoice, customer_email, description);

        return new Response(JSON.stringify({
          success: true,
          invoice_id: finalizedInvoice.id,
          invoice_url: finalizedInvoice.hosted_invoice_url,
          status: finalizedInvoice.status,
          subscription_id: subscription.id,
          recurring: true,
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      return new Response(JSON.stringify({
        success: true,
        subscription_id: subscription.id,
        recurring: true,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // One-time invoice
    await stripe.invoiceItems.create({
      customer: customerId,
      amount: amount_cents,
      currency: "usd",
      description,
    });

    const daysUntilDue = due_days || 30;
    const invoice = await stripe.invoices.create({
      customer: customerId,
      collection_method: daysUntilDue === 0 ? "charge_automatically" : "send_invoice",
      ...(daysUntilDue > 0 ? { days_until_due: daysUntilDue } : {}),
      auto_advance: true,
    });

    const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoice.id);
    await stripe.invoices.sendInvoice(finalizedInvoice.id);
    await sendCcEmail(finalizedInvoice, customer_email, description);

    return new Response(JSON.stringify({
      success: true,
      invoice_id: finalizedInvoice.id,
      invoice_url: finalizedInvoice.hosted_invoice_url,
      status: finalizedInvoice.status,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[CREATE-INVOICE] Error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
