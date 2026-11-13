// Sends a daily morning email to admins listing today's incomplete cadence tasks.
import { requireAuth, guardFail } from "../_shared/authGuard.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const DAY_MAP: Record<number, string> = {
  1: "MON", 2: "TUE", 3: "WED", 4: "THU", 5: "FRI", 6: "WKND", 0: "WKND",
};
const DAY_LABEL: Record<string, string> = {
  MON: "Monday", TUE: "Tuesday", WED: "Wednesday", THU: "Thursday",
  FRI: "Friday", WKND: "Weekend",
};

function getMondayOfThisWeek(): string {
  const d = new Date();
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = date.getUTCDay();
  const diff = dow === 0 ? -6 : 1 - dow;
  date.setUTCDate(date.getUTCDate() + diff);
  return date.toISOString().slice(0, 10);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);
  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");

    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(url, serviceKey);

    const week_start = getMondayOfThisWeek();
    const today = DAY_MAP[new Date().getUTCDay()];

    // Fetch today's tasks
    const { data: tasks, error: tErr } = await supabase
      .from("content_cadence_tasks")
      .select("title, description, link, completed, tier, complete_token")
      .eq("week_start", week_start)
      .eq("day_of_week", today)
      .order("tier", { ascending: true });
    if (tErr) throw tErr;

    const incomplete = (tasks || []).filter(t => !t.completed);
    if (incomplete.length === 0) {
      return new Response(JSON.stringify({ ok: true, skipped: "no incomplete tasks" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch admin emails
    const { data: admins, error: aErr } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");
    if (aErr) throw aErr;
    const adminIds = (admins || []).map(a => a.user_id);
    if (adminIds.length === 0) {
      return new Response(JSON.stringify({ ok: true, skipped: "no admins" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get admin emails from auth
    const { data: usersData, error: uErr } = await supabase.auth.admin.listUsers();
    if (uErr) throw uErr;
    const recipients = usersData.users
      .filter(u => adminIds.includes(u.id) && u.email)
      .map(u => u.email!);

    if (recipients.length === 0) {
      return new Response(JSON.stringify({ ok: true, skipped: "no admin emails" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const dashboardUrl = "https://www.coachlyman.com/admin/dashboard";
    const completeBase = `${url}/functions/v1/cadence-complete-task?token=`;
    const tasksHtml = incomplete.map(t => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #eee;">
          <div style="font-weight:600;color:#1a1a2e;">${escapeHtml(t.title)}</div>
          ${t.description ? `<div style="font-size:13px;color:#555;margin-top:3px;">${escapeHtml(t.description)}</div>` : ""}
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
            <a href="${completeBase}${t.complete_token}" style="display:inline-block;background:#16a34a;color:#fff;padding:6px 12px;border-radius:4px;text-decoration:none;font-size:12px;font-weight:600;">✓ Mark done</a>
            ${t.link ? `<a href="https://www.coachlyman.com${t.link}" style="display:inline-block;background:#f1f5f9;color:#0f172a;padding:6px 12px;border-radius:4px;text-decoration:none;font-size:12px;font-weight:600;">Open &rarr;</a>` : ""}
          </div>
        </td>
      </tr>`).join("");

    const html = `
      <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#1a1a2e;">
        <h1 style="font-size:22px;margin:0 0 6px;">Today's Content Cadence</h1>
        <p style="color:#666;margin:0 0 20px;">${DAY_LABEL[today]} &middot; ${incomplete.length} task${incomplete.length === 1 ? "" : "s"} remaining</p>
        <table style="width:100%;border-collapse:collapse;">${tasksHtml}</table>
        <div style="margin-top:24px;text-align:center;">
          <a href="${dashboardUrl}" style="display:inline-block;background:#0f172a;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;">Open Dashboard</a>
        </div>
        <p style="color:#999;font-size:11px;margin-top:30px;text-align:center;">Coach Lyman ERP &middot; Daily Cadence Reminder</p>
      </div>`;

    const subject = `Today's content: ${incomplete.length} task${incomplete.length === 1 ? "" : "s"} remaining`;

    const sendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Coach Lyman <info@coachlyman.com>",
        reply_to: "info@focuseddriven.com",
        to: recipients,
        subject,
        html,
      }),
    });
    const sendData = await sendRes.json();
    if (!sendRes.ok) throw new Error(`Resend error: ${JSON.stringify(sendData)}`);

    return new Response(JSON.stringify({ ok: true, sent_to: recipients.length, tasks: incomplete.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
