import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download, Search, AlertTriangle, FileText, Send, Clock,
  CheckCircle2, Circle, ChevronRight, ChevronDown, ExternalLink,
  Shield, CreditCard, BarChart3, Sparkles, ArrowRight, RotateCcw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface WorkflowStep {
  id: string;
  phase: number;
  title: string;
  description: string;
  details: string[];
  icon: React.ElementType;
  actionLabel?: string;
  actionTab?: string;
  externalUrl?: string;
  timeEstimate: string;
  tips: string[];
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: "pull-reports",
    phase: 1,
    title: "Pull Your Credit Reports",
    description: "Download full credit reports from all three bureaus — Equifax, Experian, and TransUnion.",
    details: [
      "Visit AnnualCreditReport.com for free weekly reports (federally authorized)",
      "Also pull from Credit Karma (TransUnion & Equifax) and Experian.com for FICO scores",
      "Download reports as PDF for best parsing results",
      "Collect reports from all 3 bureaus for a complete picture",
    ],
    icon: Download,
    externalUrl: "https://www.annualcreditreport.com",
    actionLabel: "Get Free Reports",
    timeEstimate: "15–30 min",
    tips: [
      "Pull all 3 bureau reports on the same day for accurate comparison",
      "Save PDFs with clear names like 'Equifax_March2026.pdf'",
    ],
  },
  {
    id: "upload-parse",
    phase: 1,
    title: "Upload & Parse Reports",
    description: "Upload your PDF credit reports and let AI extract tradelines, scores, and negative items automatically.",
    details: [
      "Go to the Credit Overview tab and upload each bureau's report",
      "AI automatically extracts creditor names, balances, limits, and payment status",
      "Negative items (late payments, collections, charge-offs) are flagged",
      "Review parsed tradelines for accuracy after upload completes",
    ],
    icon: CreditCard,
    actionLabel: "Upload Reports",
    actionTab: "credit",
    timeEstimate: "5–10 min",
    tips: [
      "If parsing misses data, try re-downloading the report as a clean PDF",
      "Check that each bureau shows the correct score and tradeline count",
    ],
  },
  {
    id: "metro2-scan",
    phase: 2,
    title: "Run Metro2 Compliance Scan",
    description: "Scan your parsed reports against Metro2 reporting standards to find technical violations and reporting errors.",
    details: [
      "Metro2 is the format creditors must use when reporting to bureaus",
      "Common violations: missing dates, incorrect status codes, stale balances",
      "Each violation gives you legal leverage under FCRA and FCBA",
      "Violations are categorized by severity: critical, major, minor",
    ],
    icon: Shield,
    actionLabel: "Run Scan",
    actionTab: "metro2",
    timeEstimate: "2–5 min",
    tips: [
      "Focus on 'critical' violations first — these have the strongest legal standing",
      "Document every violation — you'll reference them in dispute letters",
    ],
  },
  {
    id: "identify-negatives",
    phase: 2,
    title: "Identify Disputable Items",
    description: "Review flagged negative items and Metro2 violations to build your dispute target list.",
    details: [
      "Late payments older than 7 years should be removed automatically",
      "Collections with incorrect balances or dates are strong dispute candidates",
      "Look for accounts reporting after charge-off with growing balances (illegal)",
      "Duplicate accounts or mixed-file items (another person's data) are errors",
      "Paid collections still showing a balance are factually inaccurate",
    ],
    icon: AlertTriangle,
    actionLabel: "Review Negatives",
    actionTab: "credit",
    timeEstimate: "15–20 min",
    tips: [
      "Create a spreadsheet tracking each negative: creditor, bureau, reason, status",
      "Prioritize items with the largest impact on your score (high balances, recent lates)",
    ],
  },
  {
    id: "create-disputes",
    phase: 3,
    title: "Create Dispute Letters",
    description: "Generate FCRA-compliant dispute letters for each inaccurate or unverifiable item.",
    details: [
      "Use the Dispute Manager to create structured disputes per bureau",
      "AI generates customized letters citing specific FCRA sections",
      "Include Metro2 violation codes when applicable for stronger disputes",
      "Each letter addresses one bureau — you may dispute the same item with all 3",
      "Letters include your personal info, account details, and specific dispute reason",
    ],
    icon: FileText,
    actionLabel: "Create Disputes",
    actionTab: "disputes",
    timeEstimate: "20–40 min",
    tips: [
      "Dispute accuracy, not just 'I don't recognize this' — be specific",
      "Never admit the debt is yours if you're disputing accuracy",
      "Include copies of supporting documents (payment receipts, ID, etc.)",
    ],
  },
  {
    id: "submit-disputes",
    phase: 3,
    title: "Submit Disputes to Bureaus",
    description: "Send your dispute letters to the appropriate credit bureaus via certified mail or online portals.",
    details: [
      "Submit online through each bureau's dispute portal for fastest processing",
      "Alternatively, mail via USPS Certified Mail with return receipt requested",
      "Bureaus have 30 days (45 if you provide additional info) to investigate",
      "Keep copies of everything — timestamps, tracking numbers, confirmation emails",
    ],
    icon: Send,
    externalUrl: "https://www.equifax.com/personal/credit-report-services/credit-dispute/",
    actionLabel: "Bureau Portals",
    timeEstimate: "15–30 min",
    tips: [
      "Equifax: equifax.com/personal/credit-report-services/credit-dispute/",
      "Experian: experian.com/disputes/main.html",
      "TransUnion: transunion.com/credit-disputes/dispute-your-credit",
    ],
  },
  {
    id: "track-responses",
    phase: 4,
    title: "Track & Monitor Responses",
    description: "Monitor dispute statuses and bureau responses within the 30-day investigation window.",
    details: [
      "Update dispute status in the Dispute Manager as responses arrive",
      "Bureaus must respond within 30 days or delete the item",
      "Possible outcomes: Verified (stays), Updated (corrected), Deleted (removed)",
      "If an item is verified but you disagree, you can escalate or re-dispute with new evidence",
    ],
    icon: Clock,
    actionLabel: "Track Disputes",
    actionTab: "disputes",
    timeEstimate: "Ongoing (30+ days)",
    tips: [
      "Set calendar reminders for the 30-day and 45-day deadlines",
      "If no response by day 31, send a follow-up demanding deletion",
    ],
  },
  {
    id: "escalate",
    phase: 4,
    title: "Escalate Unresolved Items",
    description: "For items that weren't resolved, escalate to CFPB, creditor direct disputes, or seek legal consultation.",
    details: [
      "File a complaint with the CFPB (Consumer Financial Protection Bureau) at consumerfinance.gov",
      "Send a direct dispute to the original creditor (data furnisher) under FCRA §623",
      "Request the Method of Verification from the bureau for verified items",
      "Consider consulting a consumer rights attorney for FCRA violations",
    ],
    icon: BarChart3,
    externalUrl: "https://www.consumerfinance.gov/complaint/",
    actionLabel: "File CFPB Complaint",
    timeEstimate: "30–60 min per item",
    tips: [
      "CFPB complaints often get faster, more thorough responses from bureaus",
      "Direct creditor disputes bypass the bureau and go straight to the source",
    ],
  },
  {
    id: "rebuild",
    phase: 5,
    title: "Rebuild & Strengthen Credit",
    description: "After cleaning up negatives, actively rebuild your credit profile with positive tradelines.",
    details: [
      "Use the Business Credit Builder module for a step-by-step roadmap",
      "Open a secured credit card and keep utilization under 10%",
      "Become an authorized user on a trusted person's card with long history",
      "Apply for a credit-builder loan at a local credit union",
      "Monitor your credit monthly — set up Plaid auto-import for real-time tracking",
    ],
    icon: Sparkles,
    actionLabel: "Credit Builder",
    actionTab: "business-credit",
    timeEstimate: "3–12 months",
    tips: [
      "Every positive payment builds momentum — consistency is key",
      "Keep total credit utilization under 30% (under 10% is ideal)",
    ],
  },
  {
    id: "repeat-cycle",
    phase: 5,
    title: "Repeat & Monitor Quarterly",
    description: "Credit repair is iterative. Pull fresh reports every 90 days and repeat the cycle for remaining items.",
    details: [
      "Pull new reports every 90 days to check for updates and new issues",
      "Re-dispute items that were 'verified' with new evidence or angles",
      "Track your score improvements in the Financial Analytics module",
      "Save snapshots to build a historical trend of your credit journey",
    ],
    icon: RotateCcw,
    actionLabel: "View Analytics",
    actionTab: "analytics",
    timeEstimate: "Quarterly",
    tips: [
      "Most credit repair journeys take 3–6 months for significant improvement",
      "Celebrate small wins — even 10-point improvements compound over time",
    ],
  },
];

