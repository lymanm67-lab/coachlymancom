import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import {
  CheckCircle, DollarSign, Users, TrendingUp, Percent, ArrowRight, ArrowLeft,
  Zap, Shield, Star, Globe2, Megaphone, Heart, Crown, Handshake, UserPlus,
} from "lucide-react";

// ── Lane data ──
const LANES = [
  {
    value: "affiliate" as const,
    label: "Affiliate",
    icon: Megaphone,
    desc: "Content creators, bloggers, podcasters, list owners, and online promoters who share links and promo materials.",
    color: "text-blue-500",
    bg: "bg-blue-500/10 border-blue-500/20",
  },
  {
    value: "referral_partner" as const,
    label: "Referral Partner",
    icon: Handshake,
    desc: "Consultants, agencies, coaches, and strategic partners who send warm leads, booked calls, or closed business.",
    color: "text-primary",
    bg: "bg-primary/10 border-primary/20",
  },
  {
    value: "ambassador" as const,
    label: "Ambassador",
    icon: Heart,
    desc: "Customers, fans, students, clients, and brand advocates who want a simpler referral experience.",
    color: "text-green-500",
    bg: "bg-green-500/10 border-green-500/20",
  },
  {
    value: "strategic" as const,
    label: "Strategic Partner",
    icon: Crown,
    desc: "Invite-only. High-value or JV partners with custom terms. Request consideration below.",
    color: "text-amber-500",
    bg: "bg-amber-500/10 border-amber-500/20",
  },
];

const COMMISSION_EXAMPLES = [
  { offer: "Digital Products & Courses", rate: "25–40%", type: "One-time" },
  { offer: "Apps & Subscriptions", rate: "20–35%", type: "Recurring" },
  { offer: "Booked & Attended Appointments", rate: "$25–$100", type: "Flat bounty" },
  { offer: "Coaching & Consulting", rate: "10–15%", type: "Collected revenue" },
  { offer: "Books & Low-Margin", rate: "15%", type: "One-time" },
  { offer: "High-Ticket Offers", rate: "10%", type: "Rev share" },
];

const BENEFITS = [
  { icon: Percent, title: "Competitive Commissions", desc: "Earn up to 40% on digital products and recurring on subscriptions" },
  { icon: DollarSign, title: "Automated Payouts", desc: "Stripe Connect for direct bank deposits — no chasing invoices" },
  { icon: TrendingUp, title: "Tier Progression", desc: "Start as Starter, unlock Growth, Elite, and Strategic tiers with better terms" },
  { icon: Shield, title: "Full Transparency", desc: "Real-time dashboard with clicks, conversions, earnings, and payout history" },
  { icon: Star, title: "Promotional Assets", desc: "Branded banners, swipe copy, email templates, and custom landing pages" },
  { icon: Zap, title: "Fast Approval", desc: "Apply in minutes — most partners approved within 48 hours" },
];

const CHANNELS = [
  "Blog / Website", "Email List", "YouTube", "Instagram", "TikTok", "Twitter/X",
  "LinkedIn", "Facebook", "Podcast", "Community / Group", "Events / Webinars", "Other",
];

type Step = 1 | 2 | 3 | 4 | 5;

interface FormData {
  // Basic
  first_name: string;
  last_name: string;
  email: string;
  business_name: string;
  website_url: string;
  social_profiles: Record<string, string>;
  country: string;
  timezone: string;
  phone: string;
  // Audience
  audience_description: string;
  niche_or_market: string;
  estimated_email_list_size: string;
  estimated_website_traffic: string;
  estimated_social_reach: string;
  main_channels_used: string[];
  communities_managed: string;
  // Promotion
  promotion_plan: string;
  offers_to_promote: string[];
  has_affiliate_experience: boolean;
  past_campaign_examples: string;
  preferred_lane: "affiliate" | "referral_partner" | "ambassador" | "strategic";
  // Compliance
  tax_status: string;
  payment_method_preference: string;
  agreed_to_terms: boolean;
  agreed_to_disclosure: boolean;
  agreed_to_prohibited_methods: boolean;
  agreed_to_claims_policy: boolean;
}

