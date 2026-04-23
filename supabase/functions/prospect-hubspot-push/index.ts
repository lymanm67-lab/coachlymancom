import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Prospect {
  email?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  title?: string | null;
  company?: string | null;
  company_domain?: string | null;
  linkedin_url?: string | null;
  location?: string | null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const HUBSPOT_TOKEN = Deno.env.get("HUBSPOT_PRIVATE_APP_TOKEN");
    if (!HUBSPOT_TOKEN) throw new Error("HUBSPOT_PRIVATE_APP_TOKEN not configured");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Missing auth" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: u } = await supa.auth.getUser();
    if (!u.user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const body = await req.json();
    const prospects: Prospect[] = Array.isArray(body?.prospects) ? body.prospects : [];
    if (!prospects.length) return new Response(JSON.stringify({ error: "No prospects provided" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const results: Array<{ email: string; ok: boolean; id?: string; error?: string }> = [];
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    for (const p of prospects) {
      const email = p.email?.trim().toLowerCase();
      if (!email) {
        results.push({ email: "(missing)", ok: false, error: "No email" });
        continue;
      }
      const properties: Record<string, string> = { email };
      if (p.first_name) properties.firstname = p.first_name;
      if (p.last_name) properties.lastname = p.last_name;
      if (p.title) properties.jobtitle = p.title;
      if (p.company) properties.company = p.company;
      if (p.company_domain) properties.website = p.company_domain;
      if (p.linkedin_url) properties.hs_linkedin_url = p.linkedin_url;
      if (p.location) properties.city = p.location;

      try {
        // Upsert: try create, on 409 update by email
        let r = await fetch("https://api.hubapi.com/crm/v3/objects/contacts", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${HUBSPOT_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ properties }),
        });
        let data = await r.json();
        if (r.status === 409) {
          // already exists — fetch + patch
          const lookup = await fetch(`https://api.hubapi.com/crm/v3/objects/contacts/${encodeURIComponent(email)}?idProperty=email`, {
            headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}` },
          });
          const ld = await lookup.json();
          if (ld.id) {
            const patch = await fetch(`https://api.hubapi.com/crm/v3/objects/contacts/${ld.id}`, {
              method: "PATCH",
              headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}`, "Content-Type": "application/json" },
              body: JSON.stringify({ properties }),
            });
            data = await patch.json();
            r = patch;
          }
        }
        if (!r.ok) throw new Error(data?.message || `HubSpot ${r.status}`);

        results.push({ email, ok: true, id: data.id });
        await admin.from("prospect_hubspot_pushes").insert({
          user_id: u.user.id,
          email,
          hubspot_contact_id: data.id,
          status: "success",
          payload: properties,
        });
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown";
        results.push({ email, ok: false, error: msg });
        await admin.from("prospect_hubspot_pushes").insert({
          user_id: u.user.id,
          email,
          status: "error",
          error: msg,
          payload: properties,
        });
      }
    }

    const ok = results.filter((r) => r.ok).length;
    return new Response(JSON.stringify({ pushed: ok, total: results.length, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown";
    return new Response(JSON.stringify({ error: msg }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
