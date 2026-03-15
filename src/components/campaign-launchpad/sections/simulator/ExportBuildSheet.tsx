import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CampaignDraft } from "../../types";
import { CampaignScore } from "../../scoring";
import { Download, FileText, Table } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props {
  draft: CampaignDraft;
  score: CampaignScore;
}

function generateCSV(draft: CampaignDraft, score: CampaignScore): string {
  const rows: string[][] = [
    ["Campaign Build Sheet", "", ""],
    ["Generated", new Date().toLocaleDateString(), ""],
    ["Overall Score", `${score.overall}%`, `Grade: ${score.grade}`],
    ["Launch Ready", score.launchReady ? "YES" : "NO", ""],
    ["", "", ""],
    ["SECTION", "FIELD", "VALUE"],
    ["", "", ""],
    ["Strategy", "Campaign Name", draft.strategy.campaignName],
    ["Strategy", "Brand", draft.strategy.brandName],
    ["Strategy", "Objective", draft.strategy.objective],
    ["Strategy", "Platform", draft.strategy.platformChoice],
    ["Strategy", "Start Date", draft.strategy.startDate],
    ["Strategy", "End Date", draft.strategy.endDate],
    ["", "", ""],
    ["Audience", "Primary Audience", draft.audience.primaryAudience],
    ["Audience", "Geography", draft.audience.geography],
    ["Audience", "Age Range", draft.audience.ageRange],
    ["Audience", "Interests", draft.audience.interests],
    ["Audience", "Pain Points", draft.audience.painPoints],
    ["", "", ""],
    ["Messaging", "Offer Title", draft.messaging.offerTitle],
    ["Messaging", "CTA", draft.messaging.cta],
    ["Messaging", "Core Promise", draft.messaging.corePromise],
    ["Messaging", "Landing Page", draft.messaging.landingPageUrl],
    ["", "", ""],
    ["Budget", "Daily Budget", draft.budget.dailyBudget],
    ["Budget", "Total Budget", draft.budget.totalBudget],
    ["Budget", "Bid Strategy", draft.budget.bidStrategy],
    ["Budget", "CPL Goal", draft.budget.cplGoal],
  ];

  const sim = draft.simulator;
  if (sim.platform === "meta") {
    rows.push(["", "", ""], ["META ADS", "", ""]);
    rows.push(["Meta", "Objective", sim.meta.objective]);
    rows.push(["Meta", "Campaign Name", sim.meta.campaignName]);
    rows.push(["Meta", "Daily Budget", sim.meta.budget]);
    rows.push(["Meta", "Audience Location", sim.meta.audienceLocation]);
    rows.push(["Meta", "Age Range", sim.meta.ageRange]);
    rows.push(["Meta", "Detailed Targeting", sim.meta.detailedTargeting]);
    rows.push(["Meta", "Ad Format", sim.meta.adFormat]);
    rows.push(["Meta", "Primary Text", sim.meta.primaryText]);
    rows.push(["Meta", "Headline", sim.meta.headline]);
    rows.push(["Meta", "Description", sim.meta.description]);
    rows.push(["Meta", "CTA Button", sim.meta.cta]);
    rows.push(["Meta", "Destination URL", sim.meta.destinationUrl]);
    rows.push(["Meta", "Pixel Event", sim.meta.pixelEvent]);
  } else if (sim.platform === "google") {
    rows.push(["", "", ""], ["GOOGLE ADS", "", ""]);
    rows.push(["Google", "Campaign Goal", sim.google.campaignGoal]);
    rows.push(["Google", "Campaign Type", sim.google.campaignType]);
    rows.push(["Google", "Daily Budget", sim.google.budget]);
    rows.push(["Google", "Bidding Strategy", sim.google.biddingStrategy]);
    rows.push(["Google", "Location", sim.google.locationTargeting]);
    rows.push(["Google", "Keywords", sim.google.keywords]);
    rows.push(["Google", "Match Type", sim.google.matchType]);
    rows.push(["Google", "Headlines", sim.google.headlines]);
    rows.push(["Google", "Descriptions", sim.google.descriptions]);
    rows.push(["Google", "Landing Page", sim.google.landingPage]);
    rows.push(["Google", "Sitelinks", sim.google.sitelinks]);
    rows.push(["Google", "Callouts", sim.google.callouts]);
  } else if (sim.platform === "linkedin") {
    rows.push(["", "", ""], ["LINKEDIN ADS", "", ""]);
    rows.push(["LinkedIn", "Objective", sim.linkedin.objective]);
    rows.push(["LinkedIn", "Campaign Name", sim.linkedin.campaignName]);
    rows.push(["LinkedIn", "Daily Budget", sim.linkedin.budget]);
    rows.push(["LinkedIn", "Location", sim.linkedin.audienceLocation]);
    rows.push(["LinkedIn", "Industry", sim.linkedin.industryTargeting]);
    rows.push(["LinkedIn", "Job Titles", sim.linkedin.jobTitleTargeting]);
    rows.push(["LinkedIn", "Seniority", sim.linkedin.seniorityTargeting]);
    rows.push(["LinkedIn", "Ad Format", sim.linkedin.adFormat]);
    rows.push(["LinkedIn", "Intro Text", sim.linkedin.introText]);
    rows.push(["LinkedIn", "Headline", sim.linkedin.headline]);
    rows.push(["LinkedIn", "Destination URL", sim.linkedin.destinationUrl]);
    rows.push(["LinkedIn", "CTA", sim.linkedin.cta]);
  }

  // Tracking
  rows.push(["", "", ""], ["TRACKING", "", ""]);
  rows.push(["Tracking", "Meta Pixel", draft.tracking.metaPixelInstalled ? "Yes" : "No"]);
  rows.push(["Tracking", "Google Tag", draft.tracking.googleTagInstalled ? "Yes" : "No"]);
  rows.push(["Tracking", "LinkedIn Insight", draft.tracking.linkedinInsightTag ? "Yes" : "No"]);
  rows.push(["Tracking", "UTM Source", draft.tracking.utmSource]);
  rows.push(["Tracking", "UTM Medium", draft.tracking.utmMedium]);
  rows.push(["Tracking", "UTM Campaign", draft.tracking.utmCampaign]);

  // Score details
  rows.push(["", "", ""], ["SCORE BREAKDOWN", "", ""]);
  for (const [cat, vals] of Object.entries(score.categoryScores)) {
    rows.push(["Score", cat, `${vals.score}/${vals.max} (${vals.grade})`]);
  }

  if (score.warnings.length > 0) {
    rows.push(["", "", ""], ["WARNINGS", "", ""]);
    score.warnings.forEach(w => rows.push(["Warning", w, ""]));
  }

  if (score.recommendations.length > 0) {
    rows.push(["", "", ""], ["RECOMMENDATIONS", "", ""]);
    score.recommendations.forEach(r => rows.push(["Recommendation", r, ""]));
  }

  return rows.map(row => row.map(cell => `"${(cell || "").replace(/"/g, '""')}"`).join(",")).join("\n");
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function ExportBuildSheet({ draft, score }: Props) {
  const { toast } = useToast();

  const handleCSVExport = () => {
    const csv = generateCSV(draft, score);
    const name = (draft.strategy.campaignName || "campaign").replace(/\s+/g, "-").toLowerCase();
    downloadFile(csv, `${name}-build-sheet.csv`, "text/csv");
    toast({ title: "Build sheet exported!", description: "CSV file downloaded successfully." });
  };

  const handleJSONExport = () => {
    const data = {
      exportDate: new Date().toISOString(),
      score: { overall: score.overall, grade: score.grade, launchReady: score.launchReady },
      strategy: draft.strategy,
      audience: draft.audience,
      messaging: draft.messaging,
      budget: draft.budget,
      simulator: draft.simulator,
      tracking: draft.tracking,
      funnel: draft.funnel,
    };
    const name = (draft.strategy.campaignName || "campaign").replace(/\s+/g, "-").toLowerCase();
    downloadFile(JSON.stringify(data, null, 2), `${name}-build-sheet.json`, "application/json");
    toast({ title: "Build sheet exported!", description: "JSON file downloaded successfully." });
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Download className="w-4 h-4 text-primary" />
          Export Build Sheet
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-[10px] text-muted-foreground mb-3">
          Download your complete campaign setup to take directly into the real ad platform.
        </p>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="text-xs gap-1.5" onClick={handleCSVExport}>
            <Table className="w-3.5 h-3.5" />
            Export CSV
          </Button>
          <Button size="sm" variant="outline" className="text-xs gap-1.5" onClick={handleJSONExport}>
            <FileText className="w-3.5 h-3.5" />
            Export JSON
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
