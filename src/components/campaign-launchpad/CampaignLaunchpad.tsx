import { useState, useCallback } from "react";
import { CampaignDraft, CampaignMode, CAMPAIGN_SECTIONS, createEmptyDraft } from "./types";
import { CampaignModeSelector } from "./CampaignModeSelector";
import { CampaignSectionNav } from "./CampaignSectionNav";
import { StrategySection } from "./sections/StrategySection";
import { AudienceSection } from "./sections/AudienceSection";
import { MessagingSection } from "./sections/MessagingSection";
import { CreativeSection } from "./sections/CreativeSection";
import { TemplateLibrary } from "./sections/TemplateLibrary";
import { PlacementSection } from "./sections/PlacementSection";
import { BudgetSection } from "./sections/BudgetSection";
import { FunnelSection } from "./sections/FunnelSection";
import { TrackingSection } from "./sections/TrackingSection";
import { PreLaunchReview } from "./sections/PreLaunchReview";
import { LaunchControl } from "./sections/LaunchControl";
import { TrackingDashboard } from "./sections/TrackingDashboard";
import { OptimizationSection } from "./sections/OptimizationSection";
import { AiInsightPanel } from "./AiInsightPanel";
import { Button } from "@/components/ui/button";
import { ArrowRight, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STORAGE_KEY = "campaign-launchpad-draft";

function loadDraft(): CampaignDraft | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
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

  const startCampaign = (mode: CampaignMode) => {
    const newDraft = createEmptyDraft(mode);
    saveDraft(newDraft);
    setDraft(newDraft);
    toast({ title: "Campaign started!", description: `${mode === "quick" ? "Quick Start" : "Advanced Strategy"} mode activated.` });
  };

  const switchMode = (mode: CampaignMode) => {
    if (!draft) return;
    updateDraft({ mode });
    toast({ title: `Switched to ${mode === "quick" ? "Quick Start" : "Advanced Strategy"} mode` });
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
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">
            {draft.mode === "quick" ? "⚡ Quick Start" : "🧠 Advanced Strategy"}
          </span>
          <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => switchMode(draft.mode === "quick" ? "advanced" : "quick")}>
            Switch to {draft.mode === "quick" ? "Advanced" : "Quick Start"}
          </Button>
        </div>
        <div className="flex items-center gap-2">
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

      {/* Section Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          {currentSection === 1 && <StrategySection {...sectionProps} />}
          {currentSection === 2 && <AudienceSection {...sectionProps} />}
          {currentSection === 3 && <MessagingSection {...sectionProps} />}
          {currentSection === 4 && <CreativeSection {...sectionProps} />}
          {currentSection === 5 && <TemplateLibrary {...sectionProps} />}
          {currentSection === 6 && <PlacementSection {...sectionProps} />}
          {currentSection === 7 && <BudgetSection {...sectionProps} />}
          {currentSection === 8 && <FunnelSection {...sectionProps} />}
          {currentSection === 9 && <TrackingSection {...sectionProps} />}
          {currentSection === 10 && <PreLaunchReview {...sectionProps} />}
          {currentSection === 11 && <LaunchControl {...sectionProps} />}
          {currentSection === 12 && <TrackingDashboard {...sectionProps} />}
          {currentSection === 13 && <OptimizationSection {...sectionProps} />}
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
    </div>
  );
}
