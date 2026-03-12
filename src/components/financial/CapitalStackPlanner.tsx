import { useState } from "react";
import { CheckCircle2, Circle, ArrowRight, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface FundingStage {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  typicalAmount: string;
  readinessLevel: "Starter" | "Growing" | "Established" | "Scaling";
}

const stages: FundingStage[] = [
  {
    id: "vendor", title: "Vendor Credit (Net 30/60)", description: "Establish payment history with suppliers who report to business credit bureaus.",
    requirements: ["EIN + DUNS number", "Business bank account", "Business phone + address", "3+ months in operation"],
    typicalAmount: "$500 – $10,000", readinessLevel: "Starter",
  },
  {
    id: "biz-cards", title: "Business Credit Cards", description: "Revolving credit for daily operations. Builds utilization history.",
    requirements: ["PAYDEX 65+", "3+ vendor tradelines", "Personal credit 650+", "6+ months in operation"],
    typicalAmount: "$1,000 – $50,000", readinessLevel: "Starter",
  },
  {
    id: "equipment", title: "Equipment Financing", description: "Secured financing for vehicles, technology, medical equipment.",
    requirements: ["12+ months in business", "Equipment quote/invoice", "Revenue documentation", "Personal guarantee likely"],
    typicalAmount: "$5,000 – $500,000", readinessLevel: "Growing",
  },
  {
    id: "wc-lines", title: "Working Capital Lines", description: "Flexible credit lines for payroll gaps and operating expenses.",
    requirements: ["PAYDEX 75+", "12+ months revenue history", "Positive cash flow", "DSCR 1.15+"],
    typicalAmount: "$10,000 – $250,000", readinessLevel: "Growing",
  },
  {
    id: "receivable", title: "Receivable Financing", description: "Factor Medicaid receivables for immediate cash access during reimbursement cycles.",
    requirements: ["Established Medicaid provider", "Consistent claim volume", "Clean claim history", "AR aging < 120 days"],
    typicalAmount: "$25,000 – $1,000,000", readinessLevel: "Established",
  },
  {
    id: "sba", title: "SBA Loans (7a / 504)", description: "Government-backed term loans for expansion, real estate, or major investments.",
    requirements: ["PAYDEX 80+", "Personal credit 680+", "2+ years in business", "DSCR 1.25+", "Business plan", "Collateral"],
    typicalAmount: "$50,000 – $5,000,000", readinessLevel: "Scaling",
  },
];

const levelColor: Record<string, string> = {
  Starter: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-400",
  Growing: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400",
  Established: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-400",
  Scaling: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400",
};

const CapitalStackPlanner = () => {
  const [completed, setCompleted] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem("focusos_capital_stack") || "[]")); } catch { return new Set(); }
  });

  const toggle = (id: string) => {
    setCompleted(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      localStorage.setItem("focusos_capital_stack", JSON.stringify([...next]));
      return next;
    });
  };

  const progress = Math.round((completed.size / stages.length) * 100);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Capital Access Readiness</p>
          <p className="text-2xl font-bold font-display">{completed.size} / {stages.length} stages</p>
        </div>
        <div className="w-32">
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-muted-foreground mt-1 text-right">{progress}%</p>
        </div>
      </div>

      <div className="relative space-y-4">
        {stages.map((stage, i) => {
          const done = completed.has(stage.id);
          return (
            <div key={stage.id} className="relative">
              {i < stages.length - 1 && (
                <div className="absolute left-5 top-12 bottom-0 w-px bg-border" />
              )}
              <div className={`rounded-xl border p-5 transition-all cursor-pointer hover:border-primary/30 ${done ? "bg-primary/5 border-primary/20" : "bg-card"}`} onClick={() => toggle(stage.id)}>
                <div className="flex items-start gap-3">
                  <button className="mt-0.5 shrink-0">
                    {done ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                  </button>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <p className={`font-medium ${done ? "line-through text-muted-foreground" : ""}`}>{stage.title}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={levelColor[stage.readinessLevel]}>{stage.readinessLevel}</Badge>
                        <Badge variant="secondary" className="text-[10px]">{stage.typicalAmount}</Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{stage.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {stage.requirements.map(req => (
                        <span key={req} className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{req}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg bg-muted/50 p-4 flex items-start gap-2">
        <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
        <p className="text-xs text-muted-foreground">
          This roadmap reflects the typical sequence for DODD agency owners building from startup to scale. Individual timelines vary based on credit profile, revenue, and industry factors.
        </p>
      </div>
    </div>
  );
};

export default CapitalStackPlanner;
