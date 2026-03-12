import { useState, useEffect, useCallback } from "react";
import { Landmark, CheckCircle, Circle, Building2, CreditCard, Users, FileCheck, Shield, Loader2, Save, ExternalLink } from "lucide-react";
import PaydexScoreTracker from "./PaydexScoreTracker";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const PREF_KEY = "credit_builder_checklist";

interface StepLink {
  label: string;
  url: string;
}

interface StepDef {
  id: string;
  title: string;
  description: string;
  icon: typeof Landmark;
  items: string[];
  links?: StepLink[];
}

const roadmapSteps: StepDef[] = [
  {
    id: "entity", title: "Entity Formation", icon: Building2,
    description: "Establish a legally recognized business entity",
    items: [
      "Choose business structure (LLC recommended)",
      "Register with Secretary of State",
      "Obtain Articles of Organization / Incorporation",
      "Draft Operating Agreement",
      "Register for state and local business licenses",
    ],
  },
  {
    id: "ein", title: "EIN & Tax Readiness", icon: FileCheck,
    description: "Obtain federal and state tax identifiers",
    items: [
      "Apply for EIN (IRS Form SS-4)",
      "Register for state tax ID",
      "Set up accounting system (QuickBooks, Xero, or Wave)",
      "Open a business checking account",
    ],
    links: [
      { label: "Apply for EIN at IRS.gov", url: "https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online" },
    ],
  },
  {
    id: "bank", title: "Business Banking", icon: Landmark,
    description: "Establish dedicated business financial accounts",
    items: [
      "Open business checking account (separate from personal)",
      "Open business savings account for reserves",
      "Set up merchant services if needed",
      "Establish payroll account or service",
    ],
  },
  {
    id: "tradelines", title: "Vendor Tradelines", icon: CreditCard,
    description: "Build credit history with vendor accounts",
    items: [
      "Apply for Net-30 vendor accounts (Uline, Quill, Grainger)",
      "Apply for fuel card (WEX, Shell Small Business)",
      "Apply for office supply account (Staples, Office Depot)",
      "Ensure vendors report to business credit bureaus",
      "Maintain on-time payments for 3+ months",
    ],
    links: [
      { label: "Tradeline Supply Co.", url: "https://tradelinesupply.com" },
      { label: "BoostCredit101", url: "https://boostcredit101.com" },
      { label: "Tradelines.club", url: "https://tradelines.club" },
      { label: "Improve My Credit Fitness", url: "https://improvemycreditfitness.com" },
      { label: "Tradeline Genie", url: "https://tradelinegenie.com" },
    ],
  },
  {
    id: "bureaus", title: "Business Credit Bureau Registration", icon: Shield,
    description: "Register with major business credit reporting agencies",
    items: [
      "Register with Dun & Bradstreet — obtain DUNS Number",
      "Set up Experian Business Credit profile",
      "Register with Equifax Small Business",
      "Monitor business credit reports monthly",
    ],
    links: [
      { label: "Get DUNS Number", url: "https://www.dnb.com/duns-number/get-a-duns.html" },
      { label: "Experian Business Credit", url: "https://www.experian.com/small-business/business-credit" },
      { label: "Equifax Small Business", url: "https://www.equifax.com/business/small-business" },
    ],
  },
  {
    id: "scaling", title: "Credit Scaling", icon: Users,
    description: "Expand credit capacity for agency growth",
    items: [
      "Apply for business credit card ($5K+ limit)",
      "Establish line of credit with business bank",
      "Build toward SBA loan readiness",
      "Maintain personal credit score above 680",
      "Keep business credit utilization below 30%",
    ],
  },
];

