// Public waitlist sign-up for webinars that aren't open yet: saves one row per email per webinar
// and emails the owner about each new sign-up.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { parseWaitlist } from "../_shared/waitlistRules.ts";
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
