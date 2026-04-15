import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Copy, Check, Users, Megaphone, Target, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";

interface MessagingBlock {
  label: string;
  text: string;
}

interface AudienceSegment {
  name: string;
  pillar: string;
  color: string;
  borderColor: string;
  elevator: string;
  valueProps: MessagingBlock[];
  taglines: string[];
  ctas: string[];
  doNots: string[];
}

const SEGMENTS: AudienceSegment[] = [
  {
    name: "Entrepreneurs & Agency Owners",
    pillar: "Focused Driven Coaching",
    color: "text-teal-500",
    borderColor: "border-teal-500/30",
    elevator: "We help entrepreneurs build systems that generate leads, close sales, and protect cash flow, so they can stop trading time for money and start scaling with clarity.",
    valueProps: [
      { label: "Speed to Revenue", text: "Launch funnels, campaigns, and automations in days, not months. Built for founders who move fast." },
      { label: "All-in-One Platform", text: "CRM, email, SMS, invoicing, compliance, and coaching tools in one system. No more duct-taping 10 apps together." },
      { label: "AI That Works For You", text: "AI writes your content, manages your reviews, schedules your posts, and nurtures your leads while you focus on delivery." },
      { label: "Compliance Built In", text: "HR policies, audit-ready documentation, and regulatory frameworks included. Stay protected as you grow." },
    ],
    taglines: [
      "Clarity for your calling. Systems for your mission.",
      "Stop guessing. Start growing.",
      "Your business deserves a system, not a hustle.",
      "From scattered to scalable.",
    ],
    ctas: [
      "Book a Clarity Call",
      "Start Your Free Audit",
      "See How It Works",
      "Get Your Growth Roadmap",
    ],
    doNots: [
      "Never promise overnight results or specific income figures",
      "Avoid corporate jargon. Write like you talk.",
      "Never use em-dashes or en-dashes in copy",
      "Don't position as 'cheap' or 'budget'. We invest in transformation.",
    ],
  },
  {
    name: "Pastors & Youth Leaders",
    pillar: "Sacred Greeks™",
    color: "text-amber-500",
    borderColor: "border-amber-500/30",
    elevator: "We equip pastors and youth leaders with frameworks to counsel members navigating Greek Life, bridging faith and fraternity with purpose and accountability.",
    valueProps: [
      { label: "P.R.O.O.F.™ Framework", text: "A structured approach to addressing the five primary objections to Greek Life membership through a faith-centered lens." },
      { label: "Ready-Made Resources", text: "Workbooks, audio guides, and coaching templates designed specifically for ministry leaders in Greek Life environments." },
      { label: "Community Support", text: "Join a network of pastors and advisors navigating the same conversations with their congregations and students." },
      { label: "Cultural Bridge", text: "Speak the language of both faith and fraternity. Meet members where they are without compromising values." },
    ],
    taglines: [
      "Bridge faith and fraternity with purpose.",
      "Lead with conviction. Counsel with clarity.",
      "Where ministry meets Greek Life.",
      "Equipping leaders for the conversations that matter.",
    ],
    ctas: [
      "Download the Starter Guide",
      "Join the Sacred Greeks Community",
      "Book a Ministry Strategy Call",
      "Get the P.R.O.O.F.™ Workbook",
    ],
    doNots: [
      "Never position Greek Life as inherently negative",
      "Avoid denominational bias. Stay broadly Christian.",
      "Never use em-dashes or en-dashes in copy",
      "Don't sound preachy or judgmental. Lead with empathy.",
    ],
  },
  {
    name: "Faith-based Leaders & Nonprofits",
    pillar: "Faith-based Leadership",
    color: "text-accent",
    borderColor: "border-accent/30",
    elevator: "We help faith leaders and ministry teams build sustainable organizations with modern tools, clear systems, and leadership frameworks rooted in service.",
    valueProps: [
      { label: "Leadership Development", text: "The I CAN'T to I WILL™ framework transforms limiting beliefs into actionable leadership habits." },
      { label: "Operational Excellence", text: "Workflow systems, team management, and financial tools designed for ministry and nonprofit contexts." },
      { label: "Digital Presence", text: "Websites, funnels, and content engines that amplify your message and attract the right supporters." },
      { label: "Stewardship Tools", text: "Budgeting, invoicing, and financial reporting built for organizations that answer to donors and boards." },
    ],
    taglines: [
      "Lead with conviction. Serve with excellence.",
      "Invest in transformation, not transactions.",
      "Your mission deserves modern tools.",
      "From vision to impact.",
    ],
    ctas: [
      "Start Your Leadership Assessment",
      "Book a Vision Strategy Session",
      "Explore the Coaching Network",
      "Get the Leadership Toolkit",
    ],
    doNots: [
      "Never reduce faith to a marketing angle",
      "Avoid prosperity gospel messaging",
      "Never use em-dashes or en-dashes in copy",
      "Don't oversimplify complex ministry challenges",
    ],
  },
];

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy} className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
      {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
    </button>
  );
}

