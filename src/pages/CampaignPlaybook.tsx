import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Printer, Loader2, Rocket, CheckCircle2, Circle, ArrowRight, RotateCcw, Download, Link2, BarChart3, Mail, FlaskConical, Target, Bell, Globe, Users, Megaphone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

interface ChecklistItem {
  id: string;
  label: string;
  description: string;
  adminLink?: string;
  linkLabel?: string;
  icon: any;
}

interface Phase {
  id: string;
  name: string;
  color: string;
  items: ChecklistItem[];
}

const CAMPAIGN_TEMPLATES: Record<string, { name: string; description: string }> = {
  scorecard: { name: "DODD Compliance Scorecard", description: "Drive traffic to the free scorecard → capture leads → nurture into Strategy Call" },
  webinar: { name: "Webinar Replay Push", description: "Re-engage registrants with replay access + follow-up sequence" },
  book: { name: "Sacred Greeks Book Launch", description: "Content campaign targeting pastors/youth leaders with book as entry offer" },
  referral: { name: "Referral Activation", description: "Email existing members with referral codes + incentives" },
  funnel: { name: "Product Funnel Launch", description: "Full funnel campaign: Landing → OTM → Downsell → Thank You" },
  custom: { name: "Custom Campaign", description: "Build your own campaign launch sequence" },
};

const PHASES: Phase[] = [
  {
    id: "pre-launch",
    name: "PRE-LAUNCH SETUP",
    color: "hsl(var(--primary))",
    items: [
      { id: "define-goal", label: "Define campaign goal & KPIs", description: "Set target: leads, conversions, revenue. Define what success looks like.", icon: Target },
      { id: "utm-links", label: "Create UTM-tagged links", description: "Generate tracked URLs for each traffic channel (social, email, paid).", icon: Link2, adminLink: "/admin/utm-builder", linkLabel: "UTM Builder" },
      { id: "landing-page", label: "Verify landing page / funnel is live", description: "Test the full funnel path: landing → checkout → upsell → thank you.", icon: Globe, adminLink: "/admin/funnels", linkLabel: "Manage Funnels" },
      { id: "seo-page", label: "Check SEO landing page (if applicable)", description: "Ensure meta tags, JSON-LD, and Open Graph are configured.", icon: Globe, adminLink: "/admin/seo-landing-pages", linkLabel: "SEO Pages" },
      { id: "social-proof", label: "Configure social proof widgets", description: "Set up testimonials, purchase notifications, and trust badges on funnel pages.", icon: Users, adminLink: "/admin/social-proof", linkLabel: "Social Proof" },
      { id: "email-template", label: "Select & customize email templates", description: "Choose templates for welcome, nurture, and follow-up emails.", icon: Mail, adminLink: "/admin/email-templates", linkLabel: "Email Templates" },
    ],
  },
  {
    id: "activation",
    name: "ACTIVATION & BROADCAST",
    color: "hsl(var(--accent))",
    items: [
      { id: "lifecycle-sequence", label: "Activate lifecycle email sequence", description: "Enable the trigger-based nurture sequence for this campaign's conversion event.", icon: Mail, adminLink: "/admin/lifecycle-campaigns", linkLabel: "Lifecycle Campaigns" },
      { id: "broadcast-email", label: "Send broadcast to existing contacts", description: "Create and send the announcement broadcast to your contact list.", icon: Megaphone, adminLink: "/admin/broadcasts", linkLabel: "Broadcast Center" },
      { id: "ab-test", label: "Launch A/B test on key element", description: "Start a split test on the headline, CTA, or hero image.", icon: FlaskConical, adminLink: "/admin/ab-testing", linkLabel: "A/B Testing" },
      { id: "retargeting", label: "Set up content retargeting segment", description: "Create a segment for visitors who engaged but didn't convert.", icon: Target, adminLink: "/admin/content-retargeting", linkLabel: "Retargeting" },
    ],
  },
  {
    id: "go-live",
    name: "GO LIVE",
    color: "hsl(120, 60%, 45%)",
    items: [
      { id: "post-social", label: "Publish social media posts with UTM links", description: "Post across LinkedIn, Facebook, Instagram with your tracked campaign URLs.", icon: Megaphone },
      { id: "paid-ads", label: "Launch paid ads (if applicable)", description: "Start Facebook/Google ad campaigns pointing to UTM-tagged landing pages.", icon: Megaphone },
      { id: "community-post", label: "Post in community / network", description: "Share the campaign with your existing community members.", icon: Users },
    ],
  },
  {
    id: "monitor",
    name: "MONITOR & OPTIMIZE",
    color: "hsl(200, 70%, 50%)",
    items: [
      { id: "check-funnel", label: "Check funnel analytics (Day 1)", description: "Review lead flow, drop-off rates, and conversion numbers.", icon: BarChart3, adminLink: "/admin/funnel-analytics", linkLabel: "Funnel Analytics" },
      { id: "check-marketing", label: "Review marketing analytics", description: "Check UTM source performance, lead scores, and engagement data.", icon: BarChart3, adminLink: "/admin/marketing-analytics", linkLabel: "Marketing Analytics" },
      { id: "check-ab", label: "Review A/B test results (Day 3+)", description: "Evaluate test performance. Declare winner when statistically significant.", icon: FlaskConical, adminLink: "/admin/ab-testing", linkLabel: "A/B Testing" },
      { id: "optimize", label: "Optimize based on data", description: "Adjust headlines, CTAs, email timing, or ad targeting based on results.", icon: Target },
      { id: "follow-up", label: "Send follow-up broadcast (Day 5-7)", description: "Re-engage non-converters with a value-add or deadline-driven email.", icon: Mail, adminLink: "/admin/broadcasts", linkLabel: "Broadcast Center" },
    ],
  },
];

