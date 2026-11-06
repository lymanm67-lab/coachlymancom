import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

// Anyone can send a post idea to the Bobcat Hub; it waits in the approval queue.
const FROM = "Akron/Canton Ebony Bobcat Network <ebn@coachlyman.com>";
const REPLY_TO = "ebnakroncanton@gmail.com";
const OWNER_EMAIL = "lymanm67@gmail.com";
const HUB = "https://www.akroncantonbobcats.com";

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const schema = z.object({
  kind: z.enum(["photo", "event", "news", "spotlight"]),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(3000).optional(),
  starts_at: z.string().max(40).optional(),
  location: z.string().trim().max(200).optional(),
  website: z.string().max(0).optional(), // honeypot
  images: z.array(z.string().max(4_000_000)).max(4).optional(),
});

async function sendEmail(to: string[], subject: string, html: string) {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key || !to.length) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to, reply_to: REPLY_TO, subject, html }),
  }).catch(() => {});
}
const wrap = (body: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#14271f"><p style="color:#b8860b;font-weight:bold;text-transform:uppercase;letter-spacing:1px">Akron Canton EBN Affiliate</p>${body}<p style="font-size:12px;color:#667">Akron-Canton Bobcat Hub &middot; ${HUB}</p></div>`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const parsed = schema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: "Please fill in your name, a valid email and a title." }, 400);
    const p = parsed.data;
    if (p.kind === "event" && !p.starts_at) return json({ error: "Please add the event date and time." }, 400);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const email = p.email.toLowerCase();

    // Keep the queue clean: at most 5 posts per email per day.
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const { count } = await db.from("ebn_submissions").select("id", { count: "exact", head: true })
      .eq("submitter_email", email).gte("created_at", since);
    if ((count ?? 0) >= 5) return json({ error: "Thanks! You've sent the most we can take today. Please try again tomorrow." }, 429);

    const paths: string[] = [];
    for (const [i, img] of (p.images ?? []).entries()) {
      const m = img.match(/^data:image\/(jpeg|png|webp);base64,(.+)$/);
      if (!m) continue;
      const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
      const path = `public-submissions/${crypto.randomUUID()}-${i}.${m[1] === "jpeg" ? "jpg" : m[1]}`;
      const { error } = await db.storage.from("ebn-media").upload(path, bytes, { contentType: `image/${m[1]}` });
      if (!error) paths.push(path);
    }
    if (p.kind === "photo" && !paths.length) return json({ error: "Please add at least one photo." }, 400);

    const payload: Record<string, unknown> = { description: p.description ?? "" };
    if (p.kind === "event") { payload.starts_at = new Date(p.starts_at!).toISOString(); payload.location = p.location ?? ""; }

    const { error } = await db.from("ebn_submissions").insert({
      user_id: null, submitter_name: p.name, submitter_email: email,
      kind: p.kind, title: p.title, payload, file_paths: paths,
    });
    if (error) return json({ error: "We could not save your post. Please try again." }, 400);

    const { data: approvers } = await db.from("ebn_member_roles").select("email").in("level", ["approver", "webmaster"]);
    const to = [...new Set([OWNER_EMAIL, ...(approvers ?? []).map((a: any) => a.email).filter(Boolean)])];
    await sendEmail(to, `New public ${p.kind} to review: ${p.title}`,
      wrap(`<p><b>${esc(p.name)}</b> (${esc(email)}) sent a ${esc(p.kind)}: <b>${esc(p.title)}</b>.</p><p><a href="${HUB}/ebn/my-hub">Review it in the approval queue</a></p>`));
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});
