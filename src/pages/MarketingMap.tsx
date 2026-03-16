import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import {
  Globe, Users, Target, BarChart3, Megaphone, ArrowRight,
  Zap, BookOpen, Award, Podcast, Mail, Video, Search,
  UserCheck, TrendingUp, ShieldCheck, Heart, Layers, Printer
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

type MapNode = {
  id: string;
  label: string;
  icon: typeof Globe;
  color: string;
  items: { label: string; link?: string }[];
};

const STAGES: { title: string; description: string; color: string; nodes: MapNode[] }[] = [
  {
    title: "Traffic Sources",
    description: "Multi-platform traffic driving visitors into the ecosystem",
    color: "hsl(var(--accent))",
    nodes: [
      { id: "linkedin", label: "LinkedIn", icon: Users, color: "bg-blue-500/10 text-blue-500 border-blue-500/20", items: [
        { label: "Authority posts & articles" },
        { label: "LinkedIn Ads → Gateway" },
      ]},
      { id: "meta", label: "Meta Ads", icon: Megaphone, color: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20", items: [
        { label: "Lead gen campaigns" },
        { label: "Retargeting audiences" },
      ]},
      { id: "google", label: "Google Search", icon: Search, color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", items: [
        { label: "SEO landing pages" },
        { label: "Google Ads (intent)" },
      ]},
      { id: "youtube", label: "YouTube", icon: Video, color: "bg-red-500/10 text-red-500 border-red-500/20", items: [
        { label: "Training videos" },
        { label: "Podcast clips" },
      ]},
      { id: "email", label: "Email", icon: Mail, color: "bg-amber-500/10 text-amber-500 border-amber-500/20", items: [
        { label: "Broadcast campaigns" },
        { label: "Nurture sequences" },
      ]},
      { id: "podcast", label: "Podcast", icon: Podcast, color: "bg-purple-500/10 text-purple-500 border-purple-500/20", items: [
        { label: "Episode CTAs" },
        { label: "Guest appearances" },
      ]},
    ],
  },
  {
    title: "Entry Points",
    description: "Capture attention and route visitors into the right funnel",
    color: "hsl(var(--secondary))",
    nodes: [
      { id: "gateway", label: "Ecosystem Gateway", icon: Globe, color: "bg-accent/10 text-accent border-accent/20", items: [
        { label: "5-segment routing quiz", link: "/gateway" },
        { label: "Smart audience detection" },
      ]},
      { id: "assessments", label: "Assessments", icon: Target, color: "bg-secondary/10 text-secondary border-secondary/20", items: [
        { label: "Compliance Scorecard", link: "/compliance-scorecard" },
        { label: "Leadership Clarity", link: "/leadership-assessment" },
        { label: "Shattered Masks", link: "/shattered-masks-assessment" },
        { label: "Sacred Greeks", link: "/sacred-greeks-assessment" },
      ]},
      { id: "leadmagnets", label: "Lead Magnets", icon: BookOpen, color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", items: [
        { label: "Courage Value Score", link: "/rejection-advantage/value-score" },
        { label: "DODD Ebook", link: "/dodd-ebook" },
      ]},
      { id: "webinar", label: "Webinar", icon: Video, color: "bg-blue-500/10 text-blue-500 border-blue-500/20", items: [
        { label: "Monthly compliance training", link: "/webinar" },
        { label: "Leadership masterclass" },
      ]},
      { id: "blog", label: "Blog & SEO", icon: Search, color: "bg-amber-500/10 text-amber-500 border-amber-500/20", items: [
        { label: "Authority articles", link: "/blog" },
        { label: "SEO landing pages" },
      ]},
    ],
  },
  {
    title: "Funnels & Nurture",
    description: "Convert interest into applications through education and trust",
    color: "hsl(var(--primary))",
    nodes: [
      { id: "compliance", label: "Compliance Funnel", icon: ShieldCheck, color: "bg-blue-500/10 text-blue-500 border-blue-500/20", items: [
        { label: "DODD agency owners" },
        { label: "5S Accelerator offer" },
      ]},
      { id: "coaching", label: "Coaching Funnel", icon: TrendingUp, color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", items: [
        { label: "Leadership coaching" },
        { label: "Coaching for coaches" },
      ]},
      { id: "faith", label: "Faith Funnel", icon: Heart, color: "bg-purple-500/10 text-purple-500 border-purple-500/20", items: [
        { label: "Sacred Greeks" },
        { label: "Shattered Masks" },
      ]},
      { id: "platform", label: "Platform Funnel", icon: Layers, color: "bg-accent/10 text-accent border-accent/20", items: [
        { label: "FocusOS subscription" },
        { label: "Certification programs" },
      ]},
    ],
  },
  {
    title: "Conversion",
    description: "Qualified prospects become clients through structured application flow",
    color: "hsl(var(--accent))",
    nodes: [
      { id: "application", label: "Application", icon: UserCheck, color: "bg-amber-500/10 text-amber-500 border-amber-500/20", items: [
        { label: "Qualification form", link: "/apply" },
        { label: "Auto-notification to admin" },
      ]},
      { id: "strategycall", label: "Strategy Call", icon: Zap, color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", items: [
        { label: "Calendar booking", link: "/strategy-call" },
        { label: "Pre-call education" },
      ]},
      { id: "enrollment", label: "Enrollment", icon: Award, color: "bg-accent/10 text-accent border-accent/20", items: [
        { label: "Program enrollment" },
        { label: "Platform activation" },
        { label: "Community membership" },
      ]},
    ],
  },
  {
    title: "Retention & Growth",
    description: "Long-term engagement creates recurring revenue and referrals",
    color: "hsl(var(--secondary))",
    nodes: [
      { id: "onboarding", label: "Client Onboarding", icon: BookOpen, color: "bg-blue-500/10 text-blue-500 border-blue-500/20", items: [
        { label: "Welcome sequence", link: "/onboarding" },
        { label: "Kickoff strategy session" },
      ]},
      { id: "community", label: "Community", icon: Users, color: "bg-purple-500/10 text-purple-500 border-purple-500/20", items: [
        { label: "Private leadership groups", link: "/network" },
        { label: "Monthly training" },
        { label: "Mastermind groups" },
      ]},
      { id: "upsell", label: "Upsell & Expansion", icon: TrendingUp, color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", items: [
        { label: "Certification programs" },
        { label: "Advanced coaching" },
        { label: "FocusOS subscription" },
      ]},
      { id: "referral", label: "Referral Program", icon: Megaphone, color: "bg-amber-500/10 text-amber-500 border-amber-500/20", items: [
        { label: "Incentive tiers", link: "/network/referrals" },
        { label: "Partner funnels" },
      ]},
    ],
  },
];

