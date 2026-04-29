import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Upload } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  onImported?: (count: number) => void;
}

type Row = Record<string, string>;

function parseCsv(text: string): Row[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return [];
  const split = (line: string) => {
    const out: string[] = [];
    let cur = "", inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') { inQ = !inQ; continue; }
      if (c === "," && !inQ) { out.push(cur); cur = ""; continue; }
      cur += c;
    }
    out.push(cur);
    return out.map((s) => s.trim());
  };
  const headers = split(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""));
  return lines.slice(1).map((l) => {
    const cells = split(l);
    const row: Row = {};
    headers.forEach((h, i) => { row[h] = cells[i] ?? ""; });
    return row;
  });
}

function pick(row: Row, keys: string[]): string {
  for (const k of keys) {
    if (row[k]) return row[k];
  }
  return "";
}

export function ProspectCsvImportDialog({ open, onClose, onImported }: Props) {
  const { toast } = useToast();
  const [tags, setTags] = useState("");
  const [csvText, setCsvText] = useState("");
  const [preview, setPreview] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);

  const handleFile = async (file: File) => {
    const text = await file.text();
    setCsvText(text);
    setPreview(parseCsv(text).slice(0, 5));
  };

  const handleImport = async () => {
    const rows = parseCsv(csvText);
    if (!rows.length) {
      toast({ title: "No rows found", description: "Make sure the file has a header row and at least one data row.", variant: "destructive" });
      return;
    }
    const tagList = tags.split(",").map((t) => t.trim()).filter(Boolean);
    if (!tagList.length) {
      toast({ title: "Add at least one tag", description: "Tags help group imports (e.g. HR26, ConferenceX).", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Not authenticated");

      const records = rows.map((r) => {
        const first = pick(r, ["first_name", "firstname", "first"]);
        const last = pick(r, ["last_name", "lastname", "last"]);
        const full = pick(r, ["full_name", "name"]) || `${first} ${last}`.trim();
        return {
          name: full || "Unknown",
          email: pick(r, ["email", "email_address", "work_email"]).toLowerCase() || null,
          phone: pick(r, ["phone", "phone_number", "mobile"]) || null,
          company: pick(r, ["company", "company_name", "organization", "employer"]) || null,
          title: pick(r, ["title", "job_title", "position"]) || null,
          notes: pick(r, ["notes", "note"]) || null,
          tags: tagList,
          user_id: u.user.id,
        };
      }).filter((r) => r.email || r.name !== "Unknown");

      if (!records.length) {
        toast({ title: "Nothing importable", description: "Need at least an email or a name per row.", variant: "destructive" });
        return;
      }

      // Insert in batches of 100
      let inserted = 0;
      for (let i = 0; i < records.length; i += 100) {
        const chunk = records.slice(i, i + 100);
        const { error } = await supabase.from("clients").insert(chunk);
        if (error) throw error;
        inserted += chunk.length;
      }

      toast({ title: `Imported ${inserted} contacts`, description: `Tagged: ${tagList.join(", ")}` });
      onImported?.(inserted);
      onClose();
      setCsvText("");
      setPreview([]);
      setTags("");
    } catch (e) {
      toast({ title: "Import failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-amber-400" /> Import Contacts from CSV
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label className="text-xs">CSV File</Label>
            <Input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Recognized columns: first_name, last_name, full_name, email, phone, company, title, notes
            </p>
          </div>

          <div>
            <Label className="text-xs">Tags (comma-separated, required)</Label>
            <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="HR26, conference, indiana" />
          </div>

          {preview.length > 0 && (
            <div className="rounded-md border border-border p-3 bg-muted/30">
              <p className="text-xs font-medium mb-2">Preview (first 5 rows)</p>
              <div className="text-xs space-y-1 max-h-40 overflow-auto">
                {preview.map((r, i) => (
                  <div key={i} className="font-mono">
                    {pick(r, ["full_name", "name"]) || `${pick(r, ["first_name"])} ${pick(r, ["last_name"])}`.trim() || "—"}
                    {" · "}
                    {pick(r, ["email", "work_email"]) || "no email"}
                    {" · "}
                    {pick(r, ["company", "company_name"]) || "no company"}
                  </div>
                ))}
              </div>
            </div>
          )}

          <Textarea
            placeholder="Or paste CSV content here…"
            value={csvText}
            onChange={(e) => {
              setCsvText(e.target.value);
              setPreview(parseCsv(e.target.value).slice(0, 5));
            }}
            rows={4}
            className="font-mono text-xs"
          />
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button
            onClick={handleImport}
            disabled={loading || !csvText || !tags}
            className="bg-amber-500 hover:bg-amber-600 text-black"
          >
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            Import to CRM
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