const INITIAL_FORM: FormData = {
  first_name: "", last_name: "", email: "", business_name: "", website_url: "",
  social_profiles: {}, country: "", timezone: "", phone: "",
  audience_description: "", niche_or_market: "", estimated_email_list_size: "",
  estimated_website_traffic: "", estimated_social_reach: "", main_channels_used: [],
  communities_managed: "",
  promotion_plan: "", offers_to_promote: [], has_affiliate_experience: false,
  past_campaign_examples: "", preferred_lane: "affiliate",
  tax_status: "", payment_method_preference: "stripe_connect",
  agreed_to_terms: false, agreed_to_disclosure: false,
  agreed_to_prohibited_methods: false, agreed_to_claims_policy: false,
};

const STEP_LABELS = ["Choose Your Lane", "Basic Information", "Your Audience", "Promotion Plan", "Agreements & Submit"];

export default function AffiliateSignup() {
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [applicationId, setApplicationId] = useState("");

  const update = <K extends keyof FormData>(key: K, val: FormData[K]) =>
    setForm(f => ({ ...f, [key]: val }));

  const toggleChannel = (ch: string) =>
    setForm(f => ({
      ...f,
      main_channels_used: f.main_channels_used.includes(ch)
        ? f.main_channels_used.filter(c => c !== ch)
        : [...f.main_channels_used, ch],
    }));

  const canProceed = (): boolean => {
    if (step === 1) return !!form.preferred_lane;
    if (step === 2) return !!form.first_name && !!form.last_name && !!form.email;
    if (step === 3) return !!form.audience_description;
    if (step === 4) return !!form.promotion_plan;
    if (step === 5) return form.agreed_to_terms && form.agreed_to_disclosure && form.agreed_to_prohibited_methods && form.agreed_to_claims_policy;
    return false;
  };

  const handleSubmit = async () => {
    if (!canProceed()) { toast.error("Please complete all required fields"); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.from("affiliate_applications" as any).insert({
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        business_name: form.business_name || null,
        website_url: form.website_url || null,
        social_profiles: form.social_profiles,
        country: form.country || null,
        timezone: form.timezone || null,
        phone: form.phone || null,
        audience_description: form.audience_description || null,
        niche_or_market: form.niche_or_market || null,
        estimated_email_list_size: form.estimated_email_list_size || null,
        estimated_website_traffic: form.estimated_website_traffic || null,
        estimated_social_reach: form.estimated_social_reach || null,
        main_channels_used: form.main_channels_used,
        communities_managed: form.communities_managed || null,
        promotion_plan: form.promotion_plan || null,
        offers_to_promote: form.offers_to_promote,
        has_affiliate_experience: form.has_affiliate_experience,
        past_campaign_examples: form.past_campaign_examples || null,
        preferred_lane: form.preferred_lane,
        tax_status: form.tax_status || null,
        payment_method_preference: form.payment_method_preference,
        agreed_to_terms: form.agreed_to_terms,
        agreed_to_disclosure: form.agreed_to_disclosure,
        agreed_to_prohibited_methods: form.agreed_to_prohibited_methods,
        agreed_to_claims_policy: form.agreed_to_claims_policy,
        status: "submitted",
      } as any).select("id").single();
      if (error) throw error;
      setApplicationId((data as any)?.id || "");
      setSuccess(true);
      toast.success("Application submitted successfully!");
    } catch (err: any) {
      toast.error(err.message || "Submission failed");
    }
    setLoading(false);
  };

  const progressPct = (step / 5) * 100;

  return (
    <>
      <Helmet>
        <title>Partner Program | Coach Lyman — Affiliate Growth System</title>
        <meta name="description" content="Join the Coach Lyman Affiliate Growth System. Choose your lane — Affiliate, Referral Partner, Ambassador, or Strategic — and earn competitive commissions promoting leadership, coaching, and compliance products." />
      </Helmet>
      <Header />
      <div className="min-h-screen bg-background">
        {/* Hero */}
        <section className="relative py-20 px-4 overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
          <div className="absolute inset-0" style={{ background: "var(--gradient-radial-glow)" }} />
          <div className="relative max-w-4xl mx-auto text-center">
            <Badge className="mb-4 bg-primary/20 text-primary border-primary/30">Affiliate Growth System</Badge>
            <h1 className="text-4xl md:text-6xl font-bold font-display mb-4 text-white">
              Partner With Us. <span className="text-primary">Grow Together.</span>
            </h1>
            <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto">
              Choose your lane — Affiliate, Referral Partner, Ambassador, or Strategic — and earn competitive commissions across our entire product ecosystem.
            </p>
          </div>
        </section>

        {/* Benefits */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold font-display text-center mb-10">Why Partners Choose Us</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {BENEFITS.map(b => (
                <Card key={b.title} className="border-border/50 hover:shadow-[var(--shadow-md)] transition-shadow">
                  <CardContent className="pt-6 flex gap-4">
                    <div className="shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <b.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold mb-1">{b.title}</h3>
                      <p className="text-sm text-muted-foreground">{b.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Commission Table */}
        <section className="py-14 px-4" style={{ background: "var(--gradient-warm)" }}>
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold font-display text-center mb-8">Commission Structure</h2>
            <div className="space-y-2">
              {COMMISSION_EXAMPLES.map(c => (
                <div key={c.offer} className="flex items-center justify-between p-4 bg-card rounded-lg border border-border">
                  <div>
                    <p className="font-semibold text-sm">{c.offer}</p>
                    <p className="text-xs text-muted-foreground">{c.type}</p>
                  </div>
                  <Badge variant="default" className="text-base px-3 py-1">{c.rate}</Badge>
                </div>
              ))}
            </div>
            <p className="text-xs text-center text-muted-foreground mt-4">
              Exact rates depend on your lane, tier, and offer type. Higher tiers unlock higher rates and bonuses.
            </p>
          </div>
        </section>

        {/* Application Form */}
        <section className="py-20 px-4" id="apply">
          <div className="max-w-2xl mx-auto">
            {success ? (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="border-green-500/30">
                  <CardContent className="pt-8 pb-8 text-center space-y-4">
                    <CheckCircle className="h-16 w-16 mx-auto text-green-500" />
                    <h2 className="text-2xl font-bold font-display">Application Submitted!</h2>
                    <p className="text-muted-foreground max-w-md mx-auto">
                      Thank you for applying to our Affiliate Growth System. Our team will review your application and respond within 48 hours.
                    </p>
                    <div className="bg-muted rounded-lg p-4">
                      <p className="text-sm text-muted-foreground">Application lane</p>
                      <p className="font-bold text-primary capitalize">{form.preferred_lane.replace("_", " ")}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      We'll email <strong>{form.email}</strong> once your application is reviewed.
                    </p>
                    <Button onClick={() => window.location.href = "/"}>Return Home</Button>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <CardTitle className="font-display">Apply to Partner Program</CardTitle>
                    <span className="text-sm text-muted-foreground">Step {step} of 5</span>
                  </div>
                  <Progress value={progressPct} className="h-2" />
                  <CardDescription className="mt-2">{STEP_LABELS[step - 1]}</CardDescription>
                </CardHeader>
                <CardContent>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      {step === 1 && (
                        <div className="space-y-4">
                          <p className="text-sm text-muted-foreground">Which best describes how you'd like to partner with us?</p>
                          <div className="grid grid-cols-1 gap-3">
                            {LANES.map(lane => (
                              <button
                                key={lane.value}
                                type="button"
                                className={`text-left p-4 rounded-lg border-2 transition-all ${
                                  form.preferred_lane === lane.value
                                    ? `${lane.bg} border-current shadow-sm`
                                    : "border-border hover:border-muted-foreground/30"
                                }`}
                                onClick={() => update("preferred_lane", lane.value)}
                              >
                                <div className="flex items-start gap-3">
                                  <lane.icon className={`h-5 w-5 mt-0.5 ${lane.color}`} />
                                  <div>
                                    <p className="font-bold text-sm">{lane.label}</p>
                                    <p className="text-xs text-muted-foreground mt-1">{lane.desc}</p>
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {step === 2 && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>First Name *</Label>
                              <Input value={form.first_name} onChange={e => update("first_name", e.target.value)} placeholder="Jane" />
                            </div>
                            <div>
                              <Label>Last Name *</Label>
                              <Input value={form.last_name} onChange={e => update("last_name", e.target.value)} placeholder="Smith" />
                            </div>
                          </div>
                          <div>
                            <Label>Email *</Label>
                            <Input type="email" value={form.email} onChange={e => update("email", e.target.value)} placeholder="you@company.com" />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Business / Company</Label>
                              <Input value={form.business_name} onChange={e => update("business_name", e.target.value)} placeholder="Optional" />
                            </div>
                            <div>
                              <Label>Website</Label>
                              <Input value={form.website_url} onChange={e => update("website_url", e.target.value)} placeholder="https://" />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Phone</Label>
                              <Input value={form.phone} onChange={e => update("phone", e.target.value)} placeholder="Optional" />
                            </div>
                            <div>
                              <Label>Country</Label>
                              <Input value={form.country} onChange={e => update("country", e.target.value)} placeholder="e.g. United States" />
                            </div>
                          </div>
                          <div>
                            <Label>Social Profiles</Label>
                            <div className="grid grid-cols-2 gap-2 mt-1">
                              {["LinkedIn", "Instagram", "Twitter/X", "YouTube"].map(platform => (
                                <Input
                                  key={platform}
                                  placeholder={`${platform} URL`}
                                  value={form.social_profiles[platform] || ""}
                                  onChange={e => update("social_profiles", { ...form.social_profiles, [platform]: e.target.value })}
                                  className="text-sm"
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {step === 3 && (
                        <div className="space-y-4">
                          <div>
                            <Label>Describe your audience *</Label>
                            <Textarea
                              value={form.audience_description}
                              onChange={e => update("audience_description", e.target.value)}
                              placeholder="Who do you serve? What problems do you solve for them?"
                              rows={3}
                            />
                          </div>
                          <div>
                            <Label>Niche / Market</Label>
                            <Input value={form.niche_or_market} onChange={e => update("niche_or_market", e.target.value)} placeholder="e.g. Leadership coaching, HR compliance, Faith-based orgs" />
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <div>
                              <Label className="text-xs">Email List Size</Label>
                              <Select value={form.estimated_email_list_size} onValueChange={v => update("estimated_email_list_size", v)}>
                                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                                <SelectContent>
                                  {["0–500", "500–2,000", "2,000–10,000", "10,000–50,000", "50,000+"].map(v => (
                                    <SelectItem key={v} value={v}>{v}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-xs">Monthly Traffic</Label>
                              <Select value={form.estimated_website_traffic} onValueChange={v => update("estimated_website_traffic", v)}>
                                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                                <SelectContent>
                                  {["< 1,000", "1,000–10,000", "10,000–50,000", "50,000–100,000", "100,000+"].map(v => (
                                    <SelectItem key={v} value={v}>{v}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-xs">Social Reach</Label>
                              <Select value={form.estimated_social_reach} onValueChange={v => update("estimated_social_reach", v)}>
                                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                                <SelectContent>
                                  {["< 1,000", "1,000–10,000", "10,000–50,000", "50,000–100,000", "100,000+"].map(v => (
                                    <SelectItem key={v} value={v}>{v}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <Label className="mb-2 block">Main Channels Used</Label>
                            <div className="flex flex-wrap gap-2">
                              {CHANNELS.map(ch => (
                                <button
                                  key={ch}
                                  type="button"
                                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                                    form.main_channels_used.includes(ch)
                                      ? "bg-primary text-primary-foreground border-primary"
                                      : "border-border hover:border-muted-foreground/40"
                                  }`}
                                  onClick={() => toggleChannel(ch)}
                                >
                                  {ch}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div>
                            <Label>Communities, events, groups managed</Label>
                            <Textarea
                              value={form.communities_managed}
                              onChange={e => update("communities_managed", e.target.value)}
                              placeholder="Optional — Facebook groups, Slack communities, webinars you host, etc."
                              rows={2}
                            />
                          </div>
                        </div>
                      )}

                      {step === 4 && (
                        <div className="space-y-4">
                          <div>
                            <Label>How do you plan to promote our brand? *</Label>
                            <Textarea
                              value={form.promotion_plan}
                              onChange={e => update("promotion_plan", e.target.value)}
                              placeholder="Describe your promotional strategy — social posts, email sequences, blog reviews, podcast mentions, community sharing, etc."
                              rows={4}
                            />
                          </div>
                          <div>
                            <Label>Have you promoted affiliate offers before?</Label>
                            <div className="flex gap-4 mt-1">
                              <button
                                type="button"
                                className={`px-4 py-2 rounded-lg border text-sm ${form.has_affiliate_experience ? "bg-primary text-primary-foreground border-primary" : "border-border"}`}
                                onClick={() => update("has_affiliate_experience", true)}
                              >Yes</button>
                              <button
                                type="button"
                                className={`px-4 py-2 rounded-lg border text-sm ${!form.has_affiliate_experience ? "bg-muted border-muted-foreground/20" : "border-border"}`}
                                onClick={() => update("has_affiliate_experience", false)}
                              >No / First time</button>
                            </div>
                          </div>
                          {form.has_affiliate_experience && (
                            <div>
                              <Label>Examples of past campaigns</Label>
                              <Textarea
                                value={form.past_campaign_examples}
                                onChange={e => update("past_campaign_examples", e.target.value)}
                                placeholder="Links or descriptions of past affiliate content you've created"
                                rows={3}
                              />
                            </div>
                          )}
                          <div>
                            <Label>Tax Status</Label>
                            <Select value={form.tax_status} onValueChange={v => update("tax_status", v)}>
                              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="us_individual">US Individual</SelectItem>
                                <SelectItem value="us_business">US Business Entity</SelectItem>
                                <SelectItem value="international">International</SelectItem>
                                <SelectItem value="pending">I'll provide later</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}

                      {step === 5 && (
                        <div className="space-y-5">
                          <div className="p-4 rounded-lg border border-border bg-muted/30 space-y-4">
                            <h3 className="font-bold text-sm">Partner Agreements</h3>
                            {[
                              { key: "agreed_to_terms" as const, label: "I agree to the Affiliate Program Terms & Conditions" },
                              { key: "agreed_to_disclosure" as const, label: "I agree to clearly disclose affiliate relationships per FTC guidelines" },
                              { key: "agreed_to_prohibited_methods" as const, label: "I agree not to use prohibited promotional methods (spam, misleading ads, trademark bidding, cookie stuffing)" },
                              { key: "agreed_to_claims_policy" as const, label: "I agree not to make income claims or unapproved testimonials on behalf of the brand" },
                            ].map(item => (
                              <div key={item.key} className="flex items-start gap-3">
                                <Checkbox
                                  id={item.key}
                                  checked={form[item.key]}
                                  onCheckedChange={v => update(item.key, v === true)}
                                />
                                <label htmlFor={item.key} className="text-sm leading-snug cursor-pointer">{item.label}</label>
                              </div>
                            ))}
                          </div>

                          <div className="p-4 rounded-lg border border-primary/20 bg-primary/5">
                            <h3 className="font-bold text-sm mb-2">Application Summary</h3>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div><span className="text-muted-foreground">Name:</span> {form.first_name} {form.last_name}</div>
                              <div><span className="text-muted-foreground">Email:</span> {form.email}</div>
                              <div><span className="text-muted-foreground">Lane:</span> <span className="capitalize">{form.preferred_lane.replace("_", " ")}</span></div>
                              <div><span className="text-muted-foreground">Channels:</span> {form.main_channels_used.length || "—"}</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {/* Navigation */}
                  <div className="flex justify-between mt-8 pt-4 border-t border-border">
                    {step > 1 ? (
                      <Button variant="outline" onClick={() => setStep((step - 1) as Step)}>
                        <ArrowLeft className="h-4 w-4 mr-1" /> Back
                      </Button>
                    ) : <div />}
                    {step < 5 ? (
                      <Button onClick={() => setStep((step + 1) as Step)} disabled={!canProceed()}>
                        Next <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    ) : (
                      <Button onClick={handleSubmit} disabled={loading || !canProceed()}>
                        {loading ? "Submitting..." : "Submit Application"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
