import { useEffect, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { LEVEL2_FIELDS, LEVEL2_SECTIONS, answerText, fillBlanks, mergeAnswers, mergeSaved, type Answers, type Field } from "@/lib/tbarLevel2";
import { readUploadedDocument } from "@/lib/readUploadedDocument";

const inputCls = "mt-1 w-full rounded-md border border-emerald-700 bg-white px-3 py-2 text-sm text-slate-900";

export default function TbarLevel2Form() {
  const [a, setA] = useState<Answers>(mergeAnswers(null));
  const [meta, setMeta] = useState<{ by?: string | null; at?: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [reading, setReading] = useState(false);
  const [justFilled, setJustFilled] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  // The stored answers this screen last loaded or saved; Save merges against it.
  const baseRef = useRef<Answers>(mergeAnswers(null));
  const aRef = useRef(a);
  aRef.current = a;

  async function importDoc(file: File) {
    setReading(true);
    try {
      const doc = await readUploadedDocument(file);
      const { data, error } = await supabase.functions.invoke("ebn-level2-import", { body: doc });
      if (error || data?.error) {
        let msg = data?.error as string | undefined;
        try { msg ??= (await (error as any)?.context?.json?.())?.error; } catch { /* ignore */ }
        throw new Error(msg || "Could not read the document. Please try again.");
      }
      const { answers, filled } = fillBlanks(aRef.current, (data?.answers ?? {}) as Answers);
      setA(answers);
      setJustFilled(filled);
      const found = Object.keys(data?.answers ?? {}).length;
      if (filled.length) toast.success(`Filled ${filled.length} empty question${filled.length === 1 ? "" : "s"}. Review them, then press Save.`);
      else toast.info(found ? "The document's answers are already in the form, so nothing changed." : "The document didn't answer any of the questions.");
    } catch (e: any) {
      toast.error(e?.message || "Could not read the document.");
    } finally {
      setReading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  useEffect(() => {
    supabase.from("ebn_tbar_level2_application").select("*").eq("id", 1).maybeSingle().then(({ data }) => {
      if (data) { baseRef.current = mergeAnswers(data.answers as Answers); setA(baseRef.current); setMeta({ by: data.updated_by_email, at: data.updated_at }); }
    });
  }, []);

  const set = (k: string, v: Answers[string]) => setA((p) => ({ ...p, [k]: v }));

  async function save() {
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    // Reload the shared copy first so a co-chair's newer answers are kept, not overwritten.
    const { data: cur, error: readErr } = await supabase.from("ebn_tbar_level2_application").select("answers").eq("id", 1).maybeSingle();
    if (readErr) { setSaving(false); return toast.error(`Could not save: ${readErr.message}`); }
    const latest = cur ? mergeAnswers(cur.answers as Answers) : baseRef.current;
    const { answers, conflicts } = mergeSaved(baseRef.current, a, latest);
    const row = { id: 1, answers, updated_by: u.user?.id ?? null, updated_by_email: u.user?.email ?? null, updated_at: new Date().toISOString() };
    const { error } = await supabase.from("ebn_tbar_level2_application").upsert(row);
    setSaving(false);
    if (error) return toast.error(`Could not save: ${error.message}`);
    baseRef.current = answers;
    setA(answers);
    setMeta({ by: row.updated_by_email, at: row.updated_at });
    if (conflicts.length) {
      const names = conflicts.map((k) => LEVEL2_FIELDS.find((f) => f.key === k)?.label ?? k).join("; ");
      toast.warning(`Saved. Someone else also changed: ${names}. Your answer was kept; check with them.`, { duration: 12000 });
      return;
    }
    toast.success("Saved for the committee");
  }

  function pdf() {
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const W = 612, M = 50; let y = M;
    const need = (h: number) => { if (y + h > 742) { doc.addPage(); y = M; } };
    doc.setFont("helvetica", "bold").setFontSize(15);
    doc.text("OUAA Sponsored Event Level 2 Support Application", M, y); y += 18;
    doc.setFont("helvetica", "normal").setFontSize(9);
    doc.text(`T-BAR 2028 committee draft${meta?.at ? `, last saved ${new Date(meta.at).toLocaleString()}` : ""}`, M, y); y += 20;
    for (const s of LEVEL2_SECTIONS) {
      need(30); doc.setFont("helvetica", "bold").setFontSize(12); doc.text(s.title, M, y); y += 16;
      for (const f of s.fields) {
        const q = doc.setFont("helvetica", "bold").setFontSize(9).splitTextToSize(f.label, W - 2 * M);
        const ans = doc.setFont("helvetica", "normal").setFontSize(10).splitTextToSize(answerText(f, a) || "(blank)", W - 2 * M);
        need(q.length * 11 + ans.length * 13 + 8);
        doc.setFont("helvetica", "bold").setFontSize(9); doc.text(q, M, y); y += q.length * 11;
        doc.setFont("helvetica", "normal").setFontSize(10); doc.text(ans, M, y); y += ans.length * 13 + 8;
      }
      y += 6;
    }
    doc.save("OUAA_Level2_Application_TBAR_2028.pdf");
  }

  const renderField = (f: Field) => {
    const v = a[f.key];
    if (f.kind === "check") return (
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={!!v} onChange={(e) => set(f.key, e.target.checked)} />{f.label}</label>
    );
    return (
      <div>
        <div className="text-sm font-semibold">{f.label}</div>
        {f.help && <div className="text-xs text-emerald-200">{f.help}</div>}
        {f.kind === "textarea" ? <textarea rows={4} className={inputCls} value={(v as string) ?? ""} onChange={(e) => set(f.key, e.target.value)} />
        : f.kind === "radio" ? <div className="mt-1 flex flex-wrap gap-4 text-sm">{f.options!.map((o) => (
            <label key={o} className="flex items-center gap-1"><input type="radio" name={f.key} checked={v === o} onChange={() => set(f.key, o)} />{o}</label>))}</div>
        : f.kind === "checks" ? <div className="mt-1 space-y-1 text-sm">{f.options!.map((o) => {
            const arr = Array.isArray(v) ? v : [];
            return <label key={o} className="flex items-center gap-2"><input type="checkbox" checked={arr.includes(o)} onChange={(e) => set(f.key, e.target.checked ? [...arr, o] : arr.filter((x) => x !== o))} />{o}</label>; })}</div>
        : <input type={f.kind} className={inputCls} value={(v as string) ?? ""} onChange={(e) => set(f.key, e.target.value)} />}
      </div>
    );
  };

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
        <Button variant="secondary" onClick={() => window.print()}>Print</Button>
        <Button variant="secondary" onClick={pdf}>Download PDF</Button>
        <Button variant="outline" disabled={reading} onClick={() => fileRef.current?.click()}>{reading ? "Reading document..." : "Fill from a document"}</Button>
        <input ref={fileRef} type="file" className="hidden" aria-label="Upload a document to fill the form"
          accept=".pdf,.docx,.txt,image/*,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) importDoc(f); }} />
        {meta?.at && <span className="text-xs text-emerald-200">Last saved {new Date(meta.at).toLocaleString()}{meta.by ? ` by ${meta.by}` : ""}</span>}
      </div>
      <p className="mt-2 text-xs text-emerald-200 print:hidden">Upload a PDF, Word file or photo and the AI fills only the questions that are still empty. Nothing is saved until you press Save.</p>
      {justFilled.length > 0 && (
        <p className="mt-2 rounded-md border border-amber-400 bg-amber-400/10 p-2 text-sm print:hidden">
          Filled from your document: {justFilled.map((k) => LEVEL2_FIELDS.find((f) => f.key === k)?.label ?? k).join("; ")}. These are outlined in gold below.
        </p>
      )}
      <div className="mt-4 space-y-6">
        {LEVEL2_SECTIONS.map((s) => (
          <fieldset key={s.title} className="rounded-lg border border-emerald-800 p-4" style={{ breakInside: "avoid" }}>
            <legend className="px-2 font-bold">{s.title}</legend>
            <div className="space-y-4">{s.fields.map((f) => <div key={f.key} className={justFilled.includes(f.key) ? "rounded-md p-2 ring-2 ring-amber-400 print:ring-0" : ""}>{renderField(f)}</div>)}</div>
          </fieldset>
        ))}
      </div>
    </div>
  );
}