const CampaignPlaybook = () => {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { checking, isAdmin } = useRequireAdmin();

  const [selectedTemplate, setSelectedTemplate] = useState("scorecard");
  const [campaignName, setCampaignName] = useState(CAMPAIGN_TEMPLATES.scorecard.name);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [launchDate, setLaunchDate] = useState("");

  const totalItems = PHASES.reduce((sum, p) => sum + p.items.length, 0);
  const completedItems = Object.values(checked).filter(Boolean).length;
  const progressPct = Math.round((completedItems / totalItems) * 100);

  const toggleItem = (id: string) => {
    setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const resetChecklist = () => {
    setChecked({});
    toast({ title: "Checklist reset!" });
  };

  const handleTemplateChange = (value: string) => {
    setSelectedTemplate(value);
    setCampaignName(CAMPAIGN_TEMPLATES[value]?.name || "");
    setChecked({});
  };

  const handlePrint = () => {
    window.print();
  };

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Campaign Launch Playbook | Admin</title></Helmet>
      {isMobile && <Header />}

      {/* Print Styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print-area, .print-area * { visibility: visible; }
          .print-area { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
          @page { size: portrait; margin: 0.5in; }
          .phase-card { break-inside: avoid; page-break-inside: avoid; margin-bottom: 16px; }
          .print-area h1 { font-size: 22px; }
          .print-area h2 { font-size: 16px; }
          .print-area p, .print-area span, .print-area label { font-size: 11px; }
          .checklist-item { padding: 6px 0; border-bottom: 1px solid #eee; }
          .print-header { display: flex !important; justify-content: space-between; align-items: center; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px solid #333; }
        }
        @media not print {
          .print-header { display: none; }
        }
      `}</style>

      <div className="print-area max-w-4xl mx-auto px-4 py-8">
        {/* Print-only header */}
        <div className="print-header">
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>CAMPAIGN LAUNCH PLAYBOOK</h1>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#666" }}>Coach Lyman Marketing System</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ margin: 0, fontSize: 12 }}>Campaign: <strong>{campaignName}</strong></p>
            {launchDate && <p style={{ margin: "2px 0 0", fontSize: 12 }}>Launch Date: <strong>{launchDate}</strong></p>}
            <p style={{ margin: "2px 0 0", fontSize: 12 }}>Printed: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {/* Screen header */}
        <div className="flex items-center justify-between mb-6 no-print">
          <div className="flex items-center gap-3">
            <Rocket className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Campaign Launch Playbook</h1>
              <p className="text-muted-foreground">Reusable checklist for every campaign launch</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={resetChecklist}><RotateCcw className="w-4 h-4 mr-2" />Reset</Button>
            <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-2" />Print</Button>
          </div>
        </div>

        {/* Campaign Config */}
        <Card className="mb-6 no-print">
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label>Campaign Template</Label>
                <Select value={selectedTemplate} onValueChange={handleTemplateChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(CAMPAIGN_TEMPLATES).map(([key, t]) => (
                      <SelectItem key={key} value={key}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Campaign Name</Label>
                <Input value={campaignName} onChange={e => setCampaignName(e.target.value)} placeholder="My Campaign" />
              </div>
              <div>
                <Label>Launch Date</Label>
                <Input type="date" value={launchDate} onChange={e => setLaunchDate(e.target.value)} />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-3">{CAMPAIGN_TEMPLATES[selectedTemplate]?.description}</p>
          </CardContent>
        </Card>

        {/* Progress Bar */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {progressPct === 100 ? <CheckCircle2 className="w-5 h-5 text-primary" /> : <Circle className="w-5 h-5 text-muted-foreground" />}
                <span className="font-bold text-lg">{progressPct}% Complete</span>
              </div>
              <span className="text-sm text-muted-foreground">{completedItems} / {totalItems} steps</span>
            </div>
            <Progress value={progressPct} className="h-3" />
          </CardContent>
        </Card>

        {/* Phases */}
        {PHASES.map(phase => {
          const phaseCompleted = phase.items.filter(i => checked[i.id]).length;
          const phaseTotal = phase.items.length;
          const phaseDone = phaseCompleted === phaseTotal;

          return (
            <Card key={phase.id} className="mb-4 phase-card">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: phase.color }} />
                    {phase.name}
                  </CardTitle>
                  <Badge variant={phaseDone ? "default" : "outline"} className="text-xs">
                    {phaseCompleted}/{phaseTotal}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                {phase.items.map(item => {
                  const Icon = item.icon;
                  const isDone = checked[item.id];
                  return (
                    <div
                      key={item.id}
                      className={`checklist-item flex items-start gap-3 p-3 rounded-lg transition-colors cursor-pointer ${isDone ? 'bg-primary/5 opacity-70' : 'hover:bg-muted/50'}`}
                      onClick={() => toggleItem(item.id)}
                    >
                      <Checkbox
                        checked={isDone}
                        onCheckedChange={() => toggleItem(item.id)}
                        className="mt-0.5"
                      />
                      <Icon className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium text-sm ${isDone ? 'line-through text-muted-foreground' : ''}`}>{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                      {item.adminLink && (
                        <a
                          href={item.adminLink}
                          onClick={e => e.stopPropagation()}
                          className="no-print shrink-0 flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                        >
                          {item.linkLabel} <ArrowRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          );
        })}

        {/* Completion Message */}
        {progressPct === 100 && (
          <Card className="border-primary bg-primary/5 no-print">
            <CardContent className="py-8 text-center">
              <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-3" />
              <h2 className="text-xl font-bold mb-1">Campaign Ready to Launch! 🚀</h2>
              <p className="text-muted-foreground">All {totalItems} steps completed for <strong>{campaignName}</strong>.</p>
              <div className="flex gap-3 justify-center mt-4">
                <Button onClick={handlePrint}><Printer className="w-4 h-4 mr-2" />Print Final Checklist</Button>
                <Button variant="outline" onClick={resetChecklist}><RotateCcw className="w-4 h-4 mr-2" />Start New Campaign</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CampaignPlaybook;
