import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const HUNTER = Deno.env.get("HUNTER_API_KEY");
    const NB = Deno.env.get("NEVERBOUNCE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    if (!HUNTER || !NB) {
      return new Response(JSON.stringify({ error: "Missing HUNTER_API_KEY or NEVERBOUNCE_API_KEY" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Auth + admin check
    const auth = req.headers.get("Authorization");
    if (!auth) return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
    const admin = createClient(SUPABASE_URL, SRK);
    const { data: u } = await admin.auth.getUser(auth.replace("Bearer ", ""));
    if (!u?.user) return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
    const { data: role } = await admin.from("user_roles").select("role")
      .eq("user_id", u.user.id).eq("role", "admin").maybeSingle();
    if (!role) return new Response(JSON.stringify({ error: "Admin only" }), {
      status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

    const body = await req.json().catch(() => ({}));
    const limit = Math.min(Number(body.limit ?? 30), 50);

    // Fetch HR26 contacts with placeholder emails
    const { data: contacts, error } = await admin
      .from("broadcast_contacts")
      .select("id, name, agency_name, metadata_json")
      .contains("tags", ["HR26"])
      .like("email", "pending+%@hr26.pending")
      .limit(limit);
    if (error) throw error;

    const summary = {
      processed: 0, hunter_found: 0, hunter_not_found: 0,
      nb_valid: 0, nb_catchall: 0, nb_unknown: 0, nb_invalid: 0, nb_disposable: 0,
      cleared_blank: 0, errors: 0,
    };
    const details: any[] = [];

    for (const c of contacts ?? []) {
      summary.processed++;
      const { first, last } = splitName(c.name || "");
      const company = c.agency_name || "";
      if (!first || !last || !company) {
        summary.errors++;
        details.push({ id: c.id, name: c.name, error: "missing name/company" });
        continue;
      }

      try {
        // Hunter email-finder
        const hp = new URLSearchParams({ first_name: first, last_name: last, company, api_key: HUNTER });
        const hRes = await fetch(`https://api.hunter.io/v2/email-finder?${hp}`);
        const hJson = await hRes.json();
        const foundEmail: string | null = hJson?.data?.email ?? null;

        if (!foundEmail) {
          summary.hunter_not_found++;
          // Per instructions: leave blank if can't verify
          await admin.from("broadcast_contacts")
            .update({ email: null, email_verification_status: "not_found" })
            .eq("id", c.id);
          summary.cleared_blank++;
          details.push({ id: c.id, name: c.name, status: "not_found" });
          await new Promise((r) => setTimeout(r, 120));
          continue;
        }
        summary.hunter_found++;

        // NeverBounce verify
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
          }).eq("id", c.id);
          details.push({ id: c.id, name: c.name, email: foundEmail, status });
        } else {
          // invalid / unknown / disposable -> leave blank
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
          details.push({ id: c.id, name: c.name, found_email: foundEmail, status, cleared: true });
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
