// Signs the current user up for an event. Free events are open to any
// signed-in user; premium events need an admin or an active premium membership.
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
const PREMIUM_PRODUCTS = ["prod_U5xJ2rOdw2WwAL", "prod_U5yBfi9o2fT6hv"];

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function hasPremium(email: string): Promise<boolean> {
  const key = Deno.env.get("STRIPE_SECRET_KEY");
  if (!key) return false;
  const stripe = new Stripe(key, { apiVersion: "2025-08-27.basil" });
  const customers = await stripe.customers.list({ email, limit: 1 });
  if (!customers.data.length) return false;
  const subs = await stripe.subscriptions.list({ customer: customers.data[0].id, status: "active", limit: 10 });
  return subs.data.some((s) => s.items.data.some((i) => PREMIUM_PRODUCTS.includes(String(i.price.product))));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false },
    });
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: u } = await db.auth.getUser(token);
    const user = u?.user;
    if (!user) return json({ error: "Please sign in." }, 401);

    const body = await req.json().catch(() => ({}));
    const eventId = String(body?.event_id ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(eventId)) return json({ error: "event_id required" }, 400);

    const { data: event } = await db.from("events").select("id, tier, is_published").eq("id", eventId).maybeSingle();
    if (!event || !event.is_published) return json({ error: "Event not found" }, 404);

    if (event.tier !== "free") {
      const { data: isAdmin } = await db.rpc("has_role", { _user_id: user.id, _role: "admin" });
      const allowed = isAdmin === true || (!!user.email && await hasPremium(user.email));
      if (!allowed) return json({ error: "This event is for premium members.", premium_required: true }, 403);
    }

    const { error } = await db.from("event_registrations").upsert(
      { event_id: eventId, user_id: user.id, status: "registered", cancelled_at: null },
      { onConflict: "event_id,user_id" },
    );
    if (error) throw error;
    return json({ registered: true });
  } catch (e) {
    console.error("event-register error", e instanceof Error ? e.message : String(e));
    return json({ error: "Could not register for this event" }, 500);
  }
});
