import { useState, useRef, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Printer, Loader2, Rocket, CheckCircle2, Circle, ArrowRight, RotateCcw, Link2, BarChart3, Mail, FlaskConical, Target, Globe, Users, Megaphone, Bot, Send, Sparkles, X, MessageCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";
import ReactMarkdown from "react-markdown";

interface StepField {
  key: string;
  label: string;
  type: "text" | "number" | "select" | "textarea";
  placeholder?: string;
  options?: string[];
  prefix?: string;
  suffix?: string;
}

interface ChecklistItem {
  id: string;
  label: string;
  description: string;
  adminLink?: string;
  linkLabel?: string;
  icon: any;
  fields?: StepField[];
}

interface Phase {
  id: string;
  name: string;
  color: string;
  items: ChecklistItem[];
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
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
      {
        id: "define-goal", label: "Define campaign goal & KPIs", description: "Set target: leads, conversions, revenue. Define what success looks like.", icon: Target,
        fields: [
          { key: "primary_goal", label: "Primary Goal", type: "select", options: ["Generate Leads", "Drive Conversions/Sales", "Increase Revenue", "Build Awareness", "Grow Email List", "Book Strategy Calls"] },
          { key: "target_leads", label: "Target Leads", type: "number", placeholder: "e.g. 100" },
          { key: "target_conversions", label: "Target Conversions", type: "number", placeholder: "e.g. 10" },
          { key: "target_revenue", label: "Target Revenue", type: "number", placeholder: "e.g. 5000", prefix: "$" },
          { key: "conversion_rate", label: "Expected Conversion Rate", type: "number", placeholder: "e.g. 5", suffix: "%" },
          { key: "success_criteria", label: "What does success look like?", type: "textarea", placeholder: "Describe your definition of a successful campaign..." },
        ],
      },
      {
        id: "utm-links", label: "Create UTM-tagged links", description: "Generate tracked URLs for each traffic channel (social, email, paid).", icon: Link2, adminLink: "/admin/utm-builder", linkLabel: "UTM Builder",
        fields: [
          { key: "traffic_channels", label: "Traffic Channels", type: "textarea", placeholder: "List channels: Facebook, Email, Google Ads, LinkedIn..." },
          { key: "primary_url", label: "Primary Landing URL", type: "text", placeholder: "https://..." },
        ],
      },
      {
        id: "landing-page", label: "Verify landing page / funnel is live", description: "Test the full funnel path: landing → checkout → upsell → thank you.", icon: Globe, adminLink: "/admin/funnels", linkLabel: "Manage Funnels",
        fields: [
          { key: "funnel_url", label: "Funnel URL", type: "text", placeholder: "https://..." },
          { key: "funnel_notes", label: "Testing Notes", type: "textarea", placeholder: "Note any issues found during testing..." },
        ],
      },
      { id: "seo-page", label: "Check SEO landing page (if applicable)", description: "Ensure meta tags, JSON-LD, and Open Graph are configured.", icon: Globe, adminLink: "/admin/seo-landing-pages", linkLabel: "SEO Pages" },
      { id: "social-proof", label: "Configure social proof widgets", description: "Set up testimonials, purchase notifications, and trust badges on funnel pages.", icon: Users, adminLink: "/admin/social-proof", linkLabel: "Social Proof" },
      {
        id: "email-template", label: "Select & customize email templates", description: "Choose templates for welcome, nurture, and follow-up emails.", icon: Mail, adminLink: "/admin/email-templates", linkLabel: "Email Templates",
        fields: [
          { key: "email_sequence_count", label: "Number of Emails in Sequence", type: "number", placeholder: "e.g. 5" },
          { key: "email_notes", label: "Email Strategy Notes", type: "textarea", placeholder: "Key messages, offers, timing..." },
        ],
      },
    ],
  },
  {
    id: "activation",
    name: "ACTIVATION & BROADCAST",
    color: "hsl(var(--accent))",
    items: [
      {
        id: "lifecycle-sequence", label: "Activate lifecycle email sequence", description: "Enable the trigger-based nurture sequence for this campaign's conversion event.", icon: Mail, adminLink: "/admin/lifecycle-campaigns", linkLabel: "Lifecycle Campaigns",
        fields: [
          { key: "trigger_event", label: "Trigger Event", type: "select", options: ["Scorecard Completed", "Webinar Registration", "Lead Magnet Download", "Purchase", "Custom"] },
          { key: "sequence_length", label: "Sequence Length (emails)", type: "number", placeholder: "e.g. 5" },
        ],
      },
      {
        id: "broadcast-email", label: "Send broadcast to existing contacts", description: "Create and send the announcement broadcast to your contact list.", icon: Megaphone, adminLink: "/admin/broadcasts", linkLabel: "Broadcast Center",
        fields: [
          { key: "broadcast_subject", label: "Email Subject Line", type: "text", placeholder: "Enter subject line..." },
          { key: "broadcast_segment", label: "Target Segment", type: "select", options: ["All Contacts", "Active Subscribers", "Past Customers", "Scorecard Completers", "Webinar Registrants"] },
        ],
      },
      {
        id: "ab-test", label: "Launch A/B test on key element", description: "Start a split test on the headline, CTA, or hero image.", icon: FlaskConical, adminLink: "/admin/ab-testing", linkLabel: "A/B Testing",
        fields: [
          { key: "test_element", label: "Element to Test", type: "select", options: ["Headline", "CTA Button", "Hero Image", "Email Subject", "Price Point"] },
          { key: "variant_a", label: "Variant A", type: "text", placeholder: "Control version..." },
          { key: "variant_b", label: "Variant B", type: "text", placeholder: "Test version..." },
        ],
      },
      { id: "retargeting", label: "Set up content retargeting segment", description: "Create a segment for visitors who engaged but didn't convert.", icon: Target, adminLink: "/admin/content-retargeting", linkLabel: "Retargeting" },
    ],
  },
  {
    id: "go-live",
    name: "GO LIVE",
    color: "hsl(120, 60%, 45%)",
    items: [
      {
        id: "post-social", label: "Publish social media posts with UTM links", description: "Post across LinkedIn, Facebook, Instagram with your tracked campaign URLs.", icon: Megaphone,
        fields: [
          { key: "social_platforms", label: "Platforms", type: "textarea", placeholder: "List platforms and post schedule..." },
          { key: "social_caption", label: "Primary Caption / Message", type: "textarea", placeholder: "Write your main social post..." },
        ],
      },
      {
        id: "paid-ads", label: "Launch paid ads (if applicable)", description: "Start Facebook/Google ad campaigns pointing to UTM-tagged landing pages.", icon: Megaphone,
        fields: [
          { key: "ad_budget", label: "Daily Ad Budget", type: "number", placeholder: "e.g. 50", prefix: "$" },
          { key: "ad_platforms", label: "Ad Platforms", type: "select", options: ["Facebook/Instagram", "Google Ads", "LinkedIn Ads", "YouTube", "Multiple"] },
          { key: "ad_audience", label: "Target Audience", type: "textarea", placeholder: "Describe your target audience..." },
        ],
      },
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
      {
        id: "optimize", label: "Optimize based on data", description: "Adjust headlines, CTAs, email timing, or ad targeting based on results.", icon: Target,
        fields: [
          { key: "optimization_notes", label: "Optimization Notes", type: "textarea", placeholder: "What changes will you make based on the data?" },
        ],
      },
      { id: "follow-up", label: "Send follow-up broadcast (Day 5-7)", description: "Re-engage non-converters with a value-add or deadline-driven email.", icon: Mail, adminLink: "/admin/broadcasts", linkLabel: "Broadcast Center" },
    ],
  },
];

