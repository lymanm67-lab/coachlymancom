import { useState, useEffect } from "react";
import { CheckCircle2, Circle, FileCheck, AlertTriangle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

const LS_KEY = "focusos_loan_checklist";

interface ChecklistItem {
  id: string;
  label: string;
  category: string;
  description: string;
}

const items: ChecklistItem[] = [
  { id: "bank-statements", label: "Business Bank Statements (3-12 mo)", category: "Financial", description: "Most lenders require 3-6 months minimum. SBA requires 12." },
  { id: "pnl", label: "Profit & Loss Statement (YTD + prior year)", category: "Financial", description: "Shows revenue, expenses, and net income trends." },
  { id: "balance-sheet", label: "Balance Sheet", category: "Financial", description: "Assets, liabilities, and equity snapshot." },
  { id: "tax-returns", label: "Business Tax Returns (2 years)", category: "Tax", description: "Corporate or partnership returns. SBA loans require 2+ years." },
  { id: "personal-tax", label: "Personal Tax Returns (2 years)", category: "Tax", description: "Required for personal guarantee on most loans." },
  { id: "ar-aging", label: "Accounts Receivable Aging Report", category: "Financial", description: "Shows outstanding receivables by age bracket. Critical for Medicaid-funded agencies." },
  { id: "ap-aging", label: "Accounts Payable Aging Report", category: "Financial", description: "Shows outstanding vendor obligations." },
  { id: "credit-summary", label: "Owner Personal Credit Summary", category: "Credit", description: "Personal credit report with scores from all 3 bureaus." },
  { id: "biz-credit", label: "Business Credit Reports", category: "Credit", description: "D&B, Experian Business, and Equifax Business reports." },
  { id: "biz-plan", label: "Business Plan / Use of Funds", category: "Planning", description: "Required for SBA loans. Include projections and use of proceeds." },
  { id: "entity-docs", label: "Entity Formation Documents", category: "Legal", description: "Articles of incorporation, operating agreement, EIN letter." },
  { id: "licenses", label: "Business Licenses & Certifications", category: "Legal", description: "DODD provider certification, state licenses, insurance certificates." },
  { id: "debt-schedule", label: "Existing Debt Schedule", category: "Financial", description: "List all current loans, lines, and monthly payment obligations." },
  { id: "collateral", label: "Collateral Documentation", category: "Assets", description: "Equipment lists, property appraisals, vehicle titles." },
];

const categories = [...new Set(items.map(i => i.category))];

const LoanReadinessChecklist = () => {
  const [completed, setCompleted] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem(LS_KEY) || "[]")); } catch { return new Set(); }
  });

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify([...completed]));
  }, [completed]);

  const toggle = (id: string) => {
    setCompleted(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const progress = Math.round((completed.size / items.length) * 100);
  const readinessLabel = progress >= 90 ? "Ready" : progress >= 60 ? "Almost Ready" : progress >= 30 ? "In Progress" : "Getting Started";
  const readinessColor = progress >= 90 ? "text-emerald-500" : progress >= 60 ? "text-primary" : progress >= 30 ? "text-amber-500" : "text-muted-foreground";

  return (
    <div className="space-y-6">
      {/* Score */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Loan Readiness</p>
          <div className="flex items-baseline gap-2">
            <p className={`text-3xl font-bold font-display ${readinessColor}`}>{progress}%</p>
            <Badge variant="outline" className={`${readinessColor} border-current`}>{readinessLabel}</Badge>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileCheck className="h-4 w-4" />
          {completed.size} / {items.length}
        </div>
      </div>
      <Progress value={progress} className="h-2" />

      {/* Checklist by Category */}
      {categories.map(cat => (
        <div key={cat} className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{cat}</p>
          {items.filter(i => i.category === cat).map(item => {
            const done = completed.has(item.id);
            return (
              <button key={item.id} onClick={() => toggle(item.id)}
                className={`w-full text-left rounded-lg border p-3 flex items-start gap-3 transition-all hover:border-primary/30 ${done ? "bg-primary/5 border-primary/20" : "bg-card"}`}>
                {done ? <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" /> : <Circle className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />}
                <div>
                  <p className={`text-sm font-medium ${done ? "line-through text-muted-foreground" : ""}`}>{item.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      ))}

      {progress < 100 && (
        <div className="flex items-start gap-2 text-sm text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 rounded-lg p-3">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>Missing documents may delay your loan application. Complete all items for fastest approval.</span>
        </div>
      )}
    </div>
  );
};

export default LoanReadinessChecklist;
