import { Card } from "@/components/ui/card";
import { ShieldCheck, AlertTriangle } from "lucide-react";

export function ProspectComplianceBanner() {
  return (
    <Card className="p-3 border-emerald-500/30 bg-emerald-500/5">
      <div className="flex items-start gap-2 text-xs">
        <ShieldCheck className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
        <div className="space-y-1 text-muted-foreground">
          <p className="font-semibold text-foreground">Outreach Compliance Reminder</p>
          <p>
            All prospects exported or synced from this tool must receive a <strong>clear opt-out</strong>,
            valid <strong>physical mailing address</strong>, and accurate sender identification (CAN-SPAM).
            For EU/UK contacts, ensure a lawful basis under <strong>GDPR</strong> before outreach.
          </p>
          <p className="flex items-center gap-1 text-amber-400">
            <AlertTriangle className="w-3 h-3" />
            Always honor unsubscribe requests within 10 business days. Use the suppression list to enforce them.
          </p>
        </div>
      </div>
    </Card>
  );
}

export function EmailVerificationPill({ status, confidence }: { status?: string | null; confidence?: number | null }) {
  if (!status && confidence == null) {
    return <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">Unverified</span>;
  }
  const c = confidence ?? 0;
  if (status === "deliverable" || c >= 90) {
    return <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">✓ Safe ({c}%)</span>;
  }
  if (status === "risky" || (c >= 50 && c < 90)) {
    return <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">⚠ Risky ({c}%)</span>;
  }
  return <span className="text-[10px] px-2 py-0.5 rounded-full bg-destructive/15 text-destructive border border-destructive/30">✗ Undeliverable</span>;
}