const QUICK_PROMPTS = [
  { label: "Help me define my campaign goals", prompt: "I'm launching a new campaign but I'm not sure how to define my goals and KPIs. Help me set SMART goals for this campaign. What should I be measuring?" },
  { label: "What budget should I start with?", prompt: "What's a realistic starting budget for this campaign? How should I allocate it across channels?" },
  { label: "Write my ad copy", prompt: "Help me write the ad copy for this campaign. I need a headline, primary text, and CTA for Facebook/Instagram ads." },
  { label: "Plan my email sequence", prompt: "Help me plan the email nurture sequence for this campaign. What emails should I send, when, and what should each one say?" },
];

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/campaign-coach`;

const CampaignPlaybook = () => {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { checking, isAdmin } = useRequireAdmin();

  const [selectedTemplate, setSelectedTemplate] = useState("scorecard");
  const [campaignName, setCampaignName] = useState(CAMPAIGN_TEMPLATES.scorecard.name);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [launchDate, setLaunchDate] = useState("");
  const [expandedStep, setExpandedStep] = useState<string | null>(null);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [aiFillingStep, setAiFillingStep] = useState<string | null>(null);

  // AI Assistant state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const totalItems = PHASES.reduce((sum, p) => sum + p.items.length, 0);
  const completedItems = Object.values(checked).filter(Boolean).length;
  const progressPct = Math.round((completedItems / totalItems) * 100);

  // Find current step context
  const currentStepLabel = (() => {
    for (const phase of PHASES) {
      for (const item of phase.items) {
        if (!checked[item.id]) return item.label;
      }
    }
    return "All steps completed";
  })();

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const toggleItem = (id: string) => {
    setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExpand = (id: string) => {
    setExpandedStep(prev => prev === id ? null : id);
  };

  const updateField = (stepId: string, fieldKey: string, value: string) => {
    setFieldValues(prev => ({ ...prev, [`${stepId}.${fieldKey}`]: value }));
  };

  const getFieldValue = (stepId: string, fieldKey: string) => {
    return fieldValues[`${stepId}.${fieldKey}`] || "";
  };

  const resetChecklist = () => {
    setChecked({});
    setFieldValues({});
    setExpandedStep(null);
    toast({ title: "Checklist reset!" });
  };

  const handleTemplateChange = (value: string) => {
    setSelectedTemplate(value);
    setCampaignName(CAMPAIGN_TEMPLATES[value]?.name || "");
    setChecked({});
    setFieldValues({});
  };

  const handlePrint = () => {
    window.print();
  };

  const aiFillStep = async (item: ChecklistItem) => {
    if (!item.fields || aiFillingStep) return;
    setAiFillingStep(item.id);
    try {
      const currentValues = item.fields.map(f => `${f.label}: ${getFieldValue(item.id, f.key) || "(empty)"}`).join("\n");
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [
            { role: "user", content: `I need help filling in this campaign planning step: "${item.label}". My campaign is "${campaignName}" (${CAMPAIGN_TEMPLATES[selectedTemplate]?.description}).

