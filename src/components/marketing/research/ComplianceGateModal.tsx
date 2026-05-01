import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, AlertTriangle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { ProspectResult } from "./ProspectResultsTable";

interface Props {
  prospects: ProspectResult[];
  triggerLabel?: string;
  onApproved: (clean: ProspectResult[]) => void;
  disabled?: boolean;
}

interface Summary {
  total: number;
  clean_count: number;
  quarantine_count: number;
  suppressed: number;
  domain_suppressed: number;
  gdpr_flagged: number;
  ccpa_flagged: number;
}

export function ComplianceGateModal({ prospects, triggerLabel = "Compliance Check", onApproved, disabled }: Props) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [enforceGdpr, setEnforceGdpr] = useState(true);
  const [enforceCcpa, setEnforceCcpa] = useState(true);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [clean, setClean] = useState<ProspectResult[]>([]);
  const [quarantine, setQuarantine] = useState<Array<ProspectResult & { reasons: string[] }>>([]);

  const runCheck = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("prospect-compliance-check", {
        body: {
          enforce_gdpr: enforceGdpr,
          enforce_ccpa: enforceCcpa,
          prospects: prospects.map((p) => ({
            result_id: p.id, email: p.email || "", company_domain: p.company_domain, location: p.location,
          })),
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setSummary(data.summary);
      setClean(data.clean.map((c: any) => prospects.find((p) => p.id === c.result_id) ?? c));
      setQuarantine(data.quarantine);
    } catch (e) {
      toast({ title: "Compliance check failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const approve = () => {
    onApproved(clean);
    setOpen(false);
    setSummary(null);
    setClean([]);
    setQuarantine([]);
  };

  return (
    <>
      <Button variant="outline" disabled={disabled || !prospects.length} onClick={() => { setOpen(true); runCheck(); }}>
        <ShieldCheck className="w-4 h-4 mr-2" /> {triggerLabel}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Compliance pre-check</DialogTitle>
            <DialogDescription>Filters suppression list, GDPR (EU), and CCPA (California) jurisdictions before export or push.</DialogDescription>
          </DialogHeader>

          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={enforceGdpr} onCheckedChange={(v) => setEnforceGdpr(!!v)} /> Enforce GDPR
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={enforceCcpa} onCheckedChange={(v) => setEnforceCcpa(!!v)} /> Enforce CCPA
            </label>
            <Button size="sm" variant="ghost" onClick={runCheck} disabled={loading} className="ml-auto">
              {loading ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null} Re-check
            </Button>
          </div>

          {loading && (
            <div className="text-center py-8 text-muted-foreground text-sm"><Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Running checks…</div>
          )}

          {summary && !loading && (
            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-2">
                  <div className="text-2xl font-bold text-emerald-400">{summary.clean_count}</div>
                  <div className="text-[10px] text-muted-foreground uppercase">Clean</div>
                </div>
                <div className="rounded-md border border-red-500/30 bg-red-500/5 p-2">
                  <div className="text-2xl font-bold text-red-400">{summary.suppressed + summary.domain_suppressed}</div>
                  <div className="text-[10px] text-muted-foreground uppercase">Suppressed</div>
                </div>
                <div className="rounded-md border border-yellow-500/30 bg-yellow-500/5 p-2">
                  <div className="text-2xl font-bold text-yellow-400">{summary.gdpr_flagged}</div>
                  <div className="text-[10px] text-muted-foreground uppercase">GDPR</div>
                </div>
                <div className="rounded-md border border-orange-500/30 bg-orange-500/5 p-2">
                  <div className="text-2xl font-bold text-orange-400">{summary.ccpa_flagged}</div>
                  <div className="text-[10px] text-muted-foreground uppercase">CCPA</div>
                </div>
              </div>

              {quarantine.length > 0 && (
                <div className="rounded-md border border-border max-h-48 overflow-y-auto">
                  <div className="text-xs font-semibold p-2 border-b bg-muted/30 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-yellow-400" /> Quarantined ({quarantine.length})
                  </div>
                  <ul className="divide-y divide-border">
                    {quarantine.slice(0, 50).map((q, i) => (
                      <li key={i} className="p-2 text-xs flex items-center justify-between">
                        <span className="truncate">{q.email}</span>
                        <div className="flex gap-1 shrink-0">
                          {q.reasons.map((r, j) => <Badge key={j} variant="outline" className="text-[10px]">{r}</Badge>)}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={approve} disabled={!summary || summary.clean_count === 0} className="bg-emerald-500 hover:bg-emerald-600 text-black">
              Approve {summary?.clean_count ?? 0} clean prospects
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
