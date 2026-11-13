import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const BNPL_METHODS = ["affirm", "klarna", "afterpay_clearpay", "zip", "sunbit"] as const;

type MethodStatus = {
  id: string;
  label: string;
  available: boolean;
  preference: string | null; // "on" | "off" | "none"
  status_reason?: string | null;
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not configured");

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Get account info (optional — restricted keys may lack permission)
    let account: any = null;
    try {
      account = await stripe.accounts.retrieve();
    } catch (_e) {
      account = null;
    }

    // Get default payment method configuration
    const configs = await stripe.paymentMethodConfigurations.list({ limit: 10 });
    const defaultConfig =
      configs.data.find((c: any) => c.is_default) || configs.data[0] || null;

    const methods: MethodStatus[] = BNPL_METHODS.map((id) => {
      const cfg: any = defaultConfig ? (defaultConfig as any)[id] : null;
      const label = id === "afterpay_clearpay" ? "Afterpay / Clearpay" : id.charAt(0).toUpperCase() + id.slice(1);
      return {
        id,
        label,
        available: cfg?.available ?? false,
        preference: cfg?.display_preference?.preference ?? null,
        status_reason: cfg?.display_preference?.value ?? null,
      };
    });

    return new Response(
      JSON.stringify({
        account: account
          ? {
              id: account.id,
              country: account.country,
              default_currency: account.default_currency,
              business_type: account.business_type,
              charges_enabled: account.charges_enabled,
              payouts_enabled: account.payouts_enabled,
            }
          : null,
        configuration: defaultConfig
          ? { id: defaultConfig.id, name: defaultConfig.name, is_default: (defaultConfig as any).is_default }
          : null,
        methods,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 },
    );
  } catch (e: any) {
    const msg: string = e?.message || String(e);
    const isPermission = /permission|rak_/i.test(msg);
    return new Response(
      JSON.stringify({
        error: msg,
        hint: isPermission
          ? "Your Stripe restricted key is missing read permissions. In Stripe Dashboard → Developers → API keys → edit the key and grant: 'Payment Method Configurations: Read' and 'Account: Read'. Or use a Standard secret key."
          : null,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      },
    );
  }
});
