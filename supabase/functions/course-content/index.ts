// Returns a course's lessons. Video links for premium courses are only
// included for admins and members with an active premium subscription.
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
    const courseId = String(body?.course_id ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(courseId)) return json({ error: "course_id required" }, 400);

    const { data: course } = await db.from("courses").select("id, tier, is_published").eq("id", courseId).maybeSingle();
    if (!course || !course.is_published) return json({ error: "Course not found" }, 404);

    const { data: modules } = await db.from("course_modules")
      .select("id, title, description, video_url, duration_minutes, sort_order, is_preview")
      .eq("course_id", courseId).order("sort_order");

    let unlocked = course.tier === "free";
    if (!unlocked) {
      const { data: isAdmin } = await db.rpc("has_role", { _user_id: user.id, _role: "admin" });
      unlocked = isAdmin === true || (!!user.email && await hasPremium(user.email));
    }

    const rows = (modules ?? []).map((m) => ({
      ...m,
      video_url: unlocked || m.is_preview ? m.video_url : null,
    }));
    return json({ modules: rows, unlocked });
  } catch (e) {
    console.error("course-content error", e);
    return json({ error: "Could not load lessons" }, 500);
  }
});
