import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { sendViaGmail } from "../_shared/gmailSend.ts";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { headshotEmail, LYMAN, receivedNote, SCHEDULE } from "./emails.ts";

// Headshot requests stay off until the owner approves the drafts.
const SEND_ON = false;
const BUCKET = "ebn-headshots";

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

function decodeImage(b64: string): { bytes: Uint8Array; type: string; ext: string } | null {
  const clean = b64.replace(/^data:[^,]+,/, "");
  let bin: string;
  try { bin = atob(clean); } catch { return null; }
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return { bytes, type: "image/jpeg", ext: "jpg" };
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return { bytes, type: "image/png", ext: "png" };
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action ?? "");

    // Scheduled send: the managed cron secret, or an approver doing a dry run / forced stage.
    const rankOf = async () => {
      const auth = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
      if (!auth) return 0;
      const { data: u } = await db.auth.getUser(auth);
      if (!u?.user) return 0;
      const { data } = await db.rpc("ebn_level_rank", { _uid: u.user.id });
      return Number(data ?? 0);
    };

    if (action === "send") {
      const viaCron = authenticateCronRequest(req) === null;
      if (!viaCron && (await rankOf()) < 4) return json({ error: "Not allowed." }, 403);
      const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
      const forced = !viaCron && [1, 2, 3].includes(Number(body?.stage)) ? (Number(body.stage) as 1 | 2 | 3) : null;
      const stage = forced ?? SCHEDULE[today];
      if (!stage) return json({ ok: true, today, stage: null, sent: 0 });
      const { data: rows } = await db.from("ebn_tbar_headshots").select("id,name,email,token,sent_stage")
        .is("received_at", null).lt("sent_stage", stage).order("name");
      const list = rows ?? [];
      if (body?.dry_run || !SEND_ON) return json({ ok: true, today, stage, dryRun: true, sendOn: SEND_ON, wouldSend: list.map((r) => r.name) });
      let sent = 0, failed = 0;
      for (const r of list) {
        const m = headshotEmail(stage, r.name, r.token);
        try {
          await sendViaGmail({ to: r.email, cc: LYMAN, replyTo: LYMAN, subject: m.subject, html: m.html });
          await db.from("ebn_tbar_headshots").update({ sent_stage: stage, last_sent_at: new Date().toISOString() }).eq("id", r.id);
          sent++;
        } catch (e) {
          console.error("headshot send failed", r.id, String(e).slice(0, 200));
          failed++;
        }
      }
      return json({ ok: true, stage, sent, failed });
    }

    if (action === "info" || action === "upload") {
      const p = z.object({ token: z.string().uuid() }).safeParse(body);
      if (!p.success) return json({ error: "This link isn't valid." }, 400);
      const { data: row } = await db.from("ebn_tbar_headshots").select("id,name,received_at").eq("token", p.data.token).maybeSingle();
      if (!row) return json({ error: "This link isn't valid." }, 404);
      if (action === "info") return json({ ok: true, name: row.name, received: !!row.received_at });

      const img = typeof body?.image === "string" && body.image.length < 9_000_000 ? decodeImage(body.image) : null;
      if (!img) return json({ error: "Please choose a JPG or PNG photo under 6 MB." }, 400);
      const path = `${row.id}/${Date.now()}.${img.ext}`;
      const { error: upErr } = await db.storage.from(BUCKET).upload(path, img.bytes, { contentType: img.type, upsert: false });
      if (upErr) return json({ error: "The upload didn't go through. Please try again." }, 500);
      await db.from("ebn_tbar_headshots").update({ photo_path: path, received_at: new Date().toISOString(), approved: false, approved_at: null }).eq("id", row.id);
      try { const n = receivedNote(row.name); await sendViaGmail({ to: LYMAN, subject: n.subject, html: n.html }); } catch (e) { console.error("notify failed", String(e).slice(0, 200)); }
      return json({ ok: true });
    }

    // Approved photos for the public T-BAR page: names and short-lived image links only.
    if (action === "public") {
      const { data: rows } = await db.from("ebn_tbar_headshots").select("name,photo_path").eq("approved", true).not("photo_path", "is", null);
      const out: { name: string; url: string }[] = [];
      for (const r of rows ?? []) {
        const { data } = await db.storage.from(BUCKET).createSignedUrl(r.photo_path!, 60 * 60 * 24);
        if (data?.signedUrl) out.push({ name: r.name, url: data.signedUrl });
      }
      return json({ ok: true, photos: out });
    }

    if ((await rankOf()) < 4) return json({ error: "Only approvers can do that." }, 403);

    if (action === "list") {
      const { data: rows } = await db.from("ebn_tbar_headshots").select("id,name,sent_stage,last_sent_at,photo_path,received_at,approved").order("name");
      const out = [];
      for (const r of rows ?? []) {
        let url: string | null = null;
        if (r.photo_path) url = (await db.storage.from(BUCKET).createSignedUrl(r.photo_path, 60 * 60)).data?.signedUrl ?? null;
        out.push({ id: r.id, name: r.name, sent_stage: r.sent_stage, received_at: r.received_at, approved: r.approved, url });
      }
      return json({ ok: true, rows: out, sendOn: SEND_ON });
    }

    if (action === "approve") {
      const p = z.object({ id: z.string().uuid(), approved: z.boolean() }).safeParse(body);
      if (!p.success) return json({ error: "Bad request." }, 400);
      const { error } = await db.from("ebn_tbar_headshots").update({ approved: p.data.approved, approved_at: p.data.approved ? new Date().toISOString() : null })
        .eq("id", p.data.id).not("photo_path", "is", null);
      if (error) return json({ error: "That didn't save." }, 500);
      return json({ ok: true });
    }

    return json({ error: "Unknown action." }, 400);
  } catch (e) {
    console.error("ebn-headshots error", String(e).slice(0, 300));
    return json({ error: "Something went wrong." }, 500);
  }
});
