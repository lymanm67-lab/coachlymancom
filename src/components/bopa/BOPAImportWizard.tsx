import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Upload, ArrowRight, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { PLATFORM_TYPES, type BrandLane } from "./types";

type ParsedRow = {
  name: string;
  platform_type: string;
  niche: string | null;
  audience_size: number | null;
  website: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  location: string | null;
  notes: string | null;
  __valid: boolean;
  __issue?: string;
};

const PLATFORMS = new Set<string>(PLATFORM_TYPES as readonly string[]);
const num = (v: string | undefined): number | null => {
  if (!v) return null;
  const n = parseInt(v.replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(n) ? n : null;
};
const trim = (v: string | undefined) => (v && v.trim().length ? v.trim() : null);

const guessPlatform = (raw: string | undefined, fallback: string): string => {
  const v = (raw ?? "").toLowerCase().trim();
  if (!v) return fallback;
  if (PLATFORMS.has(v)) return v;
  if (v.includes("podcast")) return "podcast";
  if (v.includes("newsletter") || v.includes("substack")) return "newsletter";
  if (v.includes("youtube") || v.includes("yt")) return "youtube";
  if (v.includes("linkedin")) return "linkedin_live";
  if (v.includes("conference") || v.includes("summit")) return "conference";
  if (v.includes("association")) return "association";
  if (v.includes("facebook") || v.includes("fb group")) return "facebook_group";
  if (v.includes("skool")) return "skool_group";
  if (v.includes("ministry") || v.includes("church")) return "ministry";
  if (v.includes("community")) return "community";
  if (v.includes("referral") || v.includes("partner")) return "referral_partner";
  return fallback;
};

const parseCSV = (text: string, defaultPlatform: string): ParsedRow[] => {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return [];
  // Detect header
  const first = lines[0].toLowerCase();
  const hasHeader = /name|title|podcast|email|website/.test(first) && first.includes(",");
  const rows = hasHeader ? lines.slice(1) : lines;
  const headers = hasHeader ? lines[0].split(",").map((h) => h.trim().toLowerCase()) : [];
  const idx = (k: string) => headers.indexOf(k);

  return rows.map<ParsedRow>((line) => {
    // naive CSV split (no quoted commas) — sufficient for paste-from-sheets
    const cells = line.split(",").map((c) => c.trim());
    const get = (...keys: string[]): string | undefined => {
      for (const k of keys) {
        const i = idx(k);
        if (i >= 0 && cells[i]) return cells[i];
      }
      return undefined;
    };

    const name = hasHeader
      ? trim(get("name", "title", "podcast", "show"))
      : trim(cells[0]);
    const platform = guessPlatform(get("platform", "type", "category"), defaultPlatform);
    const audience = num(get("audience", "audience_size", "subscribers", "listeners", "size"));
    const website = trim(get("website", "url", "link"));
    const email = trim(get("email", "contact_email"));
    const phone = trim(get("phone", "contact_phone"));
    const contact = trim(get("contact", "contact_name", "host"));
    const niche = trim(get("niche", "category", "topic"));
    const location = trim(get("location", "city", "state", "country"));
    const notes = trim(get("notes", "description", "summary"));

    const valid = !!name;
    return {
      name: name ?? "",
      platform_type: platform,
      niche, audience_size: audience, website,
      contact_name: contact, contact_email: email, contact_phone: phone,
      location, notes,
      __valid: valid,
      __issue: valid ? undefined : "Missing name",
    };
  });
};

const parseLines = (text: string, defaultPlatform: string): ParsedRow[] => {
  // Each non-empty line = one opportunity. Try "Name | host | url | audience | email"
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map<ParsedRow>((line) => {
    const parts = line.split(/\s*\|\s*|\s+\u2014\s+|\s+--\s+/).map((p) => p.trim()).filter(Boolean);
    const name = parts[0] ?? "";
    const host = parts[1];
    const urlPart = parts.find((p) => /^https?:\/\//i.test(p));
    const audiencePart = parts.find((p) => /\d[\d,kKmM\.]*\s*(subs|listeners|followers|audience)?/.test(p) && p !== name);
    const emailPart = parts.find((p) => /@/.test(p) && !/^https?:/i.test(p));

    const valid = !!name;
    return {
      name,
      platform_type: defaultPlatform,
      niche: null,
      audience_size: audiencePart ? num(audiencePart) : null,
      website: urlPart ?? null,
      contact_name: host && host !== urlPart && host !== emailPart ? host : null,
      contact_email: emailPart ?? null,
      contact_phone: null,
      location: null,
      notes: parts.length > 1 ? `Imported: ${line}` : null,
      __valid: valid,
      __issue: valid ? undefined : "Missing name",
    };
  });
};

export const BOPAImportWizard = ({
  open, onClose, userId, lanes, onImported,
}: {
  open: boolean; onClose: () => void; userId: string;
  lanes: BrandLane[]; onImported: () => void;
}) => {
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2>(1);
  const [text, setText] = useState("");
  const [format, setFormat] = useState<"csv" | "lines">("csv");
  const [defaultPlatform, setDefaultPlatform] = useState<string>("podcast");
  const [defaultLane, setDefaultLane] = useState<string>("");
  const [markWarm, setMarkWarm] = useState(false);
  const [importing, setImporting] = useState(false);

  const parsed = useMemo<ParsedRow[]>(() => {
    if (!text.trim()) return [];
    return format === "csv" ? parseCSV(text, defaultPlatform) : parseLines(text, defaultPlatform);
  }, [text, format, defaultPlatform]);

  const validRows = parsed.filter((r) => r.__valid);
  const invalidCount = parsed.length - validRows.length;

  const reset = () => {
    setStep(1); setText(""); setFormat("csv"); setDefaultPlatform("podcast");
    setDefaultLane(""); setMarkWarm(false); setImporting(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const runImport = async () => {
    if (!validRows.length) return;
    setImporting(true);
    const lane_ids = defaultLane ? [defaultLane] : [];
    const payload = validRows.map((r) => ({
      user_id: userId,
      name: r.name,
      platform_type: r.platform_type,
      niche: r.niche,
      audience_size: r.audience_size,
      website: r.website,
      contact_name: r.contact_name,
      contact_email: r.contact_email,
      contact_phone: r.contact_phone,
      location: r.location,
      notes: r.notes,
      brand_lane_ids: lane_ids,
      is_warm: markWarm,
      stage: "to_research" as const,
    }));
    const { data, error } = await supabase.from("bopa_opportunities").insert(payload).select("id");
    if (error) {
      toast({ title: "Import failed", description: error.message, variant: "destructive" });
      setImporting(false);
      return;
    }
    // Log activity for each created opportunity (best-effort, fire-and-forget)
    if (data?.length) {
      void supabase.from("bopa_activity_log").insert(
        data.map((d) => ({
          opportunity_id: d.id, user_id: userId, actor_id: userId,
          activity_type: "opportunity_created",
          summary: "Created via Import Wizard",
          metadata: { source: "import_wizard", format } as Record<string, unknown>,
        }))
      );
    }
    toast({ title: `Imported ${data?.length ?? 0} opportunities` });
    onImported();
    handleClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); }}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-primary" /> Import Opportunities
          </DialogTitle>
          <DialogDescription>
            Paste a CSV from a spreadsheet, or one opportunity per line from Podchaser/notes.
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Format</Label>
                <RadioGroup value={format} onValueChange={(v) => setFormat(v as "csv" | "lines")} className="mt-1.5">
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="csv" id="fmt-csv" />
                    <Label htmlFor="fmt-csv" className="text-xs cursor-pointer">CSV (with header)</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="lines" id="fmt-lines" />
                    <Label htmlFor="fmt-lines" className="text-xs cursor-pointer">One per line (Podchaser/notes)</Label>
                  </div>
                </RadioGroup>
              </div>
              <div>
                <Label className="text-xs">Default platform</Label>
                <select
                  value={defaultPlatform}
                  onChange={(e) => setDefaultPlatform(e.target.value)}
                  className="w-full mt-1.5 bg-background/60 border border-border/40 rounded px-2 py-1.5 text-xs"
                >
                  {PLATFORM_TYPES.map((p) => (
                    <option key={p} value={p}>{p.replace(/_/g, " ")}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-xs">Default brand lane</Label>
                <select
                  value={defaultLane}
                  onChange={(e) => setDefaultLane(e.target.value)}
                  className="w-full mt-1.5 bg-background/60 border border-border/40 rounded px-2 py-1.5 text-xs"
                >
                  <option value="">None</option>
                  {lanes.map((l) => (<option key={l.id} value={l.id}>{l.name}</option>))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox id="warm" checked={markWarm} onCheckedChange={(c) => setMarkWarm(!!c)} />
              <Label htmlFor="warm" className="text-xs cursor-pointer">Mark all as warm leads</Label>
            </div>

            <div>
              <Label className="text-xs">
                {format === "csv" ? "Paste CSV (e.g. name,platform,audience,website,email)" : "Paste one entry per line — pipes (|) separate fields"}
              </Label>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={format === "csv"
                  ? "name,platform,audience,website,email\nThe Marketing Show,podcast,12000,https://example.com,host@example.com"
                  : "The Marketing Show | Jane Host | https://example.com | 12000 listeners | host@example.com"}
                rows={10}
                className="font-mono text-xs mt-1.5"
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                Detected: <strong className="text-foreground">{parsed.length}</strong> rows
                {invalidCount > 0 && <span className="text-amber-400"> ({invalidCount} skipped)</span>}
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={handleClose}>Cancel</Button>
              <Button onClick={() => setStep(2)} disabled={!validRows.length}>
                Preview <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-xs text-muted-foreground">
              Ready to import <strong className="text-foreground">{validRows.length}</strong> opportunities
              {invalidCount > 0 && <span className="text-amber-400"> ({invalidCount} skipped)</span>}.
            </div>
            <div className="border border-border/40 rounded max-h-[340px] overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="bg-card/50 sticky top-0">
                  <tr className="text-left text-muted-foreground">
                    <th className="px-2 py-1.5 w-6"></th>
                    <th className="px-2 py-1.5">Name</th>
                    <th className="px-2 py-1.5">Platform</th>
                    <th className="px-2 py-1.5">Audience</th>
                    <th className="px-2 py-1.5">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {parsed.map((r, i) => (
                    <tr key={i} className="border-t border-border/30">
                      <td className="px-2 py-1.5">
                        {r.__valid
                          ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          : <AlertCircle className="w-3.5 h-3.5 text-amber-400" />}
                      </td>
                      <td className="px-2 py-1.5 text-foreground">{r.name || <span className="text-muted-foreground italic">{r.__issue}</span>}</td>
                      <td className="px-2 py-1.5 text-muted-foreground capitalize">{r.platform_type.replace(/_/g, " ")}</td>
                      <td className="px-2 py-1.5 text-muted-foreground">{r.audience_size?.toLocaleString() ?? "—"}</td>
                      <td className="px-2 py-1.5 text-muted-foreground truncate max-w-[180px]">{r.contact_email ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-between gap-2">
              <Button variant="ghost" onClick={() => setStep(1)} disabled={importing}>Back</Button>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={handleClose} disabled={importing}>Cancel</Button>
                <Button onClick={runImport} disabled={importing || !validRows.length}>
                  {importing && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                  Import {validRows.length}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
