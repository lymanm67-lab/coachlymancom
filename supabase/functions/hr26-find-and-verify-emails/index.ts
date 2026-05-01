import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-trigger",
};

const NB_RESULT: Record<number, string> = {
  0: "valid", 1: "invalid", 2: "disposable", 3: "catchall", 4: "unknown",
};

function splitName(full: string): { first: string; last: string } {
  const parts = (full || "").trim().split(/\s+/);
  if (parts.length === 0) return { first: "", last: "" };
  if (parts.length === 1) return { first: parts[0], last: "" };
  return { first: parts[0], last: parts[parts.length - 1] };
}

function extractEmail(text: string, lastName?: string): string | null {
  if (!text) return null;
  const re = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const matches = text.match(re) || [];
  // Filter junk and prefer matches containing last name
  const cleaned = matches
    .map((m) => m.toLowerCase())
    .filter((m) => !m.endsWith(".png") && !m.endsWith(".jpg") && !m.includes("example.com") && !m.includes("yourdomain"));
  if (cleaned.length === 0) return null;
  if (lastName) {
    const ln = lastName.toLowerCase();
    const preferred = cleaned.find((m) => m.split("@")[0].includes(ln));
    if (preferred) return preferred;
  }
  return cleaned[0];
}

async function tryHunter(first: string, last: string, company: string, key: string): Promise<{ email: string | null; quotaExceeded: boolean }> {
  const p = new URLSearchParams({ first_name: first, last_name: last, company, api_key: key });
  const r = await fetch(`https://api.hunter.io/v2/email-finder?${p}`);
  const j = await r.json();
  if (j?.errors?.[0]?.code === 429 || j?.errors?.[0]?.id === "too_many_requests") {
    return { email: null, quotaExceeded: true };
  }
  return { email: j?.data?.email ?? null, quotaExceeded: false };
}

async function tryApollo(first: string, last: string, company: string, key: string): Promise<{ email: string | null; quotaExceeded: boolean }> {
  // Free plan: mixed_people/search is allowed; people/match is paid only
  const r = await fetch("https://api.apollo.io/v1/mixed_people/search", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Api-Key": key, "Cache-Control": "no-cache" },
    body: JSON.stringify({
      q_keywords: `${first} ${last} ${company}`,
      person_titles: [],
      page: 1,
      per_page: 5,
    }),
  });
  if (r.status === 429 || r.status === 402 || r.status === 403) return { email: null, quotaExceeded: true };
  const j = await r.json().catch(() => ({}));
  const people = j?.people ?? [];
  const ln = last.toLowerCase();
  const fn = first.toLowerCase();
  const match = people.find((p: any) =>
    String(p?.first_name || "").toLowerCase() === fn &&
    String(p?.last_name || "").toLowerCase() === ln &&
    p?.email && !String(p.email).includes("email_not_unlocked") && !String(p.email).includes("not_available")
  );
  return { email: match?.email ?? null, quotaExceeded: false };
}

