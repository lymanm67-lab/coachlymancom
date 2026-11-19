// Public waitlist sign-up for webinars that aren't open yet: saves one row per email per webinar
// and emails the owner about each new sign-up. Admin action "notify" emails each waitlisted person once when seats open.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { parseWaitlist, inviteVariant, inviteCopy } from "../_shared/waitlistRules.ts";
import { requireAuth } from "../_shared/authGuard.ts";
import { escapeHtml, plainLine } from "../_shared/escapeHtml.ts";
import { anonHourlyLimit } from "../_shared/anonLimit.ts";

const OWNER = "info@focuseddriven.com";
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json().catch(() => ({}));
    if (body?.action === "notify") return await notify(req, String(body.slug ?? ""));
    if (body?.website) return json({ ok: true }); // honeypot
    const p = parseWaitlist(body);
    if (!p.ok) return json({ error: p.error }, 400);
    const limited = await anonHourlyLimit(req, "webinar-waitlist", 10, corsHeaders);
    if (limited) return limited;

    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: w } = await db.from("webinars").select("title").eq("slug", p.value.slug).maybeSingle();
    if (!w) return json({ error: "Unknown webinar." }, 400);

    const { data: row, error } = await db.from("webinar_waitlist")
      .upsert({ webinar_slug: p.value.slug, first_name: p.value.firstName, email: p.value.email },
        { onConflict: "webinar_slug,email", ignoreDuplicates: true })
      .select("id").maybeSingle();
    if (error) { console.error("waitlist insert failed", error.message); return json({ error: "Could not save. Please try again." }, 500); }
    if (!row) return json({ ok: true, already: true });

    const key = Deno.env.get("RESEND_API_KEY");
    if (key) {
      const { count } = await db.from("webinar_waitlist").select("id", { count: "exact", head: true }).eq("webinar_slug", p.value.slug);
      const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1a1f2e">
        <p><strong>New waitlist sign-up</strong> for ${escapeHtml(w.title)}</p>
        <p>Name: ${escapeHtml(p.value.firstName)}<br/>Email: ${escapeHtml(p.value.email)}</p>
        <p>This webinar now has ${count ?? 1} on its waitlist. See them all in WebinarOS: <a href="https://www.coachlyman.com/admin/webinaros">www.coachlyman.com/admin/webinaros</a></p></div>`;
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: "Coach Lyman <info@coachlyman.com>", to: [OWNER], reply_to: p.value.email,
          subject: plainLine(`New waitlist sign-up: ${p.value.firstName} for ${w.title}`), html }),
      });
      if (res.ok) await db.from("webinar_waitlist").update({ notified_at: new Date().toISOString() }).eq("id", row.id);
      else console.error("waitlist alert failed", res.status);
    }
    return json({ ok: true });
  } catch (e) {
    console.error("waitlist error", (e as Error).message);
    return json({ error: "Something went wrong." }, 500);
  }
});

async function notify(req: Request, slug: string) {
  const g = await requireAuth(req, { requireAdmin: true });
  if (!g.ok) return json({ error: g.error }, g.status);
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return json({ error: "Email service not configured" }, 500);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: w } = await db.from("webinars").select("title,published").eq("slug", slug).maybeSingle();
  if (!w) return json({ error: "Unknown webinar." }, 400);
  if (!w.published) return json({ error: "Publish this webinar first so the sign-up link works." }, 400);
  const { data: rows } = await db.from("webinar_waitlist").select("id,first_name,email").eq("webinar_slug", slug).is("invited_at", null).limit(500);
  let sent = 0, failed = 0;
  const link = `https://www.coachlyman.com/webinar/${slug}`;
  for (const r of rows ?? []) {
    const variant = inviteVariant(r.email);
    // Claim first so a second click never emails the same person twice.
    const { data: claimed } = await db.from("webinar_waitlist").update({ invited_at: new Date().toISOString(), invite_variant: variant })
      .eq("id", r.id).is("invited_at", null).select("id").maybeSingle();
    if (!claimed) continue;
    const c = inviteCopy(slug, w.title, variant);
    const html = `<div style="background:#ffffff;font-family:Arial,sans-serif;font-size:16px;color:#1a1f2e;max-width:560px;margin:0 auto;padding:24px">
      <p>Hi ${escapeHtml(r.first_name)},</p><p>${escapeHtml(c.hook)}</p>
      ${c.when ? `<p><strong>When:</strong> ${escapeHtml(c.when)}</p>` : ""}
      <p><a href="${link}" style="display:inline-block;background:#c8702a;color:#ffffff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Save my free seat</a></p>
      <p>See you there,<br/>Coach Lyman</p>
      <p style="font-size:12px;color:#6b7280">You are getting this one email because you joined the waitlist at www.coachlyman.com.</p></div>`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Coach Lyman <info@coachlyman.com>", reply_to: "info@focuseddriven.com", to: [r.email], subject: plainLine(c.subject), html }),
    });
    if (res.ok) sent++; else { failed++; await db.from("webinar_waitlist").update({ invited_at: null, invite_variant: null }).eq("id", r.id); }
  }
  return json({ ok: true, sent, failed });
}