const PHASES = [
  { number: 1, label: "Gather", color: "text-cyan-500" },
  { number: 2, label: "Analyze", color: "text-amber-500" },
  { number: 3, label: "Dispute", color: "text-violet-500" },
  { number: 4, label: "Track", color: "text-emerald-500" },
  { number: 5, label: "Rebuild", color: "text-primary" },
];

const LS_KEY = "focusos_credit_repair_progress";

interface CreditRepairWorkflowProps {
  onNavigateTab?: (tab: string) => void;
}

const CreditRepairWorkflow = ({ onNavigateTab }: CreditRepairWorkflowProps) => {
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(LS_KEY) || "[]"));
    } catch { return new Set(); }
  });
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify([...completedSteps]));
  }, [completedSteps]);

  const toggleComplete = (id: string) => {
    setCompletedSteps(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const progressPercent = (completedSteps.size / WORKFLOW_STEPS.length) * 100;

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-display font-bold flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Credit Repair Pathway
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            {completedSteps.size} of {WORKFLOW_STEPS.length} steps completed
          </p>
        </div>
        <Badge variant="outline" className="text-sm px-3 py-1">
          {Math.round(progressPercent)}% Complete
        </Badge>
      </div>

      <Progress value={progressPercent} className="h-2.5" />

      {/* Phase pills */}
      <div className="flex flex-wrap gap-2">
        {PHASES.map(phase => {
          const phaseSteps = WORKFLOW_STEPS.filter(s => s.phase === phase.number);
          const phaseComplete = phaseSteps.every(s => completedSteps.has(s.id));
          const phasePartial = phaseSteps.some(s => completedSteps.has(s.id));
          return (
            <div
              key={phase.number}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium transition-colors ${
                phaseComplete
                  ? "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-700 dark:text-emerald-400"
                  : phasePartial
                  ? "bg-primary/5 border-primary/30 text-primary"
                  : "bg-muted border-border text-muted-foreground"
              }`}
            >
              {phaseComplete ? <CheckCircle2 className="h-3 w-3" /> : <Circle className="h-3 w-3" />}
              Phase {phase.number}: {phase.label}
            </div>
          );
        })}
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {WORKFLOW_STEPS.map((step, index) => {
          const isCompleted = completedSteps.has(step.id);
          const isExpanded = expandedStep === step.id;
          const phase = PHASES.find(p => p.number === step.phase)!;
          const prevStep = index > 0 ? WORKFLOW_STEPS[index - 1] : null;
          const showPhaseHeader = !prevStep || prevStep.phase !== step.phase;

          return (
            <div key={step.id}>
              {showPhaseHeader && (
                <div className={`flex items-center gap-2 mt-6 mb-2 ${phase.color}`}>
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Phase {phase.number} — {phase.label}
                  </span>
                  <div className="h-px flex-1 bg-border" />
                </div>
              )}

              <motion.div
                layout
                className={`rounded-xl border transition-all ${
                  isCompleted
                    ? "border-emerald-300/50 bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-800/30"
                    : "border-border bg-card hover:border-primary/30"
                }`}
              >
                {/* Step Header */}
                <button
                  onClick={() => setExpandedStep(isExpanded ? null : step.id)}
                  className="w-full flex items-center gap-3 p-4 text-left"
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleComplete(step.id); }}
                    className={`shrink-0 flex items-center justify-center h-8 w-8 rounded-full border-2 transition-all ${
                      isCompleted
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : "border-muted-foreground/30 hover:border-primary text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <span className="text-sm font-bold">{index + 1}</span>
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <step.icon className={`h-4 w-4 shrink-0 ${phase.color}`} />
                      <span className={`font-semibold text-sm ${isCompleted ? "line-through text-muted-foreground" : ""}`}>
                        {step.title}
                      </span>
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5">{step.timeEstimate}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{step.description}</p>
                  </div>

                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                </button>

                {/* Expanded Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 pt-0 space-y-4 border-t ml-11">
                        {/* Checklist */}
                        <ul className="space-y-1.5 mt-3">
                          {step.details.map((detail, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <ArrowRight className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary/60" />
                              {detail}
                            </li>
                          ))}
                        </ul>

                        {/* Tips */}
                        {step.tips.length > 0 && (
                          <div className="bg-primary/5 rounded-lg p-3">
                            <p className="text-xs font-semibold text-primary mb-1.5">💡 Pro Tips</p>
                            <ul className="space-y-1">
                              {step.tips.map((tip, i) => (
                                <li key={i} className="text-xs text-muted-foreground">{tip}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-2 pt-1">
                          {step.actionTab && onNavigateTab && (
                            <Button size="sm" onClick={() => onNavigateTab(step.actionTab!)}>
                              {step.actionLabel || "Go"} <ChevronRight className="h-3 w-3 ml-1" />
                            </Button>
                          )}
                          {step.externalUrl && (
                            <Button size="sm" variant="outline" asChild>
                              <a href={step.externalUrl} target="_blank" rel="noopener noreferrer">
                                {step.actionLabel || "Open"} <ExternalLink className="h-3 w-3 ml-1" />
                              </a>
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant={isCompleted ? "ghost" : "secondary"}
                            onClick={() => toggleComplete(step.id)}
                          >
                            {isCompleted ? "Mark Incomplete" : "Mark Complete"}
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Completion celebration */}
      {completedSteps.size === WORKFLOW_STEPS.length && (
        <Card className="border-emerald-300 bg-gradient-to-br from-emerald-50 to-transparent dark:from-emerald-950/30">
          <CardContent className="p-6 text-center space-y-2">
            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
            <h3 className="text-lg font-display font-bold text-emerald-700 dark:text-emerald-400">
              Credit Repair Cycle Complete! 🎉
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              You've completed all steps. Remember to repeat this process every 90 days
              for continued improvement. Check your Analytics tab for score trends.
            </p>
            <Button variant="outline" size="sm" onClick={() => onNavigateTab?.("analytics")} className="mt-2">
              View Analytics <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CreditRepairWorkflow;
