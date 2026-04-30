import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";
import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const token = authHeader.replace("Bearer ", "");
    const { data: claims, error: claimsErr } = await supabase.auth.getClaims(token);
    if (claimsErr || !claims?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claims.claims.sub;

    // Admin check
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: roleRow } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const NB_KEY = Deno.env.get("NEVERBOUNCE_API_KEY");
    if (!NB_KEY) {
      return new Response(JSON.stringify({ error: "NEVERBOUNCE_API_KEY missing" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const tag: string = body.tag ?? "HR26";
    const limit: number = Math.min(Number(body.limit ?? 100), 500);
    const dryRun: boolean = !!body.dry_run;

    // Fetch unverified contacts with this tag
    const { data: contacts, error: fetchErr } = await admin
      .from("broadcast_contacts")
      .select("id, email, email_verification_status")
      .contains("tags", [tag])
      .is("email_verification_status", null)
      .limit(limit);

    if (fetchErr) throw fetchErr;
    if (!contacts || contacts.length === 0) {
      return new Response(JSON.stringify({ message: "No unverified contacts found", count: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (dryRun) {
      return new Response(
        JSON.stringify({ would_verify: contacts.length, sample: contacts.slice(0, 5).map(c => c.email) }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const RESULT_MAP: Record<number, string> = {
      0: "valid",
      1: "invalid",
      2: "disposable",
      3: "catchall",
      4: "unknown",
    };

    let verified = 0, valid = 0, invalid = 0, catchall = 0, unknown = 0, disposable = 0, errors = 0;
    const details: any[] = [];

    for (const c of contacts) {
      try {
        const url = `https://api.neverbounce.com/v4/single/check?key=${encodeURIComponent(NB_KEY)}&email=${encodeURIComponent(c.email)}`;
        const r = await fetch(url);
        const j = await r.json();
        if (j.status !== "success") {
          errors++;
          details.push({ email: c.email, error: j.message ?? "nb_error" });
          continue;
        }
        const status = RESULT_MAP[j.result] ?? "unknown";
        verified++;
        if (status === "valid") valid++;
        else if (status === "invalid") invalid++;
        else if (status === "catchall") catchall++;
        else if (status === "disposable") disposable++;
        else unknown++;

        await admin.from("broadcast_contacts").update({
          email_verification_status: status,
          email_verification_result: j,
          email_verified_at: new Date().toISOString(),
        }).eq("id", c.id);

        details.push({ email: c.email, status, flags: j.flags });
        // Gentle pacing
        await new Promise((res) => setTimeout(res, 100));
      } catch (e) {
        errors++;
        details.push({ email: c.email, error: String(e) });
      }
    }

    return new Response(
      JSON.stringify({
        tag,
        processed: contacts.length,
        verified,
        summary: { valid, invalid, catchall, unknown, disposable, errors },
        details,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("verify-emails-neverbounce error", e);
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
