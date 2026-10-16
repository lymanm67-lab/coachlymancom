// Admin-only document search indexer. Actions:
//  - reindex: collects documents, decks, proposals, agreements and stored files
//    (extracting PDF text) into public.search_index.
//  - sign: returns a short-lived download link for an indexed stored file.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { extractText, getDocumentProxy } from "npm:unpdf@0.12.1";
import { requireAuth } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

// Buckets holding documents (media-only buckets are skipped).
const FILE_BUCKETS = ["financial-docs", "lead-magnets", "ebn-agenda"];
const MAX_BODY = 60000;

type Row = {
  source: string; ref_id: string; title: string; subtitle?: string | null;
  path?: string | null; bucket?: string | null; object_path?: string | null; body: string;
};

const clip = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, MAX_BODY);
const stripHtml = (s: string | null | undefined) => (s ?? "").replace(/<[^>]+>/g, " ");

function slideText(slides: unknown): string {
  try { return JSON.stringify(slides ?? "").replace(/"[a-zA-Z_]+":/g, " ").replace(/[{}\[\]",]/g, " "); }
  catch { return ""; }
}

async function listAll(db: any, bucket: string, prefix = ""): Promise<string[]> {
  const out: string[] = [];
  const { data } = await db.storage.from(bucket).list(prefix, { limit: 1000 });
  for (const item of data ?? []) {
    const full = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id) out.push(full); else out.push(...await listAll(db, bucket, full));
  }
  return out;
}

async function pdfText(db: any, bucket: string, path: string): Promise<string> {
  try {
    const { data } = await db.storage.from(bucket).download(path);
    if (!data || data.size > 8_000_000) return "";
    const pdf = await getDocumentProxy(new Uint8Array(await data.arrayBuffer()));
    const { text } = await extractText(pdf, { mergePages: true });
    return String(text ?? "");
  } catch (e) {
    console.error("pdf extract failed", bucket, path, e instanceof Error ? e.message : e);
    return "";
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const guard = await requireAuth(req, { requireAdmin: true });
  if (!guard.ok) return json({ error: guard.error }, guard.status);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  let body: any = {};
  try { body = await req.json(); } catch { /* empty */ }

  if (body.action === "sign") {
    const bucket = String(body.bucket ?? ""), path = String(body.path ?? "");
    if (!FILE_BUCKETS.includes(bucket) || !path || path.length > 500) return json({ error: "Invalid file" }, 400);
    const { data, error } = await db.storage.from(bucket).createSignedUrl(path, 600);
    if (error) return json({ error: error.message }, 400);
    return json({ url: data.signedUrl });
  }

  if (body.action !== "reindex") return json({ error: "Unknown action" }, 400);

  const rows: Row[] = [];
  const [decks, proposals, agreements, notes, compliance, templates, flipbooks, financial] = await Promise.all([
    db.from("generated_decks").select("id,title,audience,outline_input,slides").limit(1000),
    db.from("proposals").select("id,title,summary,notes,status").limit(1000),
    db.from("agreements").select("id,title,content,notes,status").limit(1000),
    db.from("promissory_notes").select("id,title,additional_terms,notes,status,share_token").limit(1000),
    db.from("compliance_documents").select("id,title,document_type,notes,tags").limit(1000),
    db.from("document_templates").select("id,name,description,category,doc_type").limit(1000),
    db.from("flipbooks").select("id,title,description,slug").limit(1000),
    db.from("financial_documents").select("id,file_name,category,notes").limit(1000),
  ]);

  for (const d of decks.data ?? []) rows.push({ source: "deck", ref_id: d.id, title: d.title || "Untitled deck", subtitle: "Slide deck", path: `/admin/slides/${d.id}`, body: clip(`${d.audience ?? ""} ${d.outline_input ?? ""} ${slideText(d.slides)}`) });
  for (const p of proposals.data ?? []) rows.push({ source: "proposal", ref_id: p.id, title: p.title || "Proposal", subtitle: `Proposal · ${p.status ?? ""}`, path: "/admin/proposals", body: clip(`${p.summary ?? ""} ${p.notes ?? ""}`) });
  for (const a of agreements.data ?? []) rows.push({ source: "agreement", ref_id: a.id, title: a.title || "Agreement", subtitle: `Agreement · ${a.status ?? ""}`, path: "/admin/agreements", body: clip(`${stripHtml(a.content)} ${a.notes ?? ""}`) });
  for (const n of notes.data ?? []) rows.push({ source: "promissory_note", ref_id: n.id, title: n.title || "Promissory note", subtitle: `Promissory note · ${n.status ?? ""}`, path: n.share_token ? `/promissory-note/${n.share_token}` : "/admin/documents", body: clip(`${n.additional_terms ?? ""} ${n.notes ?? ""}`) });
  for (const c of compliance.data ?? []) rows.push({ source: "compliance", ref_id: c.id, title: c.title, subtitle: `Compliance · ${c.document_type ?? ""}`, path: "/admin/documents", body: clip(`${c.notes ?? ""} ${(c.tags ?? []).join(" ")}`) });
  for (const t of templates.data ?? []) rows.push({ source: "template", ref_id: t.id, title: t.name, subtitle: `Template · ${t.category ?? t.doc_type ?? ""}`, path: "/admin/documents", body: clip(t.description ?? "") });
  for (const f of flipbooks.data ?? []) rows.push({ source: "flipbook", ref_id: f.id, title: f.title, subtitle: "Flipbook", path: "/admin/flipbooks", body: clip(f.description ?? "") });
  for (const f of financial.data ?? []) rows.push({ source: "financial_doc", ref_id: f.id, title: f.file_name, subtitle: `Financial document · ${f.category ?? ""}`, path: "/financial-command-center", body: clip(f.notes ?? "") });

  // Stored files: reuse existing extracted text unless the file is new.
  const { data: existing } = await db.from("search_index").select("ref_id,body").eq("source", "file");
  const known = new Map((existing ?? []).filter((e: any) => e.body).map((e: any) => [e.ref_id, e.body]));
  let extracted = 0;
  for (const bucket of FILE_BUCKETS) {
    for (const path of await listAll(db, bucket)) {
      const ref = `${bucket}/${path}`;
      const name = path.split("/").pop() ?? path;
      let text = known.get(ref) ?? "";
      if (!known.has(ref) && /\.pdf$/i.test(name) && extracted < 1) {
        text = clip(await pdfText(db, bucket, path));
        extracted++;
        await db.from("search_index").upsert({ source: "file", ref_id: ref, title: name, subtitle: `File · ${bucket}`, bucket, object_path: path, body: text }, { onConflict: "source,ref_id" });
      }
      rows.push({ source: "file", ref_id: ref, title: name, subtitle: `File · ${bucket}`, bucket, object_path: path, body: text });
    }
  }

  const stamped = rows.map((r) => ({ ...r, updated_at: new Date().toISOString() }));
  for (let i = 0; i < stamped.length; i += 200) {
    const { error } = await db.from("search_index").upsert(stamped.slice(i, i + 200), { onConflict: "source,ref_id" });
    if (error) return json({ error: error.message }, 500);
  }
  // Remove entries whose source record no longer exists.
  const { data: all } = await db.from("search_index").select("id,source,ref_id");
  const keep = new Set(rows.map((r) => `${r.source}|${r.ref_id}`));
  const stale = (all ?? []).filter((r: any) => !keep.has(`${r.source}|${r.ref_id}`)).map((r: any) => r.id);
  if (stale.length) await db.from("search_index").delete().in("id", stale);

  const pending = rows.filter((r) => r.source === "file" && /\.pdf$/i.test(r.title) && !known.has(r.ref_id)).length - extracted;
  return json({ indexed: rows.length, pdfsExtracted: extracted, pdfsPending: Math.max(0, pending), removed: stale.length });
});
