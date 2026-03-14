import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Loader2, Mail, Eye, Code, Palette } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

interface EmailTemplate {
  id: string;
  name: string;
  category: string;
  subject: string;
  description: string;
  html: string;
}

const BRAND = {
  primary: "#D4A017",
  dark: "#1a1a1a",
  bg: "#f9f7f4",
  text: "#333333",
  muted: "#666666",
};

const makeTemplate = (subject: string, bodyContent: string) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<style>body{margin:0;padding:0;background:${BRAND.bg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
.container{max-width:600px;margin:0 auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);}
.header{background:${BRAND.dark};padding:32px 24px;text-align:center;}
.header h1{color:${BRAND.primary};font-size:24px;margin:0;letter-spacing:1px;}
.header p{color:#aaa;font-size:12px;margin:8px 0 0;}
.body{padding:32px 24px;color:${BRAND.text};line-height:1.6;}
.body h2{color:${BRAND.dark};font-size:20px;margin:0 0 16px;}
.body p{margin:0 0 16px;font-size:15px;}
.cta{display:inline-block;background:${BRAND.primary};color:#fff;text-decoration:none;padding:14px 32px;border-radius:6px;font-weight:700;font-size:15px;margin:16px 0;}
.footer{background:${BRAND.bg};padding:24px;text-align:center;font-size:12px;color:${BRAND.muted};}
.divider{height:3px;background:linear-gradient(90deg,${BRAND.primary},transparent);margin:0 24px;}
</style></head><body>
<div class="container">
<div class="header"><h1>COACH LYMAN</h1><p>Leadership & Compliance Excellence</p></div>
<div class="divider"></div>
<div class="body">${bodyContent}</div>
<div class="footer">
<p>© {{year}} Coach Lyman. All rights reserved.</p>
<p><a href="{{unsubscribe_url}}" style="color:${BRAND.muted};">Unsubscribe</a> | <a href="https://coachlyman.com" style="color:${BRAND.muted};">Website</a></p>
</div></div></body></html>`;

const TEMPLATES: EmailTemplate[] = [
  {
    id: "welcome",
    name: "Welcome Email",
    category: "onboarding",
    subject: "Welcome to Coach Lyman — Your Leadership Journey Starts Now",
    description: "Sent immediately after signup. Sets expectations and provides first steps.",
    html: makeTemplate("Welcome", `<h2>Welcome, {{name}} 👋</h2>
<p>You've just taken the first step toward transforming your leadership and your organization. I'm honored to walk this journey with you.</p>
<p>Here's what you can expect:</p>
<ul><li>Weekly leadership insights delivered to your inbox</li><li>Access to our free compliance resources</li><li>Exclusive invitations to live coaching sessions</li></ul>
<p>Your first action: Complete your leadership profile to get personalized recommendations.</p>
<a href="https://coachlyman.com/network/profile" class="cta">Complete Your Profile →</a>
<p>Grace & Growth,<br><strong>Coach Lyman</strong></p>`),
  },
  {
    id: "assessment-results",
    name: "Assessment Results",
    category: "engagement",
    subject: "Your Compliance Scorecard Results Are Ready",
    description: "Sent after completing the compliance scorecard assessment.",
    html: makeTemplate("Results Ready", `<h2>Your Results Are In, {{name}}</h2>
<p>You scored <strong>{{score}}/60</strong> on the DODD Compliance Scorecard, placing you in the <strong>{{risk_level}}</strong> risk category.</p>
<p>Here's what this means for your organization and the specific steps to improve your compliance posture:</p>
<a href="https://coachlyman.com/compliance-accelerator" class="cta">View Full Analysis →</a>
<p>Want personalized guidance? Book a free 15-minute strategy call.</p>
<a href="https://coachlyman.com/strategy-call" style="color:${BRAND.primary};font-weight:700;">Schedule Strategy Call →</a>`),
  },
  {
    id: "purchase-confirmation",
    name: "Purchase Confirmation",
    category: "transactional",
    subject: "Your Purchase Is Confirmed — Here's What's Next",
    description: "Sent after a successful funnel purchase with delivery instructions.",
    html: makeTemplate("Purchase Confirmed", `<h2>Thank You, {{name}}! 🎉</h2>
<p>Your purchase of <strong>{{product_name}}</strong> has been confirmed.</p>
<div style="background:${BRAND.bg};border-radius:8px;padding:20px;margin:16px 0;">
<p style="margin:0;font-size:14px;color:${BRAND.muted};">Order Details</p>
<p style="margin:8px 0 0;font-weight:700;">{{product_name}}</p>
<p style="margin:4px 0 0;font-size:14px;color:${BRAND.muted};">Amount: $` + `{{amount}}</p>
</div>
<p>Access your purchase immediately:</p>
<a href="{{delivery_url}}" class="cta">Access Now →</a>
<p>Need help? Reply to this email — I read every message personally.</p>`),
  },
  {
    id: "webinar-reminder",
    name: "Webinar Reminder",
    category: "engagement",
    subject: "🔴 LIVE in 1 Hour — Don't Miss This",
    description: "Sent 1 hour before a scheduled webinar or live event.",
    html: makeTemplate("Starting Soon", `<h2>We're Going LIVE in 1 Hour!</h2>
<p>{{name}}, the <strong>{{event_name}}</strong> webinar starts at <strong>{{event_time}}</strong>.</p>
<p>In this session, you'll discover:</p>
<ul><li>The 5 compliance systems every DODD provider needs</li><li>How to pass your next audit with confidence</li><li>The leadership framework that transforms organizations</li></ul>
<a href="{{webinar_url}}" class="cta">Join the Webinar →</a>
<p style="font-size:13px;color:${BRAND.muted};">Can't make it? A replay will be available for 48 hours.</p>`),
  },
  {
    id: "nurture-value",
    name: "Value Nurture",
    category: "lifecycle",
    subject: "The #1 Mistake DODD Providers Make (And How to Fix It)",
    description: "Mid-sequence value email that educates and builds trust before a pitch.",
    html: makeTemplate("Quick Insight", `<h2>The Costly Mistake Most Providers Make</h2>
<p>{{name}}, after 30+ years of coaching agency leaders, I've seen the same pattern destroy promising organizations:</p>
<p><strong>They build compliance systems reactively instead of proactively.</strong></p>
<p>Here's the truth: Every audit finding, every citation, every sleepless night before a review — it's all preventable with the right framework.</p>
<p>I put together a free resource that shows you exactly how:</p>
<a href="https://coachlyman.com/free-guide" class="cta">Get the Free Guide →</a>
<p>Tomorrow, I'll share the 3-step framework our top-performing agencies use. Watch for it.</p>
<p>Grace & Growth,<br><strong>Coach Lyman</strong></p>`),
  },
  {
    id: "re-engagement",
    name: "Re-engagement",
    category: "lifecycle",
    subject: "We Miss You, {{name}} — Here's Something Special",
    description: "Win-back email for inactive subscribers with a special offer.",
    html: makeTemplate("Come Back", `<h2>It's Been a While, {{name}}</h2>
<p>I noticed you haven't been around lately, and I wanted to reach out personally.</p>
<p>A lot has changed since we last connected:</p>
<ul><li>✅ New compliance training modules added</li><li>✅ Updated DODD audit preparation framework</li><li>✅ Free leadership assessment tool launched</li></ul>
<p>As a thank you for being part of our community, here's an exclusive offer:</p>
<div style="background:${BRAND.dark};color:#fff;border-radius:8px;padding:24px;text-align:center;margin:16px 0;">
<p style="font-size:14px;margin:0;color:${BRAND.primary};">EXCLUSIVE OFFER</p>
<p style="font-size:24px;font-weight:700;margin:8px 0;">20% Off Any Course</p>
<p style="font-size:14px;margin:0;color:#aaa;">Use code: WELCOME20</p>
</div>
<a href="https://coachlyman.com/training" class="cta">Explore Courses →</a>`),
  },
];

const CATEGORIES = ["all", "onboarding", "engagement", "transactional", "lifecycle"];

const EmailTemplateLibrary = () => {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { checking, isAdmin } = useRequireAdmin();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"preview" | "code">("preview");

  const filtered = selectedCategory === "all" ? TEMPLATES : TEMPLATES.filter(t => t.category === selectedCategory);
  const previewTemplate = TEMPLATES.find(t => t.id === previewId);

  const copyHtml = (html: string) => {
    navigator.clipboard.writeText(html);
    toast({ title: "HTML copied to clipboard!" });
  };

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Email Templates | Admin</title></Helmet>
      {isMobile && <Header />}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Palette className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Email Template Library</h1>
            <p className="text-muted-foreground">Pre-built branded HTML templates for broadcasts & lifecycle campaigns</p>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {CATEGORIES.map(cat => (
            <Button key={cat} size="sm" variant={selectedCategory === cat ? "default" : "outline"} onClick={() => setSelectedCategory(cat)} className="capitalize">
              {cat}
            </Button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Template List */}
          <div className="space-y-3">
            {filtered.map(t => (
              <Card key={t.id} className={`cursor-pointer transition-colors ${previewId === t.id ? 'border-primary' : ''}`} onClick={() => setPreviewId(t.id)}>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{t.name}</h3>
                    <Badge variant="outline" className="text-xs capitalize">{t.category}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{t.description}</p>
                  <p className="text-xs font-mono text-muted-foreground">Subject: {t.subject}</p>
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); setPreviewId(t.id); setViewMode("preview"); }}><Eye className="w-3 h-3 mr-1" />Preview</Button>
                    <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); copyHtml(t.html); }}><Copy className="w-3 h-3 mr-1" />Copy HTML</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Preview Panel */}
          <div className="sticky top-8">
            {previewTemplate ? (
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{previewTemplate.name}</CardTitle>
                    <div className="flex gap-1">
                      <Button size="sm" variant={viewMode === "preview" ? "default" : "ghost"} onClick={() => setViewMode("preview")}><Eye className="w-3 h-3" /></Button>
                      <Button size="sm" variant={viewMode === "code" ? "default" : "ghost"} onClick={() => setViewMode("code")}><Code className="w-3 h-3" /></Button>
                    </div>
                  </div>
                  <CardDescription>Subject: {previewTemplate.subject}</CardDescription>
                </CardHeader>
                <CardContent>
                  {viewMode === "preview" ? (
                    <div className="border rounded-lg overflow-hidden">
                      <iframe
                        srcDoc={previewTemplate.html.replace(/\{\{name\}\}/g, "Sarah").replace(/\{\{year\}\}/g, "2026").replace(/\{\{score\}\}/g, "42").replace(/\{\{risk_level\}\}/g, "Medium").replace(/\{\{product_name\}\}/g, "DODD Compliance Guide").replace(/\{\{amount\}\}/g, "47").replace(/\{\{event_name\}\}/g, "Compliance Masterclass").replace(/\{\{event_time\}\}/g, "2:00 PM EST")}
                        className="w-full h-[500px] border-0"
                        title="Email Preview"
                      />
                    </div>
                  ) : (
                    <div className="bg-muted rounded-lg p-3 max-h-[500px] overflow-auto">
                      <pre className="text-xs whitespace-pre-wrap font-mono">{previewTemplate.html}</pre>
                    </div>
                  )}
                  <Button className="w-full mt-4" onClick={() => copyHtml(previewTemplate.html)}>
                    <Copy className="w-4 h-4 mr-2" /> Copy HTML Template
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-20 text-center text-muted-foreground">
                  <Mail className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p>Select a template to preview</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailTemplateLibrary;
