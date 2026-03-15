import { useState, useCallback } from "react";
import { CampaignDraft, CampaignMode, SimulatorMode, CAMPAIGN_SECTIONS, createEmptyDraft } from "./types";
import { CampaignModeSelector } from "./CampaignModeSelector";
import { CampaignSectionNav } from "./CampaignSectionNav";
import { CampaignScorecard } from "./CampaignScorecard";
import { StrategySection } from "./sections/StrategySection";
import { AudienceSection } from "./sections/AudienceSection";
import { MessagingSection } from "./sections/MessagingSection";
import { CreativeSection } from "./sections/CreativeSection";
import { TemplateLibrary } from "./sections/TemplateLibrary";
import { PlacementSection } from "./sections/PlacementSection";
import { BudgetSection } from "./sections/BudgetSection";
import { SimulatorSection } from "./sections/SimulatorSection";
import { FunnelSection } from "./sections/FunnelSection";
import { TrackingSection } from "./sections/TrackingSection";
import { CampaignNamingSection } from "./sections/CampaignNamingSection";
import { HypothesisTestingSection } from "./sections/HypothesisTestingSection";
import { ComplianceReviewSection } from "./sections/ComplianceReviewSection";
import { RetargetingJourneySection } from "./sections/RetargetingJourneySection";
import { LeadQualitySection } from "./sections/LeadQualitySection";
import { SmartAlertsSection } from "./sections/SmartAlertsSection";
import { ApprovalWorkflowSection } from "./sections/ApprovalWorkflowSection";
import { PreLaunchReview } from "./sections/PreLaunchReview";
import { LaunchControl } from "./sections/LaunchControl";
import { TrackingDashboard } from "./sections/TrackingDashboard";
import { OptimizationSection } from "./sections/OptimizationSection";
import { AiInsightPanel } from "./AiInsightPanel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Gamepad2, Hammer, Search, BarChart3 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STORAGE_KEY = "campaign-launchpad-draft";

function loadDraft(): CampaignDraft | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Migrate old drafts that don't have simulator
    if (!parsed.simulator) return null;
    return parsed;
  } catch { return null; }
}

function saveDraft(draft: CampaignDraft) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...draft, lastUpdated: new Date().toISOString() }));
}

