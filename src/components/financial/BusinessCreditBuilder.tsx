import { useState } from "react";
import { Landmark, CheckCircle, Circle, ArrowRight, Building2, CreditCard, Users, FileCheck, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface Step {
  id: string;
  title: string;
  description: string;
  icon: typeof Landmark;
  items: { label: string; done: boolean }[];
}

const roadmapSteps: Step[] = [
  {
    id: "entity",
    title: "Entity Formation",
    icon: Building2,
    description: "Establish a legally recognized business entity",
    items: [
      { label: "Choose business structure (LLC recommended)", done: false },
      { label: "Register with Secretary of State", done: false },
      { label: "Obtain Articles of Organization / Incorporation", done: false },
      { label: "Draft Operating Agreement", done: false },
      { label: "Register for state and local business licenses", done: false },
    ],
  },
  {
    id: "ein",
    title: "EIN & Tax Readiness",
    icon: FileCheck,
    description: "Obtain federal and state tax identifiers",
    items: [
      { label: "Apply for EIN (IRS Form SS-4)", done: false },
      { label: "Register for state tax ID", done: false },
      { label: "Set up accounting system (QuickBooks, Xero, or Wave)", done: false },
      { label: "Open a business checking account", done: false },
    ],
  },
  {
    id: "bank",
    title: "Business Banking",
    icon: Landmark,
    description: "Establish dedicated business financial accounts",
    items: [
      { label: "Open business checking account (separate from personal)", done: false },
      { label: "Open business savings account for reserves", done: false },
      { label: "Set up merchant services if needed", done: false },
      { label: "Establish payroll account or service", done: false },
    ],
  },
  {
    id: "tradelines",
    title: "Vendor Tradelines",
    icon: CreditCard,
    description: "Build credit history with vendor accounts",
    items: [
      { label: "Apply for Net-30 vendor accounts (Uline, Quill, Grainger)", done: false },
      { label: "Apply for fuel card (WEX, Shell Small Business)", done: false },
      { label: "Apply for office supply account (Staples, Office Depot)", done: false },
      { label: "Ensure vendors report to business credit bureaus", done: false },
      { label: "Maintain on-time payments for 3+ months", done: false },
    ],
  },
  {
    id: "bureaus",
    title: "Business Credit Bureau Registration",
    icon: Shield,
    description: "Register with major business credit reporting agencies",
    items: [
      { label: "Register with Dun & Bradstreet — obtain DUNS Number", done: false },
      { label: "Set up Experian Business Credit profile", done: false },
      { label: "Register with Equifax Small Business", done: false },
      { label: "Monitor business credit reports monthly", done: false },
    ],
  },
  {
    id: "scaling",
    title: "Credit Scaling",
    icon: Users,
    description: "Expand credit capacity for agency growth",
    items: [
      { label: "Apply for business credit card ($5K+ limit)", done: false },
      { label: "Establish line of credit with business bank", done: false },
      { label: "Build toward SBA loan readiness", done: false },
      { label: "Maintain personal credit score above 680", done: false },
      { label: "Keep business credit utilization below 30%", done: false },
    ],
  },
];

const BusinessCreditBuilder = () => {
  const [steps, setSteps] = useState(roadmapSteps);

  const toggleItem = (stepId: string, itemIdx: number) => {
    setSteps(prev =>
      prev.map(step =>
        step.id === stepId
          ? {
              ...step,
              items: step.items.map((item, i) =>
                i === itemIdx ? { ...item, done: !item.done } : item
              ),
            }
          : step
      )
    );
  };

  const totalItems = steps.reduce((acc, s) => acc + s.items.length, 0);
  const completedItems = steps.reduce((acc, s) => acc + s.items.filter(i => i.done).length, 0);
  const overallProgress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold">Capital Preparation Roadmap</p>
            <Badge variant="outline" className={overallProgress === 100 ? "text-emerald-600 border-emerald-300" : "text-primary"}>
              {completedItems}/{totalItems} complete
            </Badge>
          </div>
          <Progress value={overallProgress} className="h-3" />
          <p className="text-xs text-muted-foreground mt-2">{overallProgress}% of your business credit foundation is in place</p>
        </CardContent>
      </Card>

      {/* Roadmap Steps */}
      <div className="space-y-4">
        {steps.map((step, stepIdx) => {
          const stepCompleted = step.items.filter(i => i.done).length;
          const stepTotal = step.items.length;
          const stepProgress = Math.round((stepCompleted / stepTotal) * 100);
          const Icon = step.icon;

          return (
            <Card key={step.id} className={stepProgress === 100 ? "border-emerald-200 bg-emerald-50/30" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg p-2 ${stepProgress === 100 ? "bg-emerald-100" : "bg-muted"}`}>
                    <Icon className={`h-5 w-5 ${stepProgress === 100 ? "text-emerald-600" : "text-muted-foreground"}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">
                        Step {stepIdx + 1}: {step.title}
                      </CardTitle>
                      <span className="text-xs text-muted-foreground">{stepCompleted}/{stepTotal}</span>
                    </div>
                    <CardDescription className="text-xs">{step.description}</CardDescription>
                  </div>
                </div>
                <Progress value={stepProgress} className="h-1.5 mt-2" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {step.items.map((item, itemIdx) => (
                    <button
                      key={itemIdx}
                      onClick={() => toggleItem(step.id, itemIdx)}
                      className="w-full flex items-center gap-3 text-left p-2 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      {item.done ? (
                        <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                      )}
                      <span className={`text-sm ${item.done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default BusinessCreditBuilder;
