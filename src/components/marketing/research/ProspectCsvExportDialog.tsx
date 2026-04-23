import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Download } from "lucide-react";
import type { ProspectResult } from "./ProspectResultsTable";

const FIELDS: { key: keyof ProspectResult | "name"; label: string }[] = [
  { key: "name", label: "Full name" },
  { key: "title", label: "Title" },
  { key: "company", label: "Company" },
  { key: "company_domain", label: "Domain" },
  { key: "email", label: "Email" },
  { key: "email_status", label: "Email status" },
  { key: "email_confidence", label: "Email confidence" },
  { key: "linkedin_url", label: "LinkedIn" },
  { key: "location", label: "Location" },
  { key: "intent_score", label: "Intent score" },
  { key: "source", label: "Source" },
];

interface Props {
  open: boolean;
  onClose: () => void;
  results: ProspectResult[];
}

export function ProspectCsvExportDialog({ open, onClose, results }: Props) {
  const [selected, setSelected] = useState<Set<string>>(
    new Set(["name", "title", "company", "email", "email_status", "linkedin_url", "location"])
  );

  const toggle = (k: string) => {
    const next = new Set(selected);
    next.has(k) ? next.delete(k) : next.add(k);
    setSelected(next);
  };

  const download = () => {
    const cols = FIELDS.filter((f) => selected.has(String(f.key)));
    const headers = cols.map((c) => c.label);
    const rows = results.map((r) =>
      cols.map((c) => {
        if (c.key === "name") return r.full_name || `${r.first_name ?? ""} ${r.last_name ?? ""}`.trim();
        const v = (r as any)[c.key];
        return v == null ? "" : String(v);
      }).map((v) => `"${v.replace(/"/g, '""')}"`).join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prospects-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Choose CSV columns</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2">
          {FIELDS.map((f) => (
            <label key={String(f.key)} className="flex items-center gap-2 text-sm cursor-pointer">
              <Checkbox checked={selected.has(String(f.key))} onCheckedChange={() => toggle(String(f.key))} />
              <span>{f.label}</span>
            </label>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={download} disabled={!selected.size} className="bg-amber-500 hover:bg-amber-600 text-black">
            <Download className="w-4 h-4 mr-2" /> Export {results.length}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
