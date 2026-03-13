import { useState, useEffect, useCallback } from "react";
import { Shield, AlertTriangle, CheckCircle, XCircle, ChevronDown, ChevronUp, Loader2, RefreshCw, FileText, Zap, Save, Printer, CheckSquare, Square } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import Metro2NarratedGuide from "@/components/financial/Metro2NarratedGuide";

export interface Metro2DisputeRequest {
  accountName: string;
  accountNumber: string;
  bureau: string;
  issue: string;
  reason: string;
  metro2Principle: string;
  recommendedAction: string;
  severity: string;
}

interface Metro2RiskScannerProps {
  onCreateDispute?: (disputes: Metro2DisputeRequest[]) => void;
}

type Severity = "critical" | "high" | "medium" | "low";

interface Metro2Issue {
  id: string;
  accountName: string;
  accountNumber: string;
  severity: Severity;
  issue: string;
  explanation: string;
  metro2Principle: string;
  recommendedAction: string;
}

interface ParsedReportRow {
  tradelines: any[] | null;
  bureau: string;
}

// Analyze parsed tradelines for Metro2 violations
function analyzeTradelinesForIssues(tradelines: any[]): Metro2Issue[] {
  const issues: Metro2Issue[] = [];
  let idCounter = 1;

  for (const tl of tradelines) {
    const name = tl.creditor_name || tl.accountName || tl.account_name || tl.creditor || "Unknown Account";
    const acctNum = tl.account_number
      ? `****${String(tl.account_number).slice(-4)}`
      : tl.accountNumber
      ? String(tl.accountNumber)
      : "****";
    const status = (tl.account_status || tl.status || tl.paymentStatus || "").toLowerCase();
    const balance = Number(tl.balance || tl.current_balance || 0);
    const creditLimit = Number(tl.credit_limit || tl.high_credit || tl.creditLimit || 0);
    const paymentStatus = (tl.payment_status || tl.pay_status || tl.paymentStatus || "").toLowerCase();
    const dateClosed = tl.date_closed || tl.close_date;
    const accountType = (tl.account_type || tl.type || tl.accountType || "").toLowerCase();

    // Check: Charge-off reported as open
    if (status.includes("charge") && !status.includes("closed")) {
      issues.push({
        id: String(idCounter++),
        accountName: name,
        accountNumber: acctNum,
        severity: "high",
        issue: "Charge-Off Reported as Open Account",
        explanation: "Account shows a charge-off status while not marked as closed. These are conflicting statuses under Metro2 guidelines.",
        metro2Principle: "Metro2 Format §6.3 — Account Status must be consistent with Portfolio Type and Current Status indicators.",
        recommendedAction: "File dispute noting conflicting status codes and request correction to proper closed/charged-off status.",
      });
    }

    // Check: Late payments after closure
    if (dateClosed && paymentStatus.includes("late")) {
      issues.push({
        id: String(idCounter++),
        accountName: name,
        accountNumber: acctNum,
        severity: "high",
        issue: "Late Payments Reported After Account Closure",
        explanation: "Account was closed but continues to show late payment indicators. Payments cannot be late on a closed account with no balance.",
        metro2Principle: "Metro2 Format §6.12 — Payment Rating cannot reflect delinquency after Account Closure Date when balance is zero.",
        recommendedAction: "Dispute the post-closure late payment entries with supporting closure documentation.",
      });
    }

    // Check: Balance on closed account
    if (dateClosed && balance > 0 && !status.includes("charge")) {
      issues.push({
        id: String(idCounter++),
        accountName: name,
        accountNumber: acctNum,
        severity: "medium",
        issue: "Balance Reported on Closed Account",
        explanation: `Account is marked as closed but still shows a balance of $${balance.toLocaleString()}.`,
        metro2Principle: "Metro2 Format §6.3 — Closed accounts should report zero balance unless charged-off.",
        recommendedAction: "Dispute the balance reporting on this closed account.",
      });
    }

    // Check: High utilization on revolving accounts
    if (accountType.includes("revolv") && creditLimit > 0 && balance / creditLimit > 0.9) {
      issues.push({
        id: String(idCounter++),
        accountName: name,
        accountNumber: acctNum,
        severity: "low",
        issue: "Extreme Credit Utilization (>90%)",
        explanation: `Revolving account shows ${Math.round((balance / creditLimit) * 100)}% utilization ($${balance.toLocaleString()} of $${creditLimit.toLocaleString()} limit).`,
        metro2Principle: "While not a Metro2 violation, utilization above 30% significantly impacts credit scoring models.",
        recommendedAction: "Pay down balance below 30% of credit limit for optimal score impact.",
      });
    }

    // Check: Collection with balance matching original creditor
    if (accountType.includes("collect") && balance > 0) {
      issues.push({
        id: String(idCounter++),
        accountName: name,
        accountNumber: acctNum,
        severity: "critical",
        issue: "Collection Account — Verify No Duplicate Reporting",
        explanation: `Collection account with $${balance.toLocaleString()} balance. Verify the original creditor is reporting zero balance to avoid double-counting.`,
        metro2Principle: "Metro2 Format §8.1 — When an account is sold to collection, the original creditor must report a zero balance with Transfer/Sold status.",
        recommendedAction: "Cross-reference with original creditor reporting. If both show active balances, dispute the duplicate.",
      });
    }
  }

  return issues;
}

