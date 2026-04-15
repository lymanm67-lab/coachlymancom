import { useState } from "react";
import { SettingsOverviewPanel } from "./SettingsOverviewPanel";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useAutomationStates } from "@/hooks/useAutomationStates";
import {
  Zap, Share2, MapPin, Star, Building2, PenTool, Youtube, CalendarClock, Mail,
  Settings, CheckCircle2, ChevronDown, ChevronUp, Info
} from "lucide-react";
import { AUTOMATIONS, AutomationInfo } from "./automations/automationData";
import { AutomationSetupWizard } from "./automations/AutomationSetupWizard";
import { AutomationConfigPanel } from "./automations/AutomationConfigPanel";
import { GBPConfigPanel } from "./automations/GBPConfigPanel";

const ICON_MAP: Record<string, React.ReactNode> = {
  Share2: <Share2 className="w-7 h-7" />,
  MapPin: <MapPin className="w-7 h-7" />,
  Star: <Star className="w-7 h-7" />,
  Building2: <Building2 className="w-7 h-7" />,
  PenTool: <PenTool className="w-7 h-7" />,
  Youtube: <Youtube className="w-7 h-7" />,
  CalendarClock: <CalendarClock className="w-7 h-7" />,
  Mail: <Mail className="w-7 h-7" />,
};

