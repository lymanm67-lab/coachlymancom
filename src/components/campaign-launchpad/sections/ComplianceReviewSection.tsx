import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { SectionProps } from "./SectionProps";
import { Shield, AlertTriangle, CheckCircle, Loader2, Sparkles, XCircle, Info } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ComplianceFlag {
  category: string;
  severity: "high" | "medium" | "low";
  issue: string;
  recommendation: string;
  platform: string;
}

const SEVERITY_STYLES = {
  high: "border-destructive/30 bg-destructive/5 text-destructive",
  medium: "border-amber-500/30 bg-amber-500/5 text-amber-700",
  low: "border-blue-500/30 bg-blue-500/5 text-blue-700",
};

const SEVERITY_ICONS = {
  high: XCircle,
  medium: AlertTriangle,
  low: Info,
};

export function ComplianceReviewSection({ draft }: SectionProps) {
  const [flags, setFlags] = useState<ComplianceFlag[]>([]);
  const [reviewing, setReviewing] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [overallRisk, setOverallRisk] = useState<"low" | "medium" | "high">("low");
  const [customCopy, setCustomCopy] = useState("");

  const gatherAdCopy = () => {
    const parts: string[] = [];
    if (draft.messaging.offerTitle) parts.push(`Offer: ${draft.messaging.offerTitle}`);
    if (draft.messaging.corePromise) parts.push(`Promise: ${draft.messaging.corePromise}`);
    if (draft.messaging.cta) parts.push(`CTA: ${draft.messaging.cta}`);
    if (draft.messaging.mainOutcome) parts.push(`Outcome: ${draft.messaging.mainOutcome}`);
    if (draft.simulator.meta.primaryText) parts.push(`Ad Text: ${draft.simulator.meta.primaryText}`);
    if (draft.simulator.meta.headline) parts.push(`Headline: ${draft.simulator.meta.headline}`);
    if (draft.simulator.google.headlines) parts.push(`Headlines: ${draft.simulator.google.headlines}`);
    if (draft.simulator.linkedin.introText) parts.push(`LinkedIn Text: ${draft.simulator.linkedin.introText}`);
    if (customCopy) parts.push(`Additional: ${customCopy}`);
    return parts.join("\n");
  };

  const runComplianceReview = async () => {
    const adCopy = gatherAdCopy();
    if (!adCopy.trim()) {
      toast.error("No ad copy found. Fill in messaging or simulator fields first.");
      return;
    }

    setReviewing(true);
    setFlags([]);

    try {
      const platform = draft.strategy.platformChoice || "Meta Ads";
      const prompt = `You are an ad compliance reviewer for ${platform}. Review this ad campaign content for policy violations and compliance risks. Be practical and specific.

AD CONTENT:
${adCopy}

LANDING PAGE: ${draft.messaging.landingPageUrl || "Not specified"}
OFFER TYPE: ${draft.messaging.offerType || "Not specified"}
INDUSTRY: ${draft.strategy.businessType || "Not specified"}

Check for these issues and return a JSON array of flags. Each flag should have:
- category: one of "exaggerated_claims", "misleading_language", "personal_attributes", "restricted_category", "ad_landing_mismatch", "missing_disclaimers", "prohibited_content", "targeting_restrictions"
- severity: "high", "medium", or "low"
- issue: specific description of the problem
- recommendation: how to fix it
- platform: "${platform}"

If the content looks compliant, return an empty array [].

IMPORTANT: Return ONLY the JSON array, no other text.`;

      const { data, error } = await supabase.functions.invoke("lovable-ai", {
        body: { prompt, model: "google/gemini-2.5-flash" },
      });

      if (error) throw error;

      let parsed: ComplianceFlag[] = [];
      try {
        const text = data?.text || data?.content || "[]";
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        }
      } catch {
        parsed = [];
      }

      setFlags(parsed);
      setReviewed(true);

      const highCount = parsed.filter(f => f.severity === "high").length;
      const medCount = parsed.filter(f => f.severity === "medium").length;
      setOverallRisk(highCount > 0 ? "high" : medCount > 1 ? "medium" : "low");

      if (parsed.length === 0) {
        toast.success("No compliance issues detected! ✓");
      } else {
        toast.info(`Found ${parsed.length} potential issue${parsed.length > 1 ? "s" : ""}`);
      }
    } catch (err) {
      toast.error("Review failed: " + (err as Error).message);
    } finally {
      setReviewing(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="w-5 h-5 text-primary" /> Ad Policy & Compliance Review
          </CardTitle>
          <CardDescription>
            AI reviews your ad copy, CTA language, and messaging for likely platform policy risks before you launch. This is a practical review tool, not legal advice.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Custom copy input */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Additional Copy to Review (optional)</label>
            <Textarea
              value={customCopy}
              onChange={e => setCustomCopy(e.target.value)}
              placeholder="Paste any additional ad copy, landing page text, or CTA language you want reviewed..."
              className="text-xs min-h-[80px]"
            />
          </div>

          {/* What we'll check */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {[
              { label: "Exaggerated Claims", icon: "⚡" },
              { label: "Misleading Language", icon: "🚫" },
              { label: "Personal Attributes", icon: "👤" },
              { label: "Restricted Categories", icon: "🔒" },
              { label: "Ad/Landing Mismatch", icon: "🔗" },
              { label: "Missing Disclaimers", icon: "📋" },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-1.5 p-2 rounded border bg-muted/20 text-[11px]">
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          {/* Run review button */}
          <Button onClick={runComplianceReview} disabled={reviewing} className="w-full gap-2">
            {reviewing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Reviewing for Compliance Issues...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Run AI Compliance Review
              </>
            )}
          </Button>

          {/* Results */}
          {reviewed && (
            <div className="space-y-3">
              {/* Overall risk */}
              <div className={`p-3 rounded-lg border ${SEVERITY_STYLES[overallRisk]}`}>
                <div className="flex items-center gap-2">
                  {overallRisk === "low" ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : overallRisk === "medium" ? (
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-destructive" />
                  )}
                  <div>
                    <p className="text-sm font-semibold">
                      {overallRisk === "low" ? "Low Risk — Looks Good" : overallRisk === "medium" ? "Medium Risk — Review Recommended" : "High Risk — Fix Before Launch"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {flags.length === 0 ? "No issues detected" : `${flags.length} issue${flags.length > 1 ? "s" : ""} found`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Individual flags */}
              {flags.map((flag, i) => {
                const Icon = SEVERITY_ICONS[flag.severity];
                return (
                  <div key={i} className={`p-3 rounded-lg border ${SEVERITY_STYLES[flag.severity]}`}>
                    <div className="flex items-start gap-2">
                      <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-semibold">{flag.category.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}</p>
                          <Badge variant="outline" className="text-[9px] h-4">{flag.severity}</Badge>
                        </div>
                        <p className="text-xs">{flag.issue}</p>
                        <p className="text-[11px] text-muted-foreground">
                          <span className="font-medium">Fix:</span> {flag.recommendation}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Disclaimer */}
          <p className="text-[10px] text-muted-foreground text-center italic">
            This is an AI-powered review tool for guidance only. Always check the latest platform ad policies directly before launching.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
