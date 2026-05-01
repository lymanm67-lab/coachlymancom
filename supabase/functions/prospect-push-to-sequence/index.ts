// Phase 3: Push prospects to outbound sequencing tools (Instantly, Smartlead, Lemlist)
// Each provider uses its own webhook/API endpoint. User stores their API key per provider.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Prospect {
  result_id?: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  title?: string | null;
  company?: string | null;
  company_domain?: string | null;
  linkedin_url?: string | null;
  personalization_snippet?: string | null;
}

type Provider = "instantly" | "smartlead" | "lemlist";

interface Body {
  provider: Provider;
  api_key: string;
  campaign_id: string;
  prospects: Prospect[];
}

async function pushInstantly(p: Prospect, apiKey: string, campaignId: string) {
  const r = await fetch("https://api.instantly.ai/api/v2/leads", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      campaign: campaignId,
      email: p.email,
      first_name: p.first_name ?? p.full_name?.split(" ")[0] ?? "",
      last_name: p.last_name ?? p.full_name?.split(" ").slice(1).join(" ") ?? "",
      company_name: p.company ?? "",
      personalization: p.personalization_snippet ?? "",
      custom_variables: { title: p.title, linkedin: p.linkedin_url, domain: p.company_domain },
    }),
  });
  return { ok: r.ok, status: r.status, body: await r.text() };
}

async function pushSmartlead(p: Prospect, apiKey: string, campaignId: string) {
  const r = await fetch(`https://server.smartlead.ai/api/v1/campaigns/${campaignId}/leads?api_key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      lead_list: [{
        email: p.email,
        first_name: p.first_name ?? p.full_name?.split(" ")[0] ?? "",
        last_name: p.last_name ?? p.full_name?.split(" ").slice(1).join(" ") ?? "",
        company_name: p.company ?? "",
        custom_fields: {
          title: p.title ?? "",
          linkedin: p.linkedin_url ?? "",
          personalization: p.personalization_snippet ?? "",
        },
      }],
    }),
  });
  return { ok: r.ok, status: r.status, body: await r.text() };
}

async function pushLemlist(p: Prospect, apiKey: string, campaignId: string) {
  const auth = btoa(`:${apiKey}`);
  const r = await fetch(`https://api.lemlist.com/api/campaigns/${campaignId}/leads/${encodeURIComponent(p.email)}`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      firstName: p.first_name ?? p.full_name?.split(" ")[0] ?? "",
      lastName: p.last_name ?? p.full_name?.split(" ").slice(1).join(" ") ?? "",
      companyName: p.company ?? "",
      jobTitle: p.title ?? "",
      linkedinUrl: p.linkedin_url ?? "",
      icebreaker: p.personalization_snippet ?? "",
    }),
  });
  return { ok: r.ok, status: r.status, body: await r.text() };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: u } = await supa.auth.getUser();
    if (!u.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as Body;
    const { provider, api_key, campaign_id, prospects } = body;
    if (!provider || !api_key || !campaign_id || !Array.isArray(prospects) || prospects.length === 0) {
      return new Response(JSON.stringify({ error: "Missing provider, api_key, campaign_id, or prospects" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!["instantly", "smartlead", "lemlist"].includes(provider)) {
      return new Response(JSON.stringify({ error: "Invalid provider" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const results: Array<{ email: string; ok: boolean; status?: number; error?: string }> = [];

    for (const p of prospects) {
      const email = p.email?.trim().toLowerCase();
      if (!email) {
        results.push({ email: "(missing)", ok: false, error: "No email" });
        continue;
      }

      // Suppression check
      const hashBuf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email));
      const emailHash = Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      const { data: suppressed } = await admin
        .from("prospect_suppression_list")
        .select("id")
        .eq("user_id", u.user.id)
        .eq("email_hash", emailHash)
        .maybeSingle();
      if (suppressed) {
        results.push({ email, ok: false, error: "Suppressed (do-not-contact)" });
        await admin.from("prospect_sequence_pushes").insert({
          user_id: u.user.id, prospect_result_id: p.result_id ?? null, email,
          provider, sequence_id: campaign_id, status: "suppressed", error: "On suppression list",
        });
        continue;
      }

      let result;
      try {
        if (provider === "instantly") result = await pushInstantly(p, api_key, campaign_id);
        else if (provider === "smartlead") result = await pushSmartlead(p, api_key, campaign_id);
        else result = await pushLemlist(p, api_key, campaign_id);
      } catch (e) {
        result = { ok: false, status: 0, body: String((e as Error).message) };
      }

      results.push({ email, ok: result.ok, status: result.status, error: result.ok ? undefined : result.body.slice(0, 200) });
      await admin.from("prospect_sequence_pushes").insert({
        user_id: u.user.id, prospect_result_id: p.result_id ?? null, email,
        provider, sequence_id: campaign_id,
        status: result.ok ? "pushed" : "failed",
        response: { status: result.status, body: result.body.slice(0, 500) },
        error: result.ok ? null : result.body.slice(0, 500),
      });
    }

    const okCount = results.filter((r) => r.ok).length;
    return new Response(JSON.stringify({ pushed: okCount, total: results.length, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