export function AIAutomations() {
  const { states: automationStates, toggle, activate } = useAutomationStates();
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [wizardAutomation, setWizardAutomation] = useState<AutomationInfo | null>(null);
  const [configAutomation, setConfigAutomation] = useState<AutomationInfo | null>(null);
  const [gbpOpen, setGbpOpen] = useState(false);

  const handleToggle = (automation: AutomationInfo) => {
    if (automation.status === "coming_soon") return;
    toggle(automation.id, automation.name);
  };

  const handleSetupComplete = (id: string) => {
    const automation = AUTOMATIONS.find(a => a.id === id);
    activate(id, automation?.name || id);
    setWizardAutomation(null);
  };

  return (
    <div className="space-y-6">
      <SettingsOverviewPanel
        title="AI Automations"
        subtitle="Set it and forget it. AI runs your marketing."
        icon={<Zap className="w-5 h-5" />}
        overview="AI Automations are background workflows that handle repetitive marketing tasks automatically. Each automation card represents a specific workflow: posting to social media, managing Google Business Profile, responding to reviews, writing blog posts, scheduling content, and sending email campaigns. Toggle them on, configure once, and they run continuously."
        ttsText="Welcome to AI Automations. These are intelligent background workflows that run your marketing activities automatically, so you can focus on coaching. Here's how they work. Each card represents a different automation. Social Media AI generates and posts content across your connected platforms. Listings AI keeps your business directory listings updated. Reviews AI monitors and responds to customer reviews. Google Business AI manages your GBP posts and Q and A. Blogging AI writes and publishes SEO-optimized articles. YouTube AI helps manage your video content. Social Scheduler queues and times your posts for maximum engagement. And Email AI drafts and sends campaigns to your contact list. To get started, pick any automation and click the Setup button. You'll walk through a short wizard that configures the automation for your brand. Once setup is complete, flip the toggle switch to activate it. A green Active badge confirms it's running. You can click Configure at any time to adjust settings like posting frequency, tone, or target platforms. Each card also has a How It Works section that explains prerequisites and setup steps in detail. Start with one or two automations, then expand as you get comfortable."
        steps={[
          { title: "Choose an automation", description: "Browse the cards below. Each one handles a specific marketing task like social posting, review management, or email campaigns." },
          { title: "Run the Setup Wizard", description: "Click 'Setup' on any card to walk through a guided configuration process. You'll set preferences like tone, frequency, and target platforms." },
          { title: "Activate the toggle", description: "Once setup is complete, flip the switch to turn the automation on. You'll see a green 'Active' badge confirming it's running." },
          { title: "Monitor and adjust", description: "Click 'Configure' on any active automation to fine-tune settings. Use the 'How it works' toggle to review prerequisites anytime." },
        ]}
      />

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/20">
          <Zap className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">AI Automations</h2>
          <p className="text-muted-foreground text-sm">AI-powered workflows that run your marketing activities automatically</p>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {AUTOMATIONS.map((automation) => {
          const isActive = automationStates[automation.id] || false;
          const isComingSoon = automation.status === "coming_soon";
          const isExpanded = expandedCard === automation.id;

          return (
            <Card
              key={automation.id}
              className={`relative overflow-hidden border ${automation.borderColor} bg-gradient-to-br ${automation.gradient} backdrop-blur-sm transition-all hover:shadow-lg hover:shadow-primary/5`}
            >
              <CardContent className="p-5 space-y-4">
                {/* Header row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-background/50 border border-border/50">
                      {ICON_MAP[automation.iconName]}
                    </div>
                    <h3 className="font-semibold text-lg">{automation.name}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {isComingSoon ? (
                      <Badge variant="outline" className="text-amber-400 border-amber-400/30 bg-amber-400/10 text-xs">Coming Soon</Badge>
                    ) : isActive ? (
                      <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Active
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground border-border text-xs">Inactive</Badge>
                    )}
                    {!isComingSoon && (
                      <Switch checked={isActive} onCheckedChange={() => handleToggle(automation)} className="data-[state=checked]:bg-emerald-500" />
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-muted-foreground leading-relaxed">{automation.description}</p>

                {/* Features */}
                <div className="flex flex-wrap gap-1.5">
                  {automation.features.map((f) => (
                    <Badge key={f} variant="secondary" className="text-xs bg-background/40 border-border/30">{f}</Badge>
                  ))}
                </div>

                {/* How It Works toggle */}
                <button
                  onClick={() => setExpandedCard(isExpanded ? null : automation.id)}
                  className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                >
                  <Info className="w-3.5 h-3.5" />
                  How it works
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {isExpanded && (
                  <div className="rounded-lg border border-border/50 bg-background/30 p-3 space-y-2.5 text-xs animate-in fade-in slide-in-from-top-2 duration-200">
                    <p className="text-muted-foreground leading-relaxed">{automation.howItWorks}</p>
                    <div>
                      <p className="font-medium text-foreground mb-1">Prerequisites:</p>
                      <ul className="space-y-1 text-muted-foreground">
                        {automation.prerequisites.map((p, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-primary mt-0.5">•</span>{p}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-medium text-foreground mb-1">Quick Setup ({automation.setupSteps.length} steps):</p>
                      <ol className="space-y-1 text-muted-foreground">
                        {automation.setupSteps.map((s, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-primary font-bold shrink-0">{i + 1}.</span>{s.title}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2">
                  {isComingSoon ? (
                    <Button variant="outline" size="sm" disabled className="opacity-50">Coming Soon</Button>
                  ) : !isActive ? (
                    <Button size="sm" onClick={() => setWizardAutomation(automation)} className="gap-1.5">
                      <Settings className="w-3.5 h-3.5" /> Setup
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => {
                      if (automation.id === "google-business-ai") {
                        setGbpOpen(true);
                      } else {
                        setConfigAutomation(automation);
                      }
                    }} className="gap-1.5">
                      <Settings className="w-3.5 h-3.5" /> Configure
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Setup Wizard Modal */}
      <AutomationSetupWizard
        automation={wizardAutomation}
        open={!!wizardAutomation}
        onClose={() => setWizardAutomation(null)}
        onComplete={handleSetupComplete}
      />

      {/* Config Panel Modal */}
      <AutomationConfigPanel
        automation={configAutomation}
        open={!!configAutomation}
        onClose={() => setConfigAutomation(null)}
      />

      {/* GBP-specific Config Panel */}
      <GBPConfigPanel open={gbpOpen} onClose={() => setGbpOpen(false)} />
    </div>
  );
}

export default AIAutomations;