const BusinessCreditBuilder = () => {
  // completedItems: Set of "stepId:itemIdx"
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProgress = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data } = await supabase
        .from("user_preferences")
        .select("notification_settings")
        .eq("user_id", user.id)
        .maybeSingle();

      if (data?.notification_settings && typeof data.notification_settings === "object") {
        const prefs = data.notification_settings as Record<string, any>;
        if (prefs[PREF_KEY] && Array.isArray(prefs[PREF_KEY])) {
          setCompletedItems(new Set(prefs[PREF_KEY] as string[]));
        }
      }
    } catch (err) {
      console.error("Failed to load checklist progress:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProgress(); }, [loadProgress]);

  const saveProgress = async (newSet: Set<string>) => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get existing preferences
      const { data: existing } = await supabase
        .from("user_preferences")
        .select("notification_settings")
        .eq("user_id", user.id)
        .maybeSingle();

      const currentSettings = (existing?.notification_settings && typeof existing.notification_settings === "object")
        ? existing.notification_settings as Record<string, any>
        : {};

      const updatedSettings = { ...currentSettings, [PREF_KEY]: Array.from(newSet) };

      if (existing) {
        await supabase
          .from("user_preferences")
          .update({ notification_settings: updatedSettings })
          .eq("user_id", user.id);
      } else {
        await supabase
          .from("user_preferences")
          .insert({ user_id: user.id, notification_settings: updatedSettings });
      }
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  const toggleItem = (stepId: string, itemIdx: number) => {
    const key = `${stepId}:${itemIdx}`;
    setCompletedItems(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      saveProgress(next);
      return next;
    });
  };

  const totalItems = roadmapSteps.reduce((acc, s) => acc + s.items.length, 0);
  const completedCount = completedItems.size;
  const overallProgress = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Paydex Score Tracker */}
      <PaydexScoreTracker />

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold">Capital Preparation Roadmap</p>
            <div className="flex items-center gap-2">
              {saving && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
              <Badge variant="outline" className={overallProgress === 100 ? "text-emerald-600 border-emerald-300" : "text-primary"}>
                {completedCount}/{totalItems} complete
              </Badge>
            </div>
          </div>
          <Progress value={overallProgress} className="h-3" />
          <p className="text-xs text-muted-foreground mt-2">{overallProgress}% of your business credit foundation is in place</p>
        </CardContent>
      </Card>

      {/* Roadmap Steps */}
      <div className="space-y-4">
        {roadmapSteps.map((step, stepIdx) => {
          const stepCompleted = step.items.filter((_, i) => completedItems.has(`${step.id}:${i}`)).length;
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
                  {step.items.map((label, itemIdx) => {
                    const done = completedItems.has(`${step.id}:${itemIdx}`);
                    const isLast = itemIdx === step.items.length - 1;
                    return (
                      <div key={itemIdx} className="relative flex items-start gap-3">
                        {/* Vertical connector line */}
                        {!isLast && (
                          <div className="absolute left-[19px] top-[36px] w-px h-[calc(100%-8px)] bg-border" />
                        )}
                        <button
                          onClick={() => toggleItem(step.id, itemIdx)}
                          className="w-full flex items-center gap-3 text-left p-2 rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          {/* Step number badge */}
                          <span className={`shrink-0 flex items-center justify-center h-6 w-6 rounded-full text-[11px] font-bold border-2 transition-colors ${
                            done
                              ? "bg-emerald-500 border-emerald-500 text-white"
                              : "border-muted-foreground/30 text-muted-foreground bg-background"
                          }`}>
                            {done ? "✓" : itemIdx + 1}
                          </span>
                          {/* Arrow between number and text */}
                          <span className={`shrink-0 text-xs ${done ? "text-emerald-400" : "text-muted-foreground/40"}`}>→</span>
                          <span className={`text-sm ${done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                            {label}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                  {step.links && step.links.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <p className="text-xs font-medium text-muted-foreground mb-2">Helpful Links</p>
                      <div className="flex flex-wrap gap-2">
                        {step.links.map((link, i) => (
                          <a
                            key={i}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 underline underline-offset-2 transition-colors"
                          >
                            {link.label}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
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