export function CampaignLaunchpad() {
  const { toast } = useToast();
  const [draft, setDraft] = useState<CampaignDraft | null>(loadDraft);
  const [aiInsight, setAiInsight] = useState<string>("");
  const [aiLoading, setAiLoading] = useState(false);
  const [showScorecard, setShowScorecard] = useState(false);

  const sections = draft
    ? CAMPAIGN_SECTIONS.filter(s => draft.mode === "advanced" || s.quickStart)
    : CAMPAIGN_SECTIONS;

  const updateDraft = useCallback((partial: Partial<CampaignDraft>) => {
    setDraft(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...partial, lastUpdated: new Date().toISOString() };
      saveDraft(updated);
      return updated;
    });
  }, []);

  const updateSection = useCallback(<K extends keyof CampaignDraft>(key: K, value: CampaignDraft[K]) => {
    updateDraft({ [key]: value } as Partial<CampaignDraft>);
  }, [updateDraft]);

  const startCampaign = (mode: CampaignMode, simMode: SimulatorMode) => {
    const newDraft = createEmptyDraft(mode);
    newDraft.simulatorMode = simMode;
    newDraft.simulator.mode = simMode;
    saveDraft(newDraft);
    setDraft(newDraft);
    toast({ title: "Campaign started!", description: `${mode === "quick" ? "Quick Start" : "Advanced Strategy"} + ${simMode === "practice" ? "Practice" : simMode === "audit" ? "Audit" : "Build"} mode activated.` });
  };

  const switchMode = (mode: CampaignMode) => {
    if (!draft) return;
    updateDraft({ mode });
    toast({ title: `Switched to ${mode === "quick" ? "Quick Start" : "Advanced Strategy"} mode` });
  };

  const switchSimMode = (simMode: SimulatorMode) => {
    if (!draft) return;
    updateDraft({ simulatorMode: simMode, simulator: { ...draft.simulator, mode: simMode } });
    toast({ title: `Simulator: ${simMode === "practice" ? "Practice" : simMode === "audit" ? "Audit" : "Build"} mode` });
  };

  const resetDraft = () => {
    localStorage.removeItem(STORAGE_KEY);
    setDraft(null);
    setAiInsight("");
    toast({ title: "Campaign draft cleared" });
  };

  const currentSection = draft?.currentSection ?? 1;
  const setCurrentSection = (s: number) => updateDraft({ currentSection: s });

  const visibleSections = sections;
  const currentIdx = visibleSections.findIndex(s => s.id === currentSection);
  const goNext = () => { if (currentIdx < visibleSections.length - 1) setCurrentSection(visibleSections[currentIdx + 1].id); };
  const goPrev = () => { if (currentIdx > 0) setCurrentSection(visibleSections[currentIdx - 1].id); };

  if (!draft) {
    return <CampaignModeSelector onSelect={startCampaign} />;
  }

  const sectionProps = { draft, updateSection, setAiInsight, setAiLoading };

  return (
    <div className="space-y-4">
      {/* Mode indicator + actions */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">
            {draft.mode === "quick" ? "⚡ Quick Start" : "🧠 Advanced Strategy"}
          </span>
          <Badge variant="outline" className="text-[10px] gap-1">
            {draft.simulatorMode === "practice" ? <Gamepad2 className="w-3 h-3" /> : draft.simulatorMode === "audit" ? <Search className="w-3 h-3" /> : <Hammer className="w-3 h-3" />}
            {draft.simulatorMode === "practice" ? "Practice" : draft.simulatorMode === "audit" ? "Audit" : "Build"}
          </Badge>
          <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => switchMode(draft.mode === "quick" ? "advanced" : "quick")}>
            Switch Workflow
          </Button>
          <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => {
            const modes: SimulatorMode[] = ["practice", "build", "audit"];
            const idx = modes.indexOf(draft.simulatorMode);
            switchSimMode(modes[(idx + 1) % modes.length]);
          }}>
            Switch Sim Mode
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={showScorecard ? "default" : "outline"}
            size="sm"
            className="text-xs h-7 gap-1"
            onClick={() => setShowScorecard(!showScorecard)}
          >
            <BarChart3 className="w-3 h-3" /> {showScorecard ? "Hide Scorecard" : "View Scorecard"}
          </Button>
          <span className="text-xs text-muted-foreground">
            Saved {new Date(draft.lastUpdated).toLocaleTimeString()}
          </span>
          <Button variant="ghost" size="sm" className="text-xs h-7 text-destructive" onClick={resetDraft}>
            New Campaign
          </Button>
        </div>
      </div>

      {/* Section Navigation */}
      <CampaignSectionNav
        sections={visibleSections}
        currentSection={currentSection}
        onSelect={setCurrentSection}
        draft={draft}
      />

      {/* Scorecard View */}
      {showScorecard && <CampaignScorecard draft={draft} />}

      {/* Section Content */}
      {!showScorecard && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              {currentSection === 1 && <StrategySection {...sectionProps} />}
              {currentSection === 2 && <AudienceSection {...sectionProps} />}
              {currentSection === 3 && <MessagingSection {...sectionProps} />}
              {currentSection === 4 && <CreativeSection {...sectionProps} />}
              {currentSection === 5 && <TemplateLibrary {...sectionProps} />}
              {currentSection === 6 && <PlacementSection {...sectionProps} />}
              {currentSection === 7 && <BudgetSection {...sectionProps} />}
              {currentSection === 8 && <SimulatorSection {...sectionProps} />}
              {currentSection === 9 && <FunnelSection {...sectionProps} />}
              {currentSection === 10 && <TrackingSection {...sectionProps} />}
              {currentSection === 11 && <CampaignNamingSection {...sectionProps} />}
              {currentSection === 12 && <HypothesisTestingSection {...sectionProps} />}
              {currentSection === 13 && <ComplianceReviewSection {...sectionProps} />}
              {currentSection === 14 && <RetargetingJourneySection {...sectionProps} />}
              {currentSection === 15 && <LeadQualitySection {...sectionProps} />}
              {currentSection === 16 && <SmartAlertsSection {...sectionProps} />}
              {currentSection === 17 && <ApprovalWorkflowSection {...sectionProps} />}
              {currentSection === 18 && <PreLaunchReview {...sectionProps} />}
              {currentSection === 19 && <LaunchControl {...sectionProps} />}
              {currentSection === 20 && <TrackingDashboard {...sectionProps} />}
              {currentSection === 21 && <OptimizationSection {...sectionProps} />}
            </div>
            <div className="lg:col-span-1">
              <AiInsightPanel insight={aiInsight} loading={aiLoading} draft={draft} currentSection={currentSection} setAiInsight={setAiInsight} setAiLoading={setAiLoading} />
            </div>
          </div>

          {/* Navigation arrows */}
          <div className="flex items-center justify-between pt-2">
            <Button variant="outline" size="sm" onClick={goPrev} disabled={currentIdx === 0} className="gap-2">
              <ArrowRight className="w-4 h-4 rotate-180" />
              {currentIdx > 0 ? `${visibleSections[currentIdx - 1].emoji} ${visibleSections[currentIdx - 1].label}` : "Back"}
            </Button>
            <span className="text-xs text-muted-foreground font-medium">
              Section {currentIdx + 1} of {visibleSections.length}
            </span>
            <Button variant={currentIdx < visibleSections.length - 1 ? "default" : "outline"} size="sm" onClick={goNext} disabled={currentIdx === visibleSections.length - 1} className="gap-2">
              {currentIdx < visibleSections.length - 1 ? `${visibleSections[currentIdx + 1].emoji} ${visibleSections[currentIdx + 1].label}` : "Complete"}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
