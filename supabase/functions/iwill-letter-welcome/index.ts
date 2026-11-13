// Sends the I WILL Letter welcome email with a unique 30-day FocusDriven trial code.
// Triggered fire-and-forget from iwill-letter-subscribe.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/I/1
function generateCode(): string {
  const buf = new Uint8Array(8);
  crypto.getRandomValues(buf);
  let s = "";
  for (const b of buf) s += ALPHABET[b % ALPHABET.length];
  return `IWILL-${s}`;
}

const PDF_URL = "https://gift.focuseddriven.com";
const FOCUSDRIVEN_BASE = "https://focuseddriven.com";

function renderHtml({ firstName, code }: { firstName: string; code: string }) {
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";
  const redeemUrl = `${FOCUSDRIVEN_BASE}/redeem?code=${encodeURIComponent(code)}`;
  return `<!doctype html><html><body style="margin:0;background:#F8FAFC;font-family:Inter,Arial,sans-serif;color:#1F2937;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #D4A93A;border-radius:10px;overflow:hidden;">
    <div style="background:#0B1F3A;color:#fff;padding:28px;text-align:center;">
      <div style="font-family:'Playfair Display',Georgia,serif;font-size:26px;font-weight:700;">The I WILL Letter</div>
      <div style="margin-top:6px;font-size:13px;letter-spacing:1px;color:#D4A93A;">CLARITY · CONFIDENCE · ACTION</div>
    </div>
    <div style="padding:32px 28px;">
      <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:24px;color:#0B1F3A;margin:0 0 12px;">Welcome aboard.</h1>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">${greeting} you're in. Here's everything I promised — instant.</p>

      <div style="margin:24px 0;padding:20px;background:#F8FAFC;border-left:4px solid #0F766E;border-radius:8px;">
        <div style="font-weight:700;color:#0B1F3A;margin-bottom:6px;">1 · Your Clarity Starter Kit</div>
        <p style="margin:0 0 12px;font-size:14px;line-height:1.5;color:#374151;">A short, focused PDF to swap "I can't" for one clear next move this week.</p>
        <a href="${PDF_URL}" style="display:inline-block;background:#0B1F3A;color:#fff;text-decoration:none;padding:10px 18px;border-radius:6px;font-weight:700;font-size:13px;letter-spacing:0.5px;">Download the Starter Kit →</a>
      </div>

      <div style="margin:24px 0;padding:20px;background:#0B1F3A;color:#fff;border-radius:8px;">
        <div style="font-weight:700;color:#D4A93A;margin-bottom:6px;">2 · 30 days free in FocusDriven</div>
        <p style="margin:0 0 14px;font-size:14px;line-height:1.5;color:rgba(255,255,255,0.9);">My coaching app for daily clarity and focused action. Your personal trial code:</p>
        <div style="background:#000;border:1px dashed #D4A93A;border-radius:6px;padding:14px;text-align:center;font-family:'Courier New',monospace;font-size:20px;letter-spacing:3px;color:#D4A93A;font-weight:700;">${code}</div>
        <div style="margin-top:14px;text-align:center;">
          <a href="${redeemUrl}" style="display:inline-block;background:#D4A93A;color:#0B1F3A;text-decoration:none;padding:12px 22px;border-radius:6px;font-weight:800;font-size:13px;letter-spacing:0.5px;">Redeem 30-day trial →</a>
        </div>
        <p style="margin:12px 0 0;font-size:12px;color:rgba(255,255,255,0.65);text-align:center;">Code expires in 60 days. Trial runs 30 days from redemption.</p>
      </div>

      <div style="margin:24px 0;padding:20px;background:#F8FAFC;border-left:4px solid #D4A93A;border-radius:8px;">
        <div style="font-weight:700;color:#0B1F3A;margin-bottom:6px;">3 · The Letter — every Thursday</div>
        <p style="margin:0;font-size:14px;line-height:1.5;color:#374151;">One mindset shift. One story. One move. Three-minute read, built to be acted on the same day.</p>
      </div>

      <div style="margin:32px 0 8px;padding-top:20px;border-top:1px solid #E5E7EB;">
        <div style="font-size:12px;letter-spacing:1.5px;color:#0F766E;font-weight:700;margin-bottom:10px;">WHILE YOU'RE HERE</div>
        <p style="margin:0 0 8px;font-size:14px;"><a href="https://www.coachlyman.com/podcast/i-cant-to-i-will/be-a-guest" style="color:#0B1F3A;font-weight:600;">Apply to be a guest on the I CAN'T to I WILL podcast →</a></p>
        <p style="margin:0;font-size:14px;"><a href="https://www.coachlyman.com/podcast/i-cant-to-i-will" style="color:#0B1F3A;font-weight:600;">Listen to recent episodes →</a></p>
      </div>

      <p style="margin:28px 0 0;font-size:14px;color:#374151;">Let's move,<br/><strong style="color:#0B1F3A;">Dr. Lyman A. Montgomery</strong></p>
    </div>
    <div style="background:#0B1F3A;color:rgba(255,255,255,0.7);padding:18px 28px;font-size:11px;text-align:center;">
      You're receiving this because you subscribed at coachlyman.com.<br/>
      Reply to this email anytime — it comes to my inbox.
    </div>
  </div>
</body></html>`;
}

async function sendViaResend(to: string, subject: string, html: string) {
  const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
  if (!LOVABLE_API_KEY || !RESEND_API_KEY) {
    throw new Error("Missing LOVABLE_API_KEY or RESEND_API_KEY");
  }
  const resp = await fetch(`${GATEWAY_URL}/emails`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": RESEND_API_KEY,
    },
    body: JSON.stringify({
      from: "Dr. Lyman Montgomery <hello@coachlyman.com>",
      to: [to],
      reply_to: "partner@coachlyman.com",
      subject,
      html,
    }),
  });
  const body = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(`Resend ${resp.status}: ${JSON.stringify(body)}`);
  return body;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { email, subscriber_id, first_name } = await req.json();
    if (!email || typeof email !== "string") {
      return new Response(JSON.stringify({ error: "email required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Idempotency: don't double-send if welcome already issued for this subscriber
    if (subscriber_id) {
      const { data: existing } = await supabase
        .from("newsletter_signups")
        .select("welcome_sent_at, trial_code_id")
        .eq("id", subscriber_id)
        .maybeSingle();
      if (existing?.welcome_sent_at) {
        return new Response(JSON.stringify({ ok: true, skipped: "already_sent" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Generate unique code (retry on rare collisions)
    let code = "";
    let codeRow: any = null;
    for (let i = 0; i < 5; i++) {
      code = generateCode();
      const { data, error } = await supabase
        .from("iwill_trial_codes")
        .insert({ code, email: email.toLowerCase(), subscriber_id: subscriber_id ?? null })
        .select("id, code")
        .single();
      if (!error) { codeRow = data; break; }
      if (!String(error.message).includes("duplicate")) throw error;
    }
    if (!codeRow) throw new Error("Failed to issue trial code after retries");

    // Send the welcome email
    const html = renderHtml({ firstName: (first_name || "").toString().trim(), code: codeRow.code });
    await sendViaResend(email, "Your I WILL Starter Kit + 30 days free in FocusDriven", html);

    // Mark subscriber
    if (subscriber_id) {
      await supabase
        .from("newsletter_signups")
        .update({ welcome_sent_at: new Date().toISOString(), trial_code_id: codeRow.id })
        .eq("id", subscriber_id);
    }

    return new Response(JSON.stringify({ ok: true, code: codeRow.code }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("iwill-letter-welcome failed", e);
    return new Response(JSON.stringify({ error: String(e?.message || e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
