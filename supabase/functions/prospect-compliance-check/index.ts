// Phase 5: Compliance pre-check before bulk export / sequence push.
// - Hashes emails and filters against user's suppression list
// - Flags GDPR (EU) and CCPA (California) jurisdictions by domain TLD + provided location
// - Returns a clean list + a quarantined list with reasons
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const EU_TLDS = new Set([
  "de","fr","it","es","nl","be","at","se","fi","dk","ie","pt","gr","pl","cz","hu","ro","bg","hr","sk","si","lt","lv","ee","lu","mt","cy","eu",
]);
const CCPA_HINT = /\b(california|ca,?\s*usa|san francisco|los angeles|san diego|san jose|sacramento)\b/i;

interface Prospect {
  result_id?: string;
  email: string;
  company_domain?: string | null;
  location?: string | null;
}

interface Body {
  prospects: Prospect[];
  enforce_gdpr?: boolean;
  enforce_ccpa?: boolean;
}

async function sha256Hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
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
    const prospects = Array.isArray(body?.prospects) ? body.prospects : [];
    if (!prospects.length) {
      return new Response(JSON.stringify({ error: "No prospects provided" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const enforceGdpr = body.enforce_gdpr !== false;
    const enforceCcpa = body.enforce_ccpa !== false;

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    // Build hash map
    const hashes = await Promise.all(prospects.map((p) => sha256Hex((p.email || "").trim().toLowerCase())));
    const { data: suppressedRows } = await admin
      .from("prospect_suppression_list")
      .select("email_hash, domain")
      .eq("user_id", u.user.id)
      .in("email_hash", hashes.filter(Boolean));
    const suppressedSet = new Set((suppressedRows || []).map((r) => r.email_hash));
    const suppressedDomains = new Set((suppressedRows || []).map((r) => r.domain).filter(Boolean));

    const clean: Prospect[] = [];
    const quarantine: Array<Prospect & { reasons: string[] }> = [];
    let gdprFlagged = 0, ccpaFlagged = 0, suppressedCount = 0, domainSuppressed = 0;

    prospects.forEach((p, i) => {
      const reasons: string[] = [];
      const email = (p.email || "").trim().toLowerCase();
      const domain = (p.company_domain || email.split("@")[1] || "").toLowerCase();
      const tld = domain.split(".").pop() || "";

      if (suppressedSet.has(hashes[i])) { reasons.push("Email on suppression list"); suppressedCount++; }
      if (suppressedDomains.has(domain)) { reasons.push("Domain on suppression list"); domainSuppressed++; }

      if (enforceGdpr && (EU_TLDS.has(tld) || /\b(germany|france|italy|spain|netherlands|sweden|ireland|portugal|poland|austria|belgium|denmark|finland)\b/i.test(p.location || ""))) {
        reasons.push("GDPR jurisdiction (EU)");
        gdprFlagged++;
      }
      if (enforceCcpa && CCPA_HINT.test(p.location || "")) {
        reasons.push("CCPA jurisdiction (California)");
        ccpaFlagged++;
      }

      if (reasons.length === 0) clean.push(p);
      else quarantine.push({ ...p, reasons });
    });

    return new Response(JSON.stringify({
      clean, quarantine,
      summary: {
        total: prospects.length,
        clean_count: clean.length,
        quarantine_count: quarantine.length,
        suppressed: suppressedCount,
        domain_suppressed: domainSuppressed,
        gdpr_flagged: gdprFlagged,
        ccpa_flagged: ccpaFlagged,
      },
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