export function MessagingPlaybook() {
  const [expandedSegment, setExpandedSegment] = useState<string | null>(SEGMENTS[0].name);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/20">
          <MessageSquare className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Messaging Playbook</h2>
          <p className="text-muted-foreground text-sm">Approved messaging, value propositions, and CTAs for each audience segment</p>
        </div>
      </div>

      {/* Universal Rules */}
      <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold">Universal Voice Rules</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {[
              "Plain language, short paragraphs, strong CTAs",
              "Human, natural, motivating tone. Never robotic.",
              "No em-dashes or en-dashes. Use commas or periods.",
              "Spell acronyms phonetically for TTS (e.g., 'Dee Oh Dee Dee' for DODD)",
              "Invest in transformation, not transactions",
              "Write like you talk. Avoid corporate jargon.",
            ].map((rule, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                <span className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                {rule}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Segment Accordions */}
      <div className="space-y-3">
        {SEGMENTS.map((segment) => {
          const isExpanded = expandedSegment === segment.name;
          return (
            <Card key={segment.name} className={`border ${segment.borderColor} transition-all`}>
              <CardContent className="p-0">
                {/* Accordion Header */}
                <button
                  onClick={() => setExpandedSegment(isExpanded ? null : segment.name)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/20 transition-colors rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <Users className={`w-5 h-5 ${segment.color}`} />
                    <div>
                      <h3 className="text-sm font-semibold">{segment.name}</h3>
                      <p className="text-[10px] text-muted-foreground">{segment.pillar}</p>
                    </div>
                  </div>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </button>

                {isExpanded && (
                  <div className="px-4 pb-5 space-y-5 animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* Elevator Pitch */}
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/30">
                      <div className="flex items-center justify-between mb-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Elevator Pitch</p>
                        <CopyButton text={segment.elevator} />
                      </div>
                      <p className="text-sm text-foreground leading-relaxed">{segment.elevator}</p>
                    </div>

                    {/* Value Propositions */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Target className={`w-3.5 h-3.5 ${segment.color}`} />
                        <p className="text-xs font-semibold">Value Propositions</p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {segment.valueProps.map((vp) => (
                          <div key={vp.label} className="p-3 rounded-lg border border-border/30 bg-background/50 space-y-1">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-medium text-foreground">{vp.label}</p>
                              <CopyButton text={vp.text} />
                            </div>
                            <p className="text-[11px] text-muted-foreground leading-relaxed">{vp.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Taglines & CTAs side by side */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Megaphone className={`w-3.5 h-3.5 ${segment.color}`} />
                          <p className="text-xs font-semibold">Approved Taglines</p>
                        </div>
                        <div className="space-y-1.5">
                          {segment.taglines.map((t) => (
                            <div key={t} className="flex items-center justify-between p-2 rounded-md bg-muted/20 border border-border/20">
                              <p className="text-xs text-foreground italic">"{t}"</p>
                              <CopyButton text={t} />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Target className={`w-3.5 h-3.5 ${segment.color}`} />
                          <p className="text-xs font-semibold">Approved CTAs</p>
                        </div>
                        <div className="space-y-1.5">
                          {segment.ctas.map((c) => (
                            <div key={c} className="flex items-center justify-between p-2 rounded-md bg-muted/20 border border-border/20">
                              <Badge variant="outline" className="text-[10px]">{c}</Badge>
                              <CopyButton text={c} />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Do Nots */}
                    <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-destructive mb-2">Messaging Guardrails</p>
                      <div className="space-y-1.5">
                        {segment.doNots.map((d, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                            <span className="text-destructive mt-0.5">✕</span>
                            {d}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default MessagingPlaybook;
