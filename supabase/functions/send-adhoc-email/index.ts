// One-off admin email sender. Gated by ADHOC_EMAIL_TOKEN header OR an admin session.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-adhoc-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const OWNER_INBOXES = ["lymanm67@gmail.com", "info@focuseddriven.com"];

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const token = Deno.env.get("ADHOC_EMAIL_TOKEN");
  const headerToken = req.headers.get("x-adhoc-token");
  const authHeader = req.headers.get("Authorization") || "";

  // The shared token is only for internal notifications to the owner inboxes.
  const viaToken = !!token && headerToken === token;
  let authorized = viaToken;

  // Allow in-app admins (signed in with their own account) to send previews without
  // ever seeing the shared token. Authorization is verified server-side.
  if (!authorized && authHeader.startsWith("Bearer ")) {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: { user } } = await admin.auth.getUser();
    if (user) {
      const { data: isAdmin } = await admin.rpc("has_role", { _user_id: user.id, _role: "admin" });
      authorized = !!isAdmin;
    }
  }

  if (!authorized) {
    return json({ error: "Unauthorized" }, 401);
  }

  try {
    const body = await req.json().catch(() => ({}));
    const to: string[] = Array.isArray(body.to) ? body.to.map(String).slice(0, 20) : [];
    const cc: string[] = Array.isArray(body.cc) ? body.cc.map(String).slice(0, 20) : [];
    const subject = String(body.subject || "").trim();
    const html = String(body.html || "").trim();
    const from = String(body.from || "Dr. Lyman Montgomery <hello@coachlyman.com>");
    const replyTo = String(body.reply_to || "info@focuseddriven.com");
    // Optional attachments: [{ filename, path }] or [{ filename, content: base64 }]
    const attachments = Array.isArray(body.attachments)
      ? body.attachments
          .slice(0, 10)
          .map((a: Record<string, unknown>) => {
            const filename = String(a?.filename || "").trim();
            if (!filename) return null;
            if (a?.path) return { filename, path: String(a.path) };
            if (a?.content) return { filename, content: String(a.content) };
            return null;
          })
          .filter(Boolean)
      : [];

    if (!to.length || !subject || !html) return json({ error: "to, subject and html required" }, 400);

    // Token callers (scheduled jobs) can only email the owner inboxes.
    if (viaToken) {
      const outside = [...to, ...cc].find((e) => !OWNER_INBOXES.includes(e.trim().toLowerCase()));
      if (outside) return json({ error: "Recipient not allowed" }, 403);
    }
    // Only send from this app's own domain.
    const fromAddr = (from.match(/<([^>]+)>/)?.[1] ?? from).trim().toLowerCase();
    if (!/^[^\s@]+@coachlyman\.com$/.test(fromAddr)) return json({ error: "Sender not allowed" }, 400);
    // Attachment links must be public https files, never internal addresses.
    for (const a of attachments as Array<{ path?: string }>) {
      if (a.path && !/^https:\/\//i.test(a.path)) return json({ error: "Attachment link must use https" }, 400);
    }

    const bad = [...to, ...cc].find((e) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
    if (bad) return json({ error: `Invalid email: ${bad}` }, 400);

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) return json({ error: "RESEND_API_KEY not configured" }, 500);

    const results: Array<{ to: string; id?: string; error?: string }> = [];
    for (const recipient of to) {
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [recipient], ...(cc.length ? { cc } : {}), subject, html, reply_to: replyTo, ...(attachments.length ? { attachments } : {}) }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        console.error("resend failed", recipient, resp.status, JSON.stringify(data));
        results.push({ to: recipient, error: data?.message || `Resend ${resp.status}` });
      } else {
        results.push({ to: recipient, id: data?.id });
      }
    }

    return json({ ok: true, results });
  } catch (e) {
    console.error("send-adhoc-email failed", e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
