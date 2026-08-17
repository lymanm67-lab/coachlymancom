// Receives Tally form submissions and emails a notification for each one.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const NOTIFY_TO = "Lymanm67@gmail.com";

const FORM_LABELS: Record<string, string> = {
  obaqE1: "Eiteljorg Museum - Staff Questionnaire",
  GxjZ6j: "Eiteljorg Museum - Leadership Questionnaire",
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c));

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function formatValue(field: { type?: string; value: unknown; options?: Array<{ id: string; text: string }> }) {
  const { value, options } = field;
  if (value === null || value === undefined || value === "") return "";
  if (Array.isArray(value)) {
    const mapped = value.map((v) => {
      const opt = options?.find((o) => o.id === v);
      return opt ? opt.text : String(v);
    });
    return mapped.join(", ");
  }
  if (typeof value === "object") return JSON.stringify(value);
  const opt = options?.find((o) => o.id === value);
  return opt ? opt.text : String(value);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const expected = Deno.env.get("TALLY_WEBHOOK_TOKEN");
    const token = new URL(req.url).searchParams.get("token") ?? "";
    if (!expected || token !== expected) return json({ error: "Unauthorized" }, 401);

    const payload = await req.json().catch(() => null);
    if (!payload) return json({ error: "Invalid payload" }, 400);

    const data = payload?.data ?? {};
    const formId: string = String(data.formId ?? "");
    const formName: string = String(data.formName ?? FORM_LABELS[formId] ?? "Tally form");
    const label = FORM_LABELS[formId] ?? formName;
    const submittedAt = String(data.createdAt ?? new Date().toISOString());

    const fields: Array<{ label?: string; type?: string; value: unknown; options?: Array<{ id: string; text: string }> }> =
      Array.isArray(data.fields) ? data.fields : [];

    const rows = fields
      .map((f) => ({ label: String(f.label ?? "Question"), value: formatValue(f) }))
      .filter((r) => r.value !== "");

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) return json({ error: "Email is not configured" }, 500);

    const dashboard = formId
      ? `https://www.coachlyman.com/admin/eiteljorg-results`
      : "https://www.coachlyman.com/admin";

    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:620px;margin:0 auto;color:#0f172a">
        <h2 style="margin:0 0 6px">New questionnaire response</h2>
        <p style="margin:0 0 4px;font-weight:bold">${esc(label)}</p>
        <p style="margin:0 0 18px;color:#64748b;font-size:13px">Submitted ${esc(submittedAt)}</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          ${rows
            .map(
              (r) => `<tr>
                <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;color:#475569;width:42%;vertical-align:top">${esc(r.label)}</td>
                <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;vertical-align:top">${esc(r.value)}</td>
              </tr>`,
            )
            .join("")}
        </table>
        <p style="margin:22px 0">
          <a href="${dashboard}" style="background:#0f172a;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none">Open results dashboard</a>
        </p>
      </div>`;

    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Coach Lyman <hello@coachlyman.com>",
        to: [NOTIFY_TO],
        subject: `New response: ${label}`,
        html,
      }),
    });

    if (!resp.ok) {
      const detail = await resp.text();
      console.error(`Resend failed [${resp.status}]: ${detail}`);
      return json({ error: "Email send failed", status: resp.status, details: detail }, 502);
    }

    return json({ ok: true, formId, fields: rows.length });
  } catch (e) {
    console.error("tally-webhook error", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