Here are the fields I need to fill:
${item.fields.map(f => `- ${f.label} (${f.type}${f.options ? `, options: ${f.options.join(", ")}` : ""})`).join("\n")}

Current values:
${currentValues}

Please respond ONLY with a JSON object where keys are field keys and values are your suggestions. Field keys: ${item.fields.map(f => f.key).join(", ")}. For select fields, pick one of the available options exactly. For number fields, provide just the number. Keep text concise.` }
          ],
          campaignTemplate: CAMPAIGN_TEMPLATES[selectedTemplate]?.name,
          campaignName,
          currentStep: item.label,
        }),
      });

      if (!resp.ok) throw new Error("AI request failed");

      const reader = resp.body!.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
      }

      // Extract JSON from SSE stream
      let jsonStr = "";
      for (const line of fullText.split("\n")) {
        if (line.startsWith("data: ") && line.slice(6).trim() !== "[DONE]") {
          try {
            const parsed = JSON.parse(line.slice(6));
            jsonStr += parsed.choices?.[0]?.delta?.content || "";
          } catch { /* skip */ }
        }
      }

      // Try to parse the accumulated text as JSON
      const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const suggestions = JSON.parse(jsonMatch[0]);
        for (const field of item.fields) {
          if (suggestions[field.key] !== undefined) {
            updateField(item.id, field.key, String(suggestions[field.key]));
          }
        }
        toast({ title: "AI filled your answers!", description: "Review and adjust as needed." });
      } else {
        throw new Error("Could not parse AI response");
      }
    } catch (e: any) {
      console.error("AI fill error:", e);
      toast({ title: "AI Fill Error", description: "Try using the Help button instead.", variant: "destructive" });
    } finally {
      setAiFillingStep(null);
    }
  };

  const askAboutStep = (item: ChecklistItem) => {
    setChatOpen(true);
    const prompt = `I'm on this checklist step: "${item.label}". The description says: "${item.description}". I'm not sure how to do this — walk me through it step by step with specific examples for my ${CAMPAIGN_TEMPLATES[selectedTemplate]?.name || "campaign"}.`;
    sendMessage(prompt);
  };

  const sendMessage = async (messageText?: string) => {
    const text = messageText || chatInput.trim();
    if (!text || isStreaming) return;

    const userMsg: ChatMessage = { role: "user", content: text };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput("");
    setIsStreaming(true);

    let assistantSoFar = "";

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg],
          campaignTemplate: CAMPAIGN_TEMPLATES[selectedTemplate]?.name,
          campaignName,
          currentStep: currentStepLabel,
        }),
      });

      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${resp.status}`);
      }

      if (!resp.body) throw new Error("No response body");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";

      const upsertAssistant = (chunk: string) => {
        assistantSoFar += chunk;
        setChatMessages(prev => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant") {
            return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantSoFar } : m);
          }
          return [...prev, { role: "assistant", content: assistantSoFar }];
        });
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsertAssistant(content);
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Flush remaining
      if (textBuffer.trim()) {
        for (let raw of textBuffer.split("\n")) {
          if (!raw) continue;
          if (raw.endsWith("\r")) raw = raw.slice(0, -1);
          if (!raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) upsertAssistant(content);
          } catch { /* ignore */ }
        }
      }
    } catch (e: any) {
      console.error("Campaign coach error:", e);
      toast({ title: "AI Assistant Error", description: e.message, variant: "destructive" });
      setChatMessages(prev => {
        if (prev[prev.length - 1]?.role === "assistant") return prev;
        return [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }];
      });
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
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
            <Button variant="outline" onClick={() => setChatOpen(!chatOpen)} className="gap-2">
              <Bot className="w-4 h-4" />
              {chatOpen ? "Hide" : ""} AI Coach
            </Button>
            <Button variant="outline" onClick={resetChecklist}><RotateCcw className="w-4 h-4 mr-2" />Reset</Button>
            <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-2" />Print</Button>
          </div>
        </div>

        {/* AI Coach Panel */}
        {chatOpen && (
          <Card className="mb-6 no-print border-primary/30 overflow-hidden">
            <CardHeader className="pb-3 bg-gradient-to-r from-primary/10 to-secondary/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Campaign AI Coach</CardTitle>
                    <CardDescription className="text-xs">I'll help you plan each step — ask me anything about your campaign</CardDescription>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setChatOpen(false)} className="h-8 w-8">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {/* Quick prompts when no messages */}
              {chatMessages.length === 0 && (
                <div className="p-4 border-b border-border/50">
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Quick start — click one:</p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PROMPTS.map((qp) => (
                      <Button
                        key={qp.label}
                        variant="outline"
                        size="sm"
                        className="text-xs h-auto py-1.5 px-3"
                        onClick={() => sendMessage(qp.prompt)}
                      >
                        <Sparkles className="w-3 h-3 mr-1" />
                        {qp.label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat messages */}
              {chatMessages.length > 0 && (
                <div className="max-h-80 overflow-y-auto p-4 space-y-4">
                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
                      {msg.role === "assistant" && (
                        <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                          <Bot className="w-3.5 h-3.5 text-primary" />
                        </div>
                      )}
                      <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}>
                        {msg.role === "assistant" ? (
                          <div className="prose prose-sm dark:prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>
                        ) : (
                          <p>{msg.content}</p>
                        )}
                      </div>
                      {msg.role === "user" && (
                        <div className="w-7 h-7 rounded-full bg-secondary/20 flex items-center justify-center shrink-0 mt-0.5">
                          <MessageCircle className="w-3.5 h-3.5 text-secondary-foreground" />
                        </div>
                      )}
                    </div>
                  ))}
                  {isStreaming && chatMessages[chatMessages.length - 1]?.role !== "assistant" && (
                    <div className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <Bot className="w-3.5 h-3.5 text-primary animate-pulse" />
                      </div>
                      <div className="bg-muted rounded-lg px-3 py-2">
                        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
              )}

              {/* Input */}
              <div className="p-3 border-t border-border/50 flex gap-2">
                <Textarea
                  ref={textareaRef}
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about goals, budgets, ad copy, email sequences..."
                  className="min-h-[40px] max-h-[100px] resize-none text-sm"
                  rows={1}
                />
                <Button
                  size="icon"
                  onClick={() => sendMessage()}
                  disabled={!chatInput.trim() || isStreaming}
                  className="shrink-0 h-10 w-10"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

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
                  const isExpanded = expandedStep === item.id;
                  const hasFields = item.fields && item.fields.length > 0;
                  const isAiFilling = aiFillingStep === item.id;

                  return (
                    <div key={item.id} className="rounded-lg overflow-hidden">
                      <div
                        className={`checklist-item flex items-start gap-3 p-3 transition-colors ${isDone ? 'bg-primary/5 opacity-70' : 'hover:bg-muted/50'} ${isExpanded ? 'bg-muted/30' : ''}`}
                      >
                        <Checkbox
                          checked={isDone}
                          onCheckedChange={() => toggleItem(item.id)}
                          className="mt-0.5 cursor-pointer"
                        />
                        <Icon className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
                        <div
                          className="flex-1 min-w-0 cursor-pointer"
                          onClick={() => hasFields ? toggleExpand(item.id) : toggleItem(item.id)}
                        >
                          <p className={`font-medium text-sm ${isDone ? 'line-through text-muted-foreground' : ''}`}>
                            {item.label}
                            {hasFields && (
                              <span className="ml-2 text-xs text-muted-foreground font-normal">
                                {isExpanded ? "▾" : "▸"} {isExpanded ? "collapse" : "fill in details"}
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">{item.description}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0 no-print">
                          {hasFields && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs gap-1 text-accent-foreground hover:text-accent-foreground"
                              disabled={isAiFilling}
                              onClick={(e) => { e.stopPropagation(); setExpandedStep(item.id); aiFillStep(item); }}
                            >
                              {isAiFilling ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                              AI Fill
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs gap-1 text-primary hover:text-primary"
                            onClick={(e) => { e.stopPropagation(); askAboutStep(item); }}
                          >
                            <Sparkles className="w-3 h-3" />
                            Help
                          </Button>
                          {item.adminLink && (
                            <a
                              href={item.adminLink}
                              onClick={e => e.stopPropagation()}
                              className="flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                            >
                              {item.linkLabel} <ArrowRight className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Expandable fields */}
                      {isExpanded && hasFields && (
                        <div className="px-4 pb-4 pt-2 ml-10 border-l-2 border-primary/20 space-y-3 bg-muted/10">
                          {item.fields!.map(field => (
                            <div key={field.key}>
                              <Label className="text-xs font-medium mb-1 block">{field.label}</Label>
                              {field.type === "select" ? (
                                <Select
                                  value={getFieldValue(item.id, field.key)}
                                  onValueChange={v => updateField(item.id, field.key, v)}
                                >
                                  <SelectTrigger className="h-9 text-sm">
                                    <SelectValue placeholder={`Select ${field.label.toLowerCase()}...`} />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {field.options?.map(opt => (
                                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : field.type === "textarea" ? (
                                <Textarea
                                  value={getFieldValue(item.id, field.key)}
                                  onChange={e => updateField(item.id, field.key, e.target.value)}
                                  placeholder={field.placeholder}
                                  className="text-sm min-h-[60px]"
                                  rows={2}
                                />
                              ) : field.type === "number" ? (
                                <div className="flex items-center gap-1">
                                  {field.prefix && <span className="text-sm text-muted-foreground font-medium">{field.prefix}</span>}
                                  <Input
                                    type="number"
                                    value={getFieldValue(item.id, field.key)}
                                    onChange={e => updateField(item.id, field.key, e.target.value)}
                                    placeholder={field.placeholder}
                                    className="h-9 text-sm"
                                  />
                                  {field.suffix && <span className="text-sm text-muted-foreground font-medium">{field.suffix}</span>}
                                </div>
                              ) : (
                                <Input
                                  value={getFieldValue(item.id, field.key)}
                                  onChange={e => updateField(item.id, field.key, e.target.value)}
                                  placeholder={field.placeholder}
                                  className="h-9 text-sm"
                                />
                              )}
                            </div>
                          ))}
                        </div>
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
