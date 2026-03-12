import { useState } from "react";
import { Shield, AlertTriangle, CheckCircle, XCircle, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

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

const sampleIssues: Metro2Issue[] = [
  {
    id: "1",
    accountName: "Capital One Auto Finance",
    accountNumber: "****4821",
    severity: "critical",
    issue: "Incorrect Date of First Delinquency",
    explanation: "The reported date of first delinquency (03/2022) conflicts with your payment history showing on-time payments through 06/2022. This artificially ages the negative mark.",
    metro2Principle: "Metro2 Format §6.7 — Date of First Delinquency must reflect the first month payment was 30+ days late leading to the current derogatory status.",
    recommendedAction: "File dispute requesting correction of DOFD to 07/2022 based on payment history records.",
  },
  {
    id: "2",
    accountName: "Midland Credit Management",
    accountNumber: "****9103",
    severity: "critical",
    issue: "Duplicate Reporting — Original Creditor & Collection Agency",
    explanation: "Both the original creditor (Chase) and the collection agency (Midland) are reporting the same debt with active balances, effectively doubling the negative impact on your credit profile.",
    metro2Principle: "Metro2 Format §8.1 — When an account is sold to a collection agency, the original creditor must report a zero balance with Transfer/Sold status.",
    recommendedAction: "Dispute with the original creditor requesting zero-balance update, and verify collection agency reporting accuracy.",
  },
  {
    id: "3",
    accountName: "Synchrony Bank",
    accountNumber: "****6755",
    severity: "high",
    issue: "Charge-Off Reported as Open Account",
    explanation: "Account shows status code 'Open' while simultaneously reporting a charge-off remark. These are conflicting statuses under Metro2 guidelines.",
    metro2Principle: "Metro2 Format §6.3 — Account Status must be consistent with Portfolio Type and Current Status indicators.",
    recommendedAction: "File dispute noting conflicting status codes and request correction to proper closed/charged-off status.",
  },
  {
    id: "4",
    accountName: "American Express",
    accountNumber: "****2390",
    severity: "high",
    issue: "Late Payments Reported After Account Closure",
    explanation: "Account was closed on 01/2023 but shows late payment indicators for 03/2023 and 04/2023. Payments cannot be late on a closed account with no balance.",
    metro2Principle: "Metro2 Format §6.12 — Payment Rating cannot reflect delinquency after Account Closure Date when balance is zero.",
    recommendedAction: "Dispute the post-closure late payment entries with supporting closure documentation.",
  },
  {
    id: "5",
    accountName: "Portfolio Recovery Associates",
    accountNumber: "****7412",
    severity: "medium",
    issue: "Balance Inconsistency Across Bureaus",
    explanation: "This collection account reports $3,450 on Equifax, $2,980 on Experian, and $3,450 on TransUnion. Inconsistent balances suggest inaccurate data furnishing.",
    metro2Principle: "Metro2 Format §5.2 — Data furnishers must report consistent account information across all credit bureaus.",
    recommendedAction: "File disputes with all three bureaus highlighting balance discrepancies and requesting verification.",
  },
  {
    id: "6",
    accountName: "Wells Fargo Home Mortgage",
    accountNumber: "****1188",
    severity: "medium",
    issue: "Missing Dispute Code",
    explanation: "You previously filed a dispute on this account, but it does not carry the required 'XB' dispute code indicating consumer disputes the information.",
    metro2Principle: "Metro2 Format §6.15 — Compliance Condition Code must reflect 'XB' when consumer has filed a dispute that is under investigation.",
    recommendedAction: "Re-file dispute and request the bureau ensure the compliance condition code is properly applied during investigation.",
  },
  {
    id: "7",
    accountName: "Discover Financial",
    accountNumber: "****5534",
    severity: "low",
    issue: "Re-Aged Account Detected",
    explanation: "The date of last activity was updated from 2020 to 2024 without any new payment activity, which may extend the 7-year reporting period.",
    metro2Principle: "Metro2 Format §6.7 & FCRA §605(c) — Negative information cannot be re-aged to extend the reporting period beyond 7 years from DOFD.",
    recommendedAction: "Dispute the updated date and request restoration of original date of last activity.",
  },
];

const severityConfig: Record<Severity, { color: string; bgColor: string; icon: typeof AlertTriangle }> = {
  critical: { color: "text-red-600", bgColor: "bg-red-50 border-red-200", icon: XCircle },
  high: { color: "text-orange-600", bgColor: "bg-orange-50 border-orange-200", icon: AlertTriangle },
  medium: { color: "text-amber-600", bgColor: "bg-amber-50 border-amber-200", icon: AlertTriangle },
  low: { color: "text-blue-600", bgColor: "bg-blue-50 border-blue-200", icon: CheckCircle },
};

const Metro2RiskScanner = () => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Severity | "all">("all");

  const filtered = filter === "all" ? sampleIssues : sampleIssues.filter(i => i.severity === filter);

  const counts = {
    critical: sampleIssues.filter(i => i.severity === "critical").length,
    high: sampleIssues.filter(i => i.severity === "high").length,
    medium: sampleIssues.filter(i => i.severity === "medium").length,
    low: sampleIssues.filter(i => i.severity === "low").length,
  };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        {(["critical", "high", "medium", "low"] as Severity[]).map(sev => {
          const cfg = severityConfig[sev];
          return (
            <button
              key={sev}
              onClick={() => setFilter(f => f === sev ? "all" : sev)}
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
        <AlertDescription className="text-xs">
          {sampleIssues.length} potential Metro2 reporting inconsistencies detected. Review each item and take recommended action.
          {filter !== "all" && (
            <Button variant="link" size="sm" className="ml-2 h-auto p-0 text-xs" onClick={() => setFilter("all")}>
              Show all
            </Button>
          )}
        </AlertDescription>
      </Alert>

      {/* Issues List */}
      <div className="space-y-3">
        {filtered.map(issue => {
          const cfg = severityConfig[issue.severity];
          const expanded = expandedId === issue.id;
          const Icon = cfg.icon;
          return (
            <Card key={issue.id} className={`border transition-all ${expanded ? "shadow-md" : ""}`}>
              <button
                className="w-full text-left"
                onClick={() => setExpandedId(expanded ? null : issue.id)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${cfg.color}`} />
                      <div>
                        <CardTitle className="text-sm">{issue.issue}</CardTitle>
                        <CardDescription className="text-xs mt-1">
                          {issue.accountName} · {issue.accountNumber}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="outline" className={`text-xs capitalize ${cfg.color} border-current`}>
                        {issue.severity}
                      </Badge>
                      {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                    </div>
                  </div>
                </CardHeader>
              </button>

              {expanded && (
                <CardContent className="pt-0 space-y-4">
                  <div className="rounded-lg bg-muted/50 p-4 space-y-3 text-sm">
                    <div>
                      <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide mb-1">Explanation</p>
                      <p className="text-foreground">{issue.explanation}</p>
                    </div>
                    <div>
                      <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide mb-1">Metro2 Principle Violated</p>
                      <p className="text-foreground font-mono text-xs">{issue.metro2Principle}</p>
                    </div>
                    <div>
                      <p className="font-medium text-xs text-muted-foreground uppercase tracking-wide mb-1">Recommended Action</p>
                      <p className="text-primary font-medium">{issue.recommendedAction}</p>
                    </div>
                  </div>
                  <Button size="sm" className="w-full sm:w-auto">
                    Generate Dispute for This Issue
                  </Button>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Metro2RiskScanner;