const MarketingMap = () => {
  const navigate = useNavigate();
  const [activeStage, setActiveStage] = useState<number | null>(null);

  return (
    <>
      <Helmet>
        <title>Marketing Architecture Map | Coach Lyman Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print-area, .print-area * { visibility: visible; }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 0.5in;
          }
          .no-print { display: none !important; }
          .print-area .print-card {
            break-inside: avoid;
            border: 1px solid #ddd !important;
            box-shadow: none !important;
            margin-bottom: 8px;
          }
          .print-area h1 { font-size: 24pt; margin-bottom: 4pt; }
          .print-area h2 { font-size: 14pt; }
          .print-area .print-stage { break-inside: avoid; page-break-inside: avoid; }
          @page { size: landscape; margin: 0.4in; }
        }
      `}</style>

      <div className="print-area space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="text-center flex-1">
            <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">Marketing Architecture Map</h1>
            <p className="text-muted-foreground font-body max-w-3xl mx-auto text-base">
              The complete operating blueprint for the Coach Lyman marketing ecosystem — from traffic sources through conversion to long-term retention.
            </p>
          </div>
          <Button variant="outline" size="sm" className="no-print flex-shrink-0" onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-1" /> Print Map
          </Button>
        </div>

        {/* Flow connector */}
        <div className="hidden md:flex items-center justify-center gap-2 text-muted-foreground no-print">
          {STAGES.map((stage, i) => (
            <div key={stage.title} className="flex items-center gap-2">
              <button
                onClick={() => setActiveStage(activeStage === i ? null : i)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all border ${
                  activeStage === i || activeStage === null
                    ? "bg-accent/10 text-accent border-accent/30"
                    : "bg-muted/30 text-muted-foreground border-border"
                }`}
              >
                {stage.title}
              </button>
              {i < STAGES.length - 1 && <ArrowRight className="w-5 h-5 text-muted-foreground/40" />}
            </div>
          ))}
        </div>

        {/* Stages */}
        <motion.div variants={staggerContainer()} initial="hidden" animate="visible" className="space-y-10">
          {STAGES.map((stage, stageIdx) => {
            if (activeStage !== null && activeStage !== stageIdx) return null;
            return (
              <motion.div key={stage.title} variants={fadeUp} className="print-stage space-y-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-base font-bold bg-accent/10 text-accent">
                    {stageIdx + 1}
                  </div>
                  <div>
                    <h2 className="font-heading text-xl font-bold">{stage.title}</h2>
                    <p className="text-sm text-muted-foreground">{stage.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {stage.nodes.map((node) => (
                    <Card key={node.id} className="print-card border-border/50 hover:border-accent/30 transition-colors">
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-3">
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center border ${node.color}`}>
                            <node.icon className="w-4 h-4" />
                          </div>
                          <span className="font-heading text-sm font-bold">{node.label}</span>
                        </div>
                        <ul className="space-y-2">
                          {node.items.map((item, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                              <div className="w-1.5 h-1.5 rounded-full bg-accent/50 shrink-0" />
                              {item.link ? (
                                <button
                                  onClick={() => navigate(item.link!)}
                                  className="hover:text-accent transition-colors text-left no-print-link"
                                >
                                  {item.label}
                                </button>
                              ) : (
                                <span>{item.label}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {stageIdx < STAGES.length - 1 && (
                  <div className="flex justify-center mt-6">
                    <ArrowRight className="w-6 h-6 text-accent/40 rotate-90" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Legend */}
        <Card className="border-accent/20 print-card">
          <CardContent className="p-5">
            <h3 className="font-heading text-base font-bold mb-3">Audience Segments</h3>
            <div className="flex flex-wrap gap-2">
              {[
                "DODD Agency Owners",
                "Healthcare Leaders",
                "HR Professionals",
                "Business Owners",
                "Pastors & Ministry",
                "Greek Life Members",
                "Young Professionals",
                "Leadership Seekers",
              ].map((seg) => (
                <Badge key={seg} variant="outline" className="text-sm px-3 py-1">{seg}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3 no-print">
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/marketing-analytics")}>
            <BarChart3 className="w-4 h-4 mr-1" /> Analytics Dashboard
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/content-retargeting")}>
            <Target className="w-4 h-4 mr-1" /> Content Retargeting
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/lifecycle-campaigns")}>
            <Mail className="w-4 h-4 mr-1" /> Lifecycle Campaigns
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/ab-testing")}>
            <Zap className="w-4 h-4 mr-1" /> A/B Testing
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/seo-landing-pages")}>
            <Globe className="w-4 h-4 mr-1" /> SEO Landing Pages
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/funnels")}>
            <Layers className="w-4 h-4 mr-1" /> Manage Funnels
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/admin/broadcasts")}>
            <Mail className="w-4 h-4 mr-1" /> Broadcast Center
          </Button>
        </div>
      </div>
    </>
  );
};

export default MarketingMap;
