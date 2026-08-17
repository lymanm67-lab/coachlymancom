// Registers (or refreshes) Tally webhooks so each submission triggers an email.
import { requireAuth } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/tally";
const FORM_IDS = ["obaqE1", "GxjZ6j"];

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const guard = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!guard.ok) return json({ error: guard.error }, guard.status);

  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  const tallyKey = Deno.env.get("TALLY_API_KEY");
  const token = Deno.env.get("TALLY_WEBHOOK_TOKEN");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  if (!lovableKey || !tallyKey) return json({ error: "Tally connection is not configured" }, 500);
  if (!token) return json({ error: "TALLY_WEBHOOK_TOKEN is not configured" }, 500);

  const targetUrl = `${supabaseUrl}/functions/v1/tally-webhook?token=${token}`;
  const headers = {
    Authorization: `Bearer ${lovableKey}`,
    "X-Connection-Api-Key": tallyKey,
    "Content-Type": "application/json",
  };

  const results: Array<Record<string, unknown>> = [];

  // Existing webhooks (avoid duplicates).
  const listResp = await fetch(`${GATEWAY_URL}/webhooks`, { method: "GET", headers });
  const listBody = await listResp.text();
  if (!listResp.ok) {
    console.error(`Tally webhook list failed [${listResp.status}]: ${listBody}`);
    return json({ error: "Could not read Tally webhooks", status: listResp.status, details: listBody }, listResp.status);
  }
  let existing: Array<{ id: string; formId: string; url: string }> = [];
  try {
    const parsed = JSON.parse(listBody);
    existing = Array.isArray(parsed) ? parsed : (parsed.items ?? []);
  } catch { /* ignore */ }

  for (const formId of FORM_IDS) {
    const match = existing.find((w) => w.formId === formId);
    if (match) {
      const resp = await fetch(`${GATEWAY_URL}/webhooks/${match.id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ formId, url: targetUrl, eventTypes: ["FORM_RESPONSE"], isEnabled: true }),
      });
      const body = resp.status === 204 ? "" : await resp.text();
      if (!resp.ok) console.error(`Tally webhook update failed [${resp.status}]: ${body}`);
      results.push({ formId, action: "updated", ok: resp.ok, status: resp.status });
      continue;
    }
    const resp = await fetch(`${GATEWAY_URL}/webhooks`, {
      method: "POST",
      headers,
      body: JSON.stringify({ formId, url: targetUrl, eventTypes: ["FORM_RESPONSE"] }),
    });
    const body = await resp.text();
    if (!resp.ok) console.error(`Tally webhook create failed [${resp.status}]: ${body}`);
    results.push({ formId, action: "created", ok: resp.ok, status: resp.status });
  }

  return json({ ok: results.every((r) => r.ok), results });
});