const severityConfig: Record<Severity, { color: string; bgColor: string; icon: typeof AlertTriangle }> = {
  critical: { color: "text-red-600", bgColor: "bg-red-50 border-red-200", icon: XCircle },
  high: { color: "text-orange-600", bgColor: "bg-orange-50 border-orange-200", icon: AlertTriangle },
  medium: { color: "text-amber-600", bgColor: "bg-amber-50 border-amber-200", icon: AlertTriangle },
  low: { color: "text-blue-600", bgColor: "bg-blue-50 border-blue-200", icon: CheckCircle },
};

const toBureauLabel = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

const Metro2RiskScanner = ({ onCreateDispute }: Metro2RiskScannerProps) => {
  const [sectionOpen, setSectionOpen] = useState(true);
  const [scanOpen, setScanOpen] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Severity | "all">("all");
  const [issues, setIssues] = useState<Metro2Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportCount, setReportCount] = useState(0);
  const [tradelineCount, setTradelineCount] = useState(0);
  const [scannedBureaus, setScannedBureaus] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [generatingLetters, setGeneratingLetters] = useState(false);

  const runScan = useCallback(async () => {
    setLoading(true);
    try {
      const { data: reports, error } = await supabase
        .from("credit_reports")
        .select("tradelines, bureau, status, created_at")
        .eq("status", "parsed")
        .order("created_at", { ascending: false })
        .limit(12);

      if (error) throw error;

      const latestByBureau = new Map<string, ParsedReportRow>();
      for (const report of ((reports as ParsedReportRow[] | null) ?? [])) {
        if (!latestByBureau.has(report.bureau)) {
          latestByBureau.set(report.bureau, report);
        }
      }

      const selectedReports = Array.from(latestByBureau.values()).slice(0, 3);

      if (selectedReports.length === 0) {
        setIssues([]);
        setReportCount(0);
        setTradelineCount(0);
        setScannedBureaus([]);
        return;
      }

      setReportCount(selectedReports.length);
      setScannedBureaus(selectedReports.map((report) => report.bureau));

      const allTradelines: any[] = [];
      for (const report of selectedReports) {
        if (report.tradelines && Array.isArray(report.tradelines)) {
          allTradelines.push(...report.tradelines);
        }
      }

      setTradelineCount(allTradelines.length);

      if (allTradelines.length === 0) {
        setIssues([]);
        return;
      }

      const detected = analyzeTradelinesForIssues(allTradelines);
      setIssues(detected);
      setExpandedId(null);
      setSelectedIds(new Set());
    } catch (err) {
      console.error("Metro2 scan error:", err);
      setIssues([]);
      setReportCount(0);
      setTradelineCount(0);
      setScannedBureaus([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runScan();
  }, [runScan]);

  const filtered = filter === "all" ? issues : issues.filter((issue) => issue.severity === filter);
  const hasFindings = issues.length > 0;

  const counts = {
    critical: issues.filter((i) => i.severity === "critical").length,
    high: issues.filter((i) => i.severity === "high").length,
    medium: issues.filter((i) => i.severity === "medium").length,
    low: issues.filter((i) => i.severity === "low").length,
  };

  const criticalHighCount = counts.critical + counts.high;

  const issueToDisputeRequest = (issue: Metro2Issue): Metro2DisputeRequest => ({
    accountName: issue.accountName,
    accountNumber: issue.accountNumber,
    bureau: scannedBureaus.length > 0 ? scannedBureaus[0] : "Experian",
    issue: issue.issue,
    reason: issue.recommendedAction,
    metro2Principle: issue.metro2Principle,
    recommendedAction: issue.recommendedAction,
    severity: issue.severity,
  });

  const handleCreateSingleDispute = (issue: Metro2Issue) => {
    if (onCreateDispute) {
      onCreateDispute([issueToDisputeRequest(issue)]);
      toast({ title: "Dispute created", description: `Draft dispute created for ${issue.accountName}. Switched to Disputes tab.` });
    }
  };

  const handleBulkDispute = () => {
    if (!onCreateDispute) return;
    const criticalHigh = issues.filter((i) => i.severity === "critical" || i.severity === "high");
    if (criticalHigh.length === 0) return;
    onCreateDispute(criticalHigh.map(issueToDisputeRequest));
    toast({ title: "Bulk disputes created", description: `${criticalHigh.length} draft dispute${criticalHigh.length !== 1 ? "s" : ""} created. Switched to Disputes tab.` });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((i) => i.id)));
    }
  };

  const handleSaveAndPrintSelected = async () => {
    const selected = issues.filter((i) => selectedIds.has(i.id));
    if (selected.length === 0) {
      toast({ title: "No issues selected", description: "Select one or more issues to generate letters.", variant: "destructive" });
      return;
    }

    setGeneratingLetters(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      // Load sender info from localStorage
      let consumerName = "";
      let consumerAddress = "";
      try {
        const saved = localStorage.getItem("dispute_sender_info");
        if (saved) {
          const parsed = JSON.parse(saved);
          consumerName = parsed.name || "";
          consumerAddress = parsed.address || "";
        }
      } catch {}

      const letters: string[] = [];

      for (const issue of selected) {
        const bureau = scannedBureaus.length > 0 ? scannedBureaus[0] : "Experian";

        // Find matching dispute type key
        const matchedKey = Object.keys(disputeTypeMap).find((key) =>
          issue.issue.toLowerCase().includes(disputeTypeMap[key].toLowerCase())
        ) || "other";

        const resp = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-dispute-letter`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${session.access_token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              account_name: `${issue.accountName} ${issue.accountNumber}`,
              bureau,
              dispute_reason: issue.issue,
              dispute_type: matchedKey,
              notes: `${issue.explanation}\n\nMetro2 Principle: ${issue.metro2Principle}`,
              consumer_name: consumerName || undefined,
              consumer_address: consumerAddress || undefined,
            }),
          }
        );

        const result = await resp.json();
        if (!resp.ok) throw new Error(result.error || "Letter generation failed");
        letters.push(result.letter);
      }

      // Also save each as a dispute in the DB
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        for (let i = 0; i < selected.length; i++) {
          const issue = selected[i];
          const bureau = scannedBureaus.length > 0 ? scannedBureaus[0] : "Experian";
          await supabase.from("credit_disputes").insert({
            user_id: user.id,
            account_name: `${issue.accountName} ${issue.accountNumber}`,
            bureau,
            dispute_reason: issue.issue,
            dispute_type: "other",
            notes: issue.explanation,
            letter_content: letters[i],
            status: "letter_ready",
          });
        }
      }

      // Open all letters in a single print-ready window
      const letterHtmlBlocks = letters.map((letter, idx) =>
        `<div class="letter${idx > 0 ? ' page-break' : ''}"><pre>${letter}</pre></div>`
      ).join("\n");

      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Dispute Letters (${letters.length})</title>
<style>
body{font-family:"Times New Roman",serif;color:#1a1a2e;padding:0;margin:0;font-size:14px;line-height:1.8}
.letter{max-width:700px;margin:40px auto;padding:0 40px}
.page-break{page-break-before:always}
pre{white-space:pre-wrap;font-family:inherit;margin:0}
@media print{.letter{margin:0;padding:40px}}
</style></head><body>${letterHtmlBlocks}</body></html>`;

      const win = window.open("", "_blank");
      if (win) {
        win.document.write(html);
        win.document.close();
        setTimeout(() => win.print(), 500);
      }

      toast({ title: `${letters.length} letter${letters.length !== 1 ? "s" : ""} generated & saved`, description: "Letters saved to your Disputes tab and opened for printing." });
      setSelectedIds(new Set());
    } catch (err: any) {
      toast({ title: "Letter generation failed", description: err.message, variant: "destructive" });
    } finally {
      setGeneratingLetters(false);
    }
  };

  // Map issue keywords to dispute type keys for the edge function
  const disputeTypeMap: Record<string, string> = {
    dofd: "delinquency",
    duplicate: "duplicate",
    status: "status",
    balance: "balance",
    "late-closed": "late",
    reaged: "re-aged",
    other: "other",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">Scanning credit reports…</span>
      </div>
    );
  }

  if (reportCount === 0) {
    return (
      <div className="text-center py-16 space-y-3">
        <Shield className="h-10 w-10 mx-auto text-muted-foreground/40" />
        <p className="text-sm font-medium">No parsed credit reports available yet</p>
        <p className="text-xs text-muted-foreground">
          Upload a credit report in the Credit Overview tab first. Once parsing is complete, return here to run a Metro2 compliance scan.
        </p>
      </div>
    );
  }

  return (
    <Collapsible open={sectionOpen} onOpenChange={setSectionOpen}>
      <CollapsibleTrigger asChild>
        <button className="w-full flex items-center justify-between rounded-lg border bg-card p-4 hover:bg-accent/50 transition-colors mb-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="font-semibold text-sm">Metro2 Risk Scanner</span>
            {hasFindings && (
              <Badge variant="secondary" className="text-xs">{issues.length} finding{issues.length !== 1 ? "s" : ""}</Badge>
            )}
          </div>
          {sectionOpen ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
    <div className="space-y-6">
      <Metro2NarratedGuide
        issues={issues}
        reportCount={reportCount}
        tradelineCount={tradelineCount}
        scannedBureaus={scannedBureaus}
      />

      <Collapsible open={scanOpen} onOpenChange={setScanOpen}>
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center justify-between rounded-lg border bg-card p-4 hover:bg-accent/50 transition-colors">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="font-semibold text-sm">Scan Results</span>
              {hasFindings && (
                <Badge variant="secondary" className="text-xs">{issues.length} issue{issues.length !== 1 ? "s" : ""}</Badge>
              )}
            </div>
            {scanOpen ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent className="space-y-4 mt-4">
          {/* Summary Stats */}
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
            {(["critical", "high", "medium", "low"] as Severity[]).map((sev) => {
              const cfg = severityConfig[sev];
              return (
                <button
                  key={sev}
                  onClick={() => setFilter((current) => (current === sev ? "all" : sev))}
                  className={`rounded-lg border p-3 text-center transition-all ${filter === sev ? "ring-2 ring-primary" : ""} ${cfg.bgColor}`}
                >
                  <p className={`text-2xl font-bold ${cfg.color}`}>{counts[sev]}</p>
                  <p className="text-xs text-muted-foreground capitalize">{sev}</p>
                </button>
              );
            })}
          </div>

          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription className="text-xs flex items-center justify-between gap-3">
              <span>
                {hasFindings
                  ? `${issues.length} potential Metro2 reporting inconsistencies detected across ${reportCount} parsed report${reportCount !== 1 ? "s" : ""} (${tradelineCount} tradelines).`
                  : `No obvious Metro2 reporting inconsistencies detected across ${reportCount} parsed report${reportCount !== 1 ? "s" : ""} (${tradelineCount} tradelines).`}
                {scannedBureaus.length > 0 && (
                  <span className="text-muted-foreground"> {`Scanned: ${scannedBureaus.map(toBureauLabel).join(", ")}.`}</span>
                )}
                {filter !== "all" && (
                  <Button variant="link" size="sm" className="ml-2 h-auto p-0 text-xs" onClick={() => setFilter("all")}>
                    Show all
                  </Button>
                )}
              </span>
              <Button variant="ghost" size="sm" className="h-7 shrink-0" onClick={runScan}>
                <RefreshCw className="h-3 w-3 mr-1" /> Re-scan
              </Button>
            </AlertDescription>
          </Alert>

          {/* Bulk Actions */}
          {onCreateDispute && criticalHighCount > 0 && (
            <div className="flex flex-col sm:flex-row gap-2">
              <Button onClick={handleBulkDispute} className="flex-1" variant="default">
                <Zap className="h-4 w-4 mr-2" />
                Dispute All Critical & High Issues ({criticalHighCount})
              </Button>
            </div>
          )}

          {/* Batch Select Toolbar */}
          {filtered.length > 0 && (
            <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-4 py-2">
              <div className="flex items-center gap-3">
                <Checkbox
                  checked={selectedIds.size === filtered.length && filtered.length > 0}
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all issues"
                />
                <span className="text-xs text-muted-foreground">
                  {selectedIds.size > 0
                    ? `${selectedIds.size} of ${filtered.length} selected`
                    : "Select issues"}
                </span>
              </div>
              {selectedIds.size > 0 && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 text-xs gap-1.5"
                  onClick={handleSaveAndPrintSelected}
                  disabled={generatingLetters}
                >
                  {generatingLetters ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Printer className="h-3.5 w-3.5" />
                  )}
                  <Save className="h-3.5 w-3.5" />
                  {generatingLetters ? "Generating…" : `Save & Print PDF (${selectedIds.size})`}
                </Button>
              )}
            </div>
          )}

          {/* Issues List */}
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <Card className="border-border/60">
                <CardContent className="py-6 text-center">
                  <CheckCircle className="h-5 w-5 text-primary mx-auto mb-2" />
                  <p className="text-sm font-medium">
                    {hasFindings
                      ? `No ${filter} findings right now.`
                      : "No Metro2 violations detected in the latest parsed reports."}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Re-scan after uploading a newer report to keep your compliance view current.
                  </p>
                </CardContent>
              </Card>
            ) : (
              filtered.map((issue) => {
                const cfg = severityConfig[issue.severity];
                const expanded = expandedId === issue.id;
                const Icon = cfg.icon;
                const isSelected = selectedIds.has(issue.id);

                return (
                  <Card key={issue.id} className={`border transition-all ${expanded ? "shadow-md" : ""} ${isSelected ? "ring-2 ring-primary/50" : ""}`}>
                    <div className="flex items-start">
                      <div className="pt-4 pl-4 pr-1" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleSelect(issue.id)}
                          aria-label={`Select ${issue.accountName}`}
                        />
                      </div>
                      <button className="w-full text-left flex-1" onClick={() => setExpandedId(expanded ? null : issue.id)}>
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-3">
                              <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${cfg.color}`} />
                              <div>
                                <CardTitle className="text-sm">{issue.issue}</CardTitle>
                                <CardDescription className="text-xs mt-1">
                                  {issue.accountName} {issue.accountNumber && `· ${issue.accountNumber}`}
                                </CardDescription>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Badge variant="outline" className={`text-xs capitalize ${cfg.color} border-current`}>
                                {issue.severity}
                              </Badge>
                              {expanded ? (
                                <ChevronUp className="h-4 w-4 text-muted-foreground" />
                              ) : (
                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                          </div>
                        </CardHeader>
                      </button>
                    </div>

                    {expanded && (
                      <CardContent className="pt-0 space-y-4">
                        <div className="rounded-lg bg-muted/50 p-4 space-y-3 text-sm">
                          <div>
                            <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide mb-1">Explanation</p>
                            <p className="text-foreground">{issue.explanation}</p>
                          </div>
                          <div>
                            <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide mb-1">Metro2 Principle</p>
                            <p className="text-foreground font-mono text-xs">{issue.metro2Principle}</p>
                          </div>
                          <div>
                            <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide mb-1">Recommended Action</p>
                            <p className="text-primary font-medium">{issue.recommendedAction}</p>
                          </div>
                        </div>
                        {onCreateDispute && (
                          <Button
                            size="sm"
                            className="w-full"
                            onClick={(e) => { e.stopPropagation(); handleCreateSingleDispute(issue); }}
                          >
                            <FileText className="h-3.5 w-3.5 mr-1.5" />
                            Create Dispute for {issue.accountName}
                          </Button>
                        )}
                      </CardContent>
                    )}
                  </Card>
                );
              })
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default Metro2RiskScanner;
