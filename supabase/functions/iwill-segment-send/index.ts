// Send a segmented bonus email to I WILL Letter subscribers filtered by interest.
// Uses Resend directly (not Beehiiv) so we can target sub-segments precisely.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ALLOWED = new Set(["coaching", "leadership", "compliance", "sacred-greeks", "all"]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return json({ error: "Unauthorized" }, 401);
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (!isAdmin) return json({ error: "Forbidden" }, 403);

    const body = await req.json().catch(() => ({}));
    const interest = String(body.interest || "").trim();
    const subject = String(body.subject || "").trim();
    const html = String(body.html || "").trim();
    const dryRun = !!body.dry_run;

    if (!ALLOWED.has(interest)) return json({ error: "Invalid interest" }, 400);
    if (!dryRun && (!subject || !html)) return json({ error: "Subject and html required" }, 400);

    // Pull active signups. interest='all' = everyone subscribed.
    let q = supabase
      .from("newsletter_signups")
      .select("email, first_name, interests")
      .not("email", "is", null);
    if (interest !== "all") {
      // Overlap with the selected interest OR subscriber asked for 'all'
      q = q.or(`interests.cs.{${interest}},interests.cs.{all}`);
    }
    const { data: rows, error } = await q;
    if (error) throw error;

    const seen = new Set<string>();
    const recipients = (rows || []).filter((r: any) => {
      const e = String(r.email || "").toLowerCase();
      if (!e || seen.has(e)) return false;
      seen.add(e);
      return true;
    });

    if (dryRun) return json({ ok: true, count: recipients.length, sample: recipients.slice(0, 5).map((r: any) => r.email) });

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) return json({ error: "RESEND_API_KEY not configured" }, 500);

    const from = "The I WILL Letter <hello@coachlyman.com>";
    const replyTo = "info@focuseddriven.com";
    let sent = 0;
    let failed = 0;

    // Resend batch endpoint: up to 100 per call.
    for (let i = 0; i < recipients.length; i += 100) {
      const batch = recipients.slice(i, i + 100).map((r: any) => ({
        from,
        to: [r.email],
        reply_to: replyTo,
        subject,
        html: html.replace(/\{\{first_name\}\}/g, r.first_name || "friend"),
        tags: [
          { name: "campaign", value: "iwill-segment" },
          { name: "interest", value: interest },
        ],
      }));
      const resp = await fetch("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify(batch),
      });
      if (resp.ok) sent += batch.length;
      else {
        failed += batch.length;
        console.error("resend batch failed", resp.status, await resp.text().catch(() => ""));
      }
    }

    return json({ ok: true, interest, total: recipients.length, sent, failed });
  } catch (e) {
    console.error("iwill-segment-send failed", e);
    return json({ error: String(e) }, 500);
  }
});

function json(b: unknown, status = 200) {
  return new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