async function tryPerplexity(first: string, last: string, company: string, city: string, state: string, jobTitle: string, key: string): Promise<string | null> {
  const prompt = `Find the verified work email address for this person. Only return a real email you can verify from public sources, otherwise return "NONE".

Name: ${first} ${last}
Job Title: ${jobTitle}
Company: ${company}
Location: ${city}, ${state}

Search the company website, LinkedIn, press releases, conference speaker lists, and public directories. Return ONLY the email address or "NONE", nothing else.`;

  const r = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "sonar-pro",
      messages: [
        { role: "system", content: "You return only a verified work email or the word NONE. Never invent emails." },
        { role: "user", content: prompt },
      ],
      max_tokens: 100,
      temperature: 0,
    }),
  });
  if (!r.ok) return null;
  const j = await r.json();
  const content = j?.choices?.[0]?.message?.content ?? "";
  if (/^\s*none\s*$/i.test(content)) return null;
  return extractEmail(content, last);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const HUNTER = Deno.env.get("HUNTER_API_KEY");
    const APOLLO = Deno.env.get("APOLLO_API_KEY");
    const PPLX = Deno.env.get("PERPLEXITY_API_KEY");
    const NB = Deno.env.get("NEVERBOUNCE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    if (!NB) {
      return new Response(JSON.stringify({ error: "NEVERBOUNCE_API_KEY missing" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const auth = req.headers.get("Authorization") || "";
    const token = auth.replace("Bearer ", "").trim();
    const internalTrigger = req.headers.get("x-internal-trigger") || "";
    const admin = createClient(SUPABASE_URL, SRK);

    // Path A: service-role bearer (server-to-server)
    let authorized = !!token && token === SRK;

    // Path B: internal trigger header matches service role key (for pg_net cron)
    if (!authorized && internalTrigger && internalTrigger === SRK) {
      authorized = true;
    }

    // Path C: user JWT — must resolve to an admin user
    if (!authorized) {
      if (!token) return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
      const { data: u } = await admin.auth.getUser(token);
      if (!u?.user) return new Response(JSON.stringify({ error: "Unauthorized", code: "session_expired" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
      const { data: role } = await admin.from("user_roles").select("role")
        .eq("user_id", u.user.id).eq("role", "admin").maybeSingle();
      if (!role) return new Response(JSON.stringify({ error: "Admin only" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const limit = Math.min(Number(body.limit ?? 25), 50);

    const { data: contacts, error } = await admin
      .from("broadcast_contacts")
      .select("id, name, agency_name, metadata_json")
      .contains("tags", ["HR26"])
      .like("email", "pending+%@hr26.pending")
      .limit(limit);
    if (error) throw error;

    let hunterDead = false;
    let apolloDead = !APOLLO;
    let pplxDead = !PPLX;

    const summary = {
      processed: 0,
      via_hunter: 0, via_apollo: 0, via_perplexity: 0,
      not_found: 0,
      nb_valid: 0, nb_catchall: 0, nb_unknown: 0, nb_invalid: 0, nb_disposable: 0,
      cleared_blank: 0, kept_email: 0, errors: 0,
      hunter_quota_exhausted: false, apollo_quota_exhausted: false,
    };
    const details: any[] = [];

    for (const c of contacts ?? []) {
      summary.processed++;
      const { first, last } = splitName(c.name || "");
      const company = c.agency_name || "";
      const meta = (c.metadata_json as any) || {};
      if (!first || !last || !company) {
        summary.errors++;
        await admin.from("broadcast_contacts")
          .update({ email: null, email_verification_status: "not_found" })
          .eq("id", c.id);
        details.push({ id: c.id, name: c.name, error: "missing name/company", cleared: true });
        continue;
      }

      let foundEmail: string | null = null;
      let foundVia = "";

      try {
        // 1. Hunter
        if (!hunterDead && HUNTER) {
          const h = await tryHunter(first, last, company, HUNTER);
          if (h.quotaExceeded) { hunterDead = true; summary.hunter_quota_exhausted = true; }
          else if (h.email) { foundEmail = h.email; foundVia = "hunter"; summary.via_hunter++; }
        }
        // 2. Apollo
        if (!foundEmail && !apolloDead && APOLLO) {
          const a = await tryApollo(first, last, company, APOLLO);
          if (a.quotaExceeded) { apolloDead = true; summary.apollo_quota_exhausted = true; }
          else if (a.email) { foundEmail = a.email; foundVia = "apollo"; summary.via_apollo++; }
        }
        // 3. Perplexity
        if (!foundEmail && !pplxDead && PPLX) {
          const p = await tryPerplexity(first, last, company, meta.city || "", meta.state || "", meta.job_title || "", PPLX);
          if (p) { foundEmail = p; foundVia = "perplexity"; summary.via_perplexity++; }
        }

        if (!foundEmail) {
          summary.not_found++;
          await admin.from("broadcast_contacts")
            .update({ email: null, email_verification_status: "not_found" })
            .eq("id", c.id);
          summary.cleared_blank++;
          details.push({ id: c.id, name: c.name, status: "not_found" });
          await new Promise((r) => setTimeout(r, 100));
          continue;
        }

        // Verify with NeverBounce
        const nbUrl = `https://api.neverbounce.com/v4/single/check?key=${encodeURIComponent(NB)}&email=${encodeURIComponent(foundEmail)}`;
        const nbJson = await (await fetch(nbUrl)).json();
        const status = nbJson.status === "success" ? (NB_RESULT[nbJson.result] ?? "unknown") : "unknown";

        if (status === "valid" || status === "catchall") {
          if (status === "valid") summary.nb_valid++; else summary.nb_catchall++;
          await admin.from("broadcast_contacts").update({
            email: foundEmail,
            email_verification_status: status,
            email_verification_result: nbJson,
            email_verified_at: new Date().toISOString(),
            source: foundVia,
          } as any).eq("id", c.id);
          summary.kept_email++;
          details.push({ id: c.id, name: c.name, email: foundEmail, status, via: foundVia });
        } else {
          if (status === "invalid") summary.nb_invalid++;
          else if (status === "unknown") summary.nb_unknown++;
          else summary.nb_disposable++;
          await admin.from("broadcast_contacts").update({
            email: null,
            email_verification_status: status,
            email_verification_result: nbJson,
            email_verified_at: new Date().toISOString(),
          }).eq("id", c.id);
          summary.cleared_blank++;
          details.push({ id: c.id, name: c.name, found_email: foundEmail, via: foundVia, status, cleared: true });
        }

        await new Promise((r) => setTimeout(r, 150));
      } catch (e) {
        summary.errors++;
        details.push({ id: c.id, name: c.name, error: String(e) });
      }
    }

    return new Response(JSON.stringify({ summary, details }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
