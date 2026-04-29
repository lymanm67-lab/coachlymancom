import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { FileSpreadsheet, Upload, Loader2, CheckCircle2, XCircle } from "lucide-react";

type Step = "upload" | "map" | "preview" | "enriching" | "review";
type Mapping = { name: string; first_name: string; last_name: string; company: string; domain: string; title: string; linkedin: string };
type Enriched = { name?: string; first_name?: string; last_name?: string; company?: string; domain?: string; title?: string; linkedin?: string; email: string | null; phone: string | null; found: boolean; error?: string };

const FIELDS: (keyof Mapping)[] = ["name", "first_name", "last_name", "company", "domain", "title", "linkedin"];
const NONE = "__none__";

const guess = (headers: string[], patterns: RegExp[]) =>
  headers.find((h) => patterns.some((p) => p.test(h.toLowerCase()))) || NONE;

interface Props { onSaved?: () => void }

export const BulkContactImporter = ({ onSaved }: Props) => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("upload");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, any>[]>([]);
  const [mapping, setMapping] = useState<Mapping>({ name: NONE, first_name: NONE, last_name: NONE, company: NONE, domain: NONE, title: NONE, linkedin: NONE });
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<Enriched[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setStep("upload"); setHeaders([]); setRawRows([]); setResults([]); setSelected(new Set()); setProgress(0);
    setMapping({ name: NONE, first_name: NONE, last_name: NONE, company: NONE, domain: NONE, title: NONE, linkedin: NONE });
  };

  const handleFile = async (file: File) => {
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: "" });
      if (json.length === 0) { toast.error("Sheet is empty"); return; }
      if (json.length > 500) { toast.error(`Max 500 rows; file has ${json.length}`); return; }
      const hdrs = Object.keys(json[0]);
      setHeaders(hdrs);
      setRawRows(json);
      setMapping({
        name: guess(hdrs, [/^name$/, /full.?name/, /contact/]),
        first_name: guess(hdrs, [/first/]),
        last_name: guess(hdrs, [/last|surname/]),
        company: guess(hdrs, [/company|org|employer|business/]),
        domain: guess(hdrs, [/domain|website|url|site/]),
        title: guess(hdrs, [/title|role|position|job/]),
        linkedin: guess(hdrs, [/linkedin/]),
      });
      setStep("map");
    } catch (e: any) {
      toast.error(e.message || "Failed to parse file");
    }
  };

  const buildMappedRows = () => rawRows.map((r) => {
    const out: Record<string, string> = {};
    for (const f of FIELDS) {
      const col = mapping[f];
      if (col && col !== NONE && r[col]) out[f] = String(r[col]).trim();
    }
    return out;
  }).filter((r) => r.name || r.first_name || r.last_name);

  const startEnrich = async () => {
    const mapped = buildMappedRows();
    if (mapped.length === 0) { toast.error("Map at least Name (or First/Last) column"); return; }
    if (!confirm(`Look up ${mapped.length} contacts via Apollo? This uses Apollo credits (~1 per row).`)) return;

    setStep("enriching"); setProgress(5);
    try {
      // Chunk into 50s for progress feedback
      const chunkSize = 50;
      const all: Enriched[] = [];
      for (let i = 0; i < mapped.length; i += chunkSize) {
        const chunk = mapped.slice(i, i + chunkSize);
        const { data, error } = await supabase.functions.invoke("enrich-contacts-bulk", { body: { rows: chunk } });
        if (error) throw error;
        if (data?.error) throw new Error(data.error);
        all.push(...(data.results || []));
        setProgress(Math.min(95, ((i + chunk.length) / mapped.length) * 95));
      }
      setResults(all);
      setSelected(new Set(all.map((_, i) => i).filter((i) => all[i].found)));
      setProgress(100);
      setStep("review");
      toast.success(`Found emails for ${all.filter((r) => r.found).length} of ${all.length}`);
    } catch (e: any) {
      toast.error(e.message || "Enrichment failed");
      setStep("preview");
    }
  };

  const saveSelected = async () => {
    const picks = Array.from(selected).map((i) => results[i]).filter((r) => r.email);
    if (picks.length === 0) { toast.error("Select at least one row with an email"); return; }
    setSaving(true);
    try {
      const payload = picks.map((r) => ({
        name: r.name || `${r.first_name || ""} ${r.last_name || ""}`.trim() || "Unknown",
        email: r.email!,
        company: r.company || null,
        phone: r.phone || null,
        notes: [r.title, r.linkedin].filter(Boolean).join(" • ") || null,
      }));
      const { error } = await supabase.from("clients").insert(payload);
      if (error) throw error;
      toast.success(`Imported ${picks.length} contacts`);
      setOpen(false); reset(); onSaved?.();
    } catch (e: any) {
      toast.error(e.message || "Save failed");
    } finally { setSaving(false); }
  };

  const toggle = (i: number) => {
    const s = new Set(selected);
    s.has(i) ? s.delete(i) : s.add(i);
    setSelected(s);
  };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <FileSpreadsheet className="h-4 w-4 mr-2" />
        Import from Excel
      </Button>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Bulk Import Contacts (find emails via Apollo)</DialogTitle>
          </DialogHeader>

          {step === "upload" && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Upload an Excel (.xlsx) or CSV file with up to 500 contacts. Columns can be in any order. We will help you map them, then look up missing emails via Apollo.
              </p>
              <Button onClick={() => fileRef.current?.click()} className="w-full h-24 flex-col">
                <Upload className="h-6 w-6 mb-2" />
                Choose File (.xlsx, .csv)
              </Button>
              <input
                ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>
          )}

          {step === "map" && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Detected {rawRows.length} rows. Match your columns below (only Name OR First+Last is required).
              </p>
              <div className="grid grid-cols-2 gap-3">
                {FIELDS.map((f) => (
                  <div key={f}>
                    <Label className="capitalize">{f.replace("_", " ")}</Label>
                    <Select value={mapping[f]} onValueChange={(v) => setMapping({ ...mapping, [f]: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NONE}>— none —</SelectItem>
                        {headers.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setStep("upload")}>Back</Button>
                <Button onClick={() => setStep("preview")}>Preview</Button>
              </DialogFooter>
            </div>
          )}

          {step === "preview" && (
            <div className="space-y-4">
              <p className="text-sm">{buildMappedRows().length} rows ready. First 5:</p>
              <div className="border rounded-md overflow-auto max-h-64 text-xs">
                <table className="w-full">
                  <thead className="bg-muted"><tr>{FIELDS.map((f) => <th key={f} className="px-2 py-1 text-left">{f}</th>)}</tr></thead>
                  <tbody>
                    {buildMappedRows().slice(0, 5).map((r, i) => (
                      <tr key={i} className="border-t">{FIELDS.map((f) => <td key={f} className="px-2 py-1">{r[f] || "—"}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setStep("map")}>Back</Button>
                <Button onClick={startEnrich}>Find Emails ({buildMappedRows().length} lookups)</Button>
              </DialogFooter>
            </div>
          )}

          {step === "enriching" && (
            <div className="space-y-4 py-8">
              <div className="flex items-center justify-center text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                Looking up emails via Apollo... (about 1.5 sec per contact)
              </div>
              <Progress value={progress} />
              <p className="text-xs text-center text-muted-foreground">{Math.round(progress)}%</p>
            </div>
          )}

          {step === "review" && (
            <div className="space-y-3">
              <p className="text-sm">
                Found <strong>{results.filter((r) => r.found).length}</strong> of {results.length}. Uncheck any you don't want to import.
              </p>
              <div className="border rounded-md overflow-auto max-h-96 text-xs">
                <table className="w-full">
                  <thead className="bg-muted sticky top-0">
                    <tr>
                      <th className="px-2 py-1 w-8"></th>
                      <th className="px-2 py-1 text-left">Name</th>
                      <th className="px-2 py-1 text-left">Company</th>
                      <th className="px-2 py-1 text-left">Email</th>
                      <th className="px-2 py-1 text-left">Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r, i) => (
                      <tr key={i} className={`border-t ${r.found ? "" : "opacity-50"}`}>
                        <td className="px-2 py-1">
                          <Checkbox checked={selected.has(i)} onCheckedChange={() => toggle(i)} disabled={!r.email} />
                        </td>
                        <td className="px-2 py-1">{r.name || `${r.first_name || ""} ${r.last_name || ""}`}</td>
                        <td className="px-2 py-1">{r.company || "—"}</td>
                        <td className="px-2 py-1">
                          {r.email ? (
                            <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-green-600" />{r.email}</span>
                          ) : (
                            <span className="flex items-center gap-1 text-muted-foreground"><XCircle className="h-3 w-3" />not found</span>
                          )}
                        </td>
                        <td className="px-2 py-1">{r.phone || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={reset}>Start Over</Button>
                <Button onClick={saveSelected} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Save {selected.size} to CRM
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
