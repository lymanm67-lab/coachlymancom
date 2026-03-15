import { useState } from "react";
import { toast as sonnerToast } from "sonner";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Loader2, ShieldCheck, Star, Bell, MessageSquare, Plus, Trash2, Sparkles, Download, Image as ImageIcon, Wand2, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";
import { supabase } from "@/integrations/supabase/client";

interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
}

interface PurchaseNotification {
  id: string;
  name: string;
  product: string;
  location: string;
  timeAgo: string;
}

interface ReviewCard {
  id: string;
  reviewerName: string;
  reviewText: string;
  rating: number;
  platform: "google" | "facebook" | "yelp" | "website";
  format: "square" | "story";
  gradient: string;
  generatedImageUrl?: string;
  generating?: boolean;
}

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  { id: "1", name: "Sarah M.", role: "Agency Owner", text: "Coach Lyman's compliance framework saved our agency from a critical audit finding. Worth every penny.", rating: 5 },
  { id: "2", name: "Marcus J.", role: "DODD Provider", text: "The Sacred Greeks leadership model completely transformed how I run my organization.", rating: 5 },
  { id: "3", name: "Patricia W.", role: "Home Care Director", text: "Went from surviving to thriving in 90 days. The coaching is unmatched.", rating: 5 },
];

const DEFAULT_NOTIFICATIONS: PurchaseNotification[] = [
  { id: "1", name: "David R.", product: "DODD Compliance Guide", location: "Columbus, OH", timeAgo: "2 min ago" },
  { id: "2", name: "Angela T.", product: "Leadership Accelerator", location: "Cleveland, OH", timeAgo: "5 min ago" },
  { id: "3", name: "James K.", product: "Sacred Greeks Assessment", location: "Cincinnati, OH", timeAgo: "12 min ago" },
];

const TRUST_BADGES = [
  { label: "50,000+ Leaders Coached", icon: "🎓" },
  { label: "42+ Organizations Transformed", icon: "🏢" },
  { label: "30+ Years Experience", icon: "⭐" },
  { label: "100% Satisfaction Guaranteed", icon: "✅" },
  { label: "Secure Checkout", icon: "🔒" },
  { label: "Money-Back Guarantee", icon: "💰" },
];

const GRADIENTS = [
  { label: "Ember Gold", value: "linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)", text: "text-amber-300" },
  { label: "Royal Purple", value: "linear-gradient(135deg, #2d1b69 0%, #1a0a3e 40%, #11001c 100%)", text: "text-violet-300" },
  { label: "Deep Ocean", value: "linear-gradient(135deg, #0c2340 0%, #0a1628 50%, #1b3a5c 100%)", text: "text-cyan-300" },
  { label: "Forest Night", value: "linear-gradient(135deg, #1a2e1a 0%, #0d1f0d 50%, #2d4a2d 100%)", text: "text-emerald-300" },
  { label: "Crimson Dark", value: "linear-gradient(135deg, #2e1a1a 0%, #1f0d0d 50%, #4a2d2d 100%)", text: "text-rose-300" },
  { label: "Midnight", value: "linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #0a0a1e 100%)", text: "text-blue-300" },
];

const PLATFORM_LABELS: Record<string, { label: string; color: string }> = {
  google: { label: "Google Review", color: "bg-blue-500/20 text-blue-300" },
  facebook: { label: "Facebook Review", color: "bg-indigo-500/20 text-indigo-300" },
  yelp: { label: "Yelp Review", color: "bg-red-500/20 text-red-300" },
  website: { label: "Website Review", color: "bg-emerald-500/20 text-emerald-300" },
};

const DEFAULT_REVIEWS: ReviewCard[] = [
  { id: "r1", reviewerName: "Sarah M.", reviewText: "Coach Lyman's compliance framework saved our agency from a critical audit finding. Worth every penny.", rating: 5, platform: "google", format: "square", gradient: GRADIENTS[0].value },
  { id: "r2", reviewerName: "Marcus J.", reviewText: "The Sacred Greeks leadership model completely transformed how I run my organization. A true paradigm shift.", rating: 5, platform: "facebook", format: "story", gradient: GRADIENTS[1].value },
  { id: "r3", reviewerName: "Patricia W.", reviewText: "Went from surviving to thriving in 90 days. The coaching is unmatched.", rating: 5, platform: "google", format: "square", gradient: GRADIENTS[5].value },
];

/* ── Branded Review Card (CSS Preview) ── */
const BrandedReviewCard = ({ review }: { review: ReviewCard }) => {
  const gradientObj = GRADIENTS.find(g => g.value === review.gradient) || GRADIENTS[0];
  const platformInfo = PLATFORM_LABELS[review.platform];
  const isStory = review.format === "story";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl shadow-2xl ${isStory ? "aspect-[9/16] max-w-[240px]" : "aspect-square max-w-[320px]"} w-full mx-auto`}
      style={{ background: review.gradient }}
    >
      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage: `radial-gradient(circle at 25% 25%, white 1px, transparent 1px), radial-gradient(circle at 75% 75%, white 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
      }} />
      <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full opacity-10" style={{
        background: "radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)",
      }} />
      <div className={`relative z-10 h-full flex flex-col justify-between ${isStory ? "p-6" : "p-7"}`}>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-white/90 font-display text-xs font-bold tracking-[0.2em] uppercase">CoachLyman.com</span>
            <Badge className={`text-[10px] border-0 ${platformInfo.color}`}>{platformInfo.label}</Badge>
          </div>
          <div className="w-10 h-[2px] bg-primary/60 rounded-full" />
        </div>
        <div className="flex-1 flex flex-col justify-center py-4">
          <div className={`text-5xl leading-none mb-2 opacity-30 ${gradientObj.text}`}>"</div>
          <p className={`${isStory ? "text-sm" : "text-base"} leading-relaxed text-white/90 font-medium italic`}>{review.reviewText}</p>
        </div>
        <div className="space-y-3">
          <div className="flex text-amber-400 text-sm gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className={i < review.rating ? "opacity-100" : "opacity-20"}>★</span>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white font-bold text-sm">{review.reviewerName[0]}</div>
            <div>
              <p className="text-white font-semibold text-sm">— {review.reviewerName}</p>
              <p className="text-white/40 text-[10px] uppercase tracking-wider">Verified Client</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Animated Testimonial Wall ── */
const TestimonialWall = ({ testimonials }: { testimonials: Testimonial[] }) => {
  if (testimonials.length === 0) return null;

  return (
    <div className="relative overflow-hidden py-4">
      <div className="flex gap-4 animate-marquee">
        {[...testimonials, ...testimonials].map((t, i) => (
          <div key={`${t.id}-${i}`} className="min-w-[300px] max-w-[300px] p-5 rounded-xl border bg-card/80 backdrop-blur-sm shadow-lg flex-shrink-0">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center text-sm font-bold">{t.name[0]}</div>
              <div>
                <p className="font-semibold text-sm">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </div>
            </div>
            <div className="text-amber-400 text-xs mb-2">{"★".repeat(t.rating)}{"☆".repeat(5 - t.rating)}</div>
            <p className="text-sm text-muted-foreground italic leading-relaxed">"{t.text}"</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── Embed Widget Code Generator ── */
const EmbedWidgetGenerator = ({ testimonials, selectedBadges }: { testimonials: Testimonial[]; selectedBadges: string[] }) => {
  const [widgetType, setWidgetType] = useState<"testimonial_slider" | "trust_bar" | "review_wall" | "star_rating">("testimonial_slider");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [maxItems, setMaxItems] = useState(3);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const origin = window.location.origin;

  const generateEmbedCode = () => {
    const dataUri = encodeURIComponent(JSON.stringify(
      widgetType === "trust_bar"
        ? { badges: selectedBadges }
        : { testimonials: testimonials.slice(0, maxItems).map(t => ({ name: t.name, role: t.role, text: t.text, rating: t.rating })) }
    ));

    const bgColor = theme === "dark" ? "#1a1a2e" : "#ffffff";
    const textColor = theme === "dark" ? "#e2e8f0" : "#1a202c";
    const mutedColor = theme === "dark" ? "#94a3b8" : "#64748b";
    const starColor = "#f59e0b";
    const borderColor = theme === "dark" ? "#334155" : "#e2e8f0";

    // Auto-refresh script that fetches fresh data every 5 min
    const refreshScript = autoRefresh ? `
<script>
(function(){
  var widget=document.currentScript.parentElement;
  var src='${origin}/api/widget-data?type=${widgetType}';
  setInterval(function(){
    fetch(src).then(function(r){return r.json()}).then(function(d){
      if(d.html) widget.innerHTML=d.html;
    }).catch(function(){});
  }, 300000);
})();
</script>` : "";

    if (widgetType === "star_rating") {
      const avgRating = testimonials.length > 0
        ? (testimonials.reduce((s, t) => s + t.rating, 0) / testimonials.length).toFixed(1)
        : "5.0";
      return `<!-- CoachLyman Star Rating Widget -->
<div style="display:inline-flex;align-items:center;gap:8px;padding:12px 20px;background:${bgColor};border:1px solid ${borderColor};border-radius:8px;font-family:system-ui,sans-serif;">
  <span style="color:${starColor};font-size:18px;">★★★★★</span>
  <span style="font-weight:700;font-size:16px;color:${textColor};">${avgRating}</span>
  <span style="color:${mutedColor};font-size:13px;">(${testimonials.length} reviews)</span>
</div>${refreshScript}`;
    }

    if (widgetType === "trust_bar") {
      const badgeHtml = selectedBadges.map(b => {
        const badge = [
          { label: "50,000+ Leaders Coached", icon: "🎓" },
          { label: "42+ Organizations Transformed", icon: "🏢" },
          { label: "30+ Years Experience", icon: "⭐" },
          { label: "100% Satisfaction Guaranteed", icon: "✅" },
          { label: "Secure Checkout", icon: "🔒" },
          { label: "Money-Back Guarantee", icon: "💰" },
        ].find(x => x.label === b);
        return `<span style="display:inline-flex;align-items:center;gap:6px;padding:8px 16px;background:${theme === "dark" ? "#1e293b" : "#f8fafc"};border:1px solid ${borderColor};border-radius:999px;font-size:12px;font-weight:600;color:${textColor};">${badge?.icon || "✓"} ${b}</span>`;
      }).join("\n    ");
      return `<!-- CoachLyman Trust Badge Bar -->
<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:16px;background:${bgColor};font-family:system-ui,sans-serif;">
    ${badgeHtml}
</div>${refreshScript}`;
    }

    if (widgetType === "review_wall") {
      const cards = testimonials.slice(0, maxItems).map(t =>
        `<div style="padding:20px;border:1px solid ${borderColor};border-radius:12px;background:${theme === "dark" ? "#1e293b" : "#f8fafc"};min-width:280px;max-width:320px;">
      <div style="color:${starColor};font-size:14px;margin-bottom:8px;">${"★".repeat(t.rating)}${"☆".repeat(5 - t.rating)}</div>
      <p style="font-size:14px;color:${textColor};font-style:italic;line-height:1.5;margin:0 0 12px;">"${t.text}"</p>
      <p style="font-size:13px;font-weight:600;color:${textColor};margin:0;">— ${t.name}</p>
      <p style="font-size:11px;color:${mutedColor};margin:2px 0 0;">${t.role}</p>
    </div>`
      ).join("\n    ");
      return `<!-- CoachLyman Review Wall Widget -->
<div style="display:flex;gap:16px;overflow-x:auto;padding:16px;background:${bgColor};font-family:system-ui,sans-serif;">
    ${cards}
</div>${refreshScript}`;
    }

    // testimonial_slider
    const slides = testimonials.slice(0, maxItems).map((t, i) =>
      `<div id="cl-slide-${i}" style="display:${i === 0 ? "block" : "none"};text-align:center;padding:32px 24px;">
      <div style="color:${starColor};font-size:18px;margin-bottom:12px;">${"★".repeat(t.rating)}</div>
      <p style="font-size:16px;color:${textColor};font-style:italic;line-height:1.6;max-width:500px;margin:0 auto 16px;">"${t.text}"</p>
      <p style="font-weight:600;color:${textColor};margin:0;">— ${t.name}</p>
      <p style="font-size:12px;color:${mutedColor};margin:4px 0 0;">${t.role}</p>
    </div>`
    ).join("\n    ");

    return `<!-- CoachLyman Testimonial Slider Widget -->
<div id="cl-widget" style="background:${bgColor};border:1px solid ${borderColor};border-radius:16px;overflow:hidden;font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;">
    ${slides}
    <div style="display:flex;justify-content:center;gap:8px;padding:0 0 20px;">
      ${testimonials.slice(0, maxItems).map((_, i) => `<button onclick="document.querySelectorAll('[id^=cl-slide]').forEach(s=>s.style.display='none');document.getElementById('cl-slide-${i}').style.display='block'" style="width:8px;height:8px;border-radius:50%;border:none;background:${i === 0 ? starColor : borderColor};cursor:pointer;"></button>`).join("")}
    </div>
</div>${refreshScript}`;
  };

  const embedCode = generateEmbedCode();

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><ExternalLink className="h-5 w-5" /> Embed Widget Generator</CardTitle>
          <CardDescription>Generate embeddable HTML widgets for external websites — no JavaScript required</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Widget Type</Label>
            <Select value={widgetType} onValueChange={(v: any) => setWidgetType(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="testimonial_slider">Testimonial Slider</SelectItem>
                <SelectItem value="review_wall">Review Wall (Horizontal)</SelectItem>
                <SelectItem value="trust_bar">Trust Badge Bar</SelectItem>
                <SelectItem value="star_rating">Star Rating Badge</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">Theme</Label>
              <Select value={theme} onValueChange={(v: any) => setTheme(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {widgetType !== "trust_bar" && widgetType !== "star_rating" && (
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">Max Items</Label>
                <Select value={String(maxItems)} onValueChange={(v) => setMaxItems(Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">Auto-Refresh (5 min)</Label>
              <div className="flex items-center gap-2">
                <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} />
                <span className="text-xs text-muted-foreground">{autoRefresh ? "Enabled — widget auto-syncs new reviews" : "Disabled"}</span>
              </div>
            </div>
          </div>
          <Button className="w-full" onClick={() => {
            navigator.clipboard.writeText(embedCode);
            sonnerToast.success("Embed code copied! Paste this HTML into any website.");
          }}>
            <Copy className="w-4 h-4 mr-2" /> Copy Embed Code
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Code Preview</CardTitle>
          <CardDescription>Copy this HTML and paste it into any website's source code</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <pre className="bg-muted/50 border rounded-lg p-4 text-xs overflow-auto max-h-[400px] whitespace-pre-wrap break-all font-mono text-muted-foreground">
              {embedCode}
            </pre>
          </div>
          <div className="mt-4 p-4 rounded-lg border bg-muted/20">
            <p className="text-xs font-semibold mb-2">Live Preview:</p>
            <div dangerouslySetInnerHTML={{ __html: embedCode }} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
const SocialProofWidgets = () => {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { checking, isAdmin } = useRequireAdmin();

  const [testimonials, setTestimonials] = useState<Testimonial[]>(DEFAULT_TESTIMONIALS);
  const [notifications, setNotifications] = useState<PurchaseNotification[]>(DEFAULT_NOTIFICATIONS);
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [selectedBadges, setSelectedBadges] = useState<string[]>(["50,000+ Leaders Coached", "Secure Checkout", "Money-Back Guarantee"]);
  const [activeNotif, setActiveNotif] = useState(0);
  const [newTestimonial, setNewTestimonial] = useState({ name: "", role: "", text: "", rating: 5 });
  const [reviewCards, setReviewCards] = useState<ReviewCard[]>(DEFAULT_REVIEWS);
  const [newReview, setNewReview] = useState<Omit<ReviewCard, "id">>({
    reviewerName: "", reviewText: "", rating: 5, platform: "google", format: "square", gradient: GRADIENTS[0].value,
  });

  const addTestimonial = () => {
    if (!newTestimonial.name || !newTestimonial.text) return;
    setTestimonials(prev => [...prev, { ...newTestimonial, id: crypto.randomUUID() }]);
    setNewTestimonial({ name: "", role: "", text: "", rating: 5 });
    toast({ title: "Testimonial added!" });
  };

  const addReviewCard = () => {
    if (!newReview.reviewerName || !newReview.reviewText) return;
    setReviewCards(prev => [...prev, { ...newReview, id: crypto.randomUUID() }]);
    setNewReview({ reviewerName: "", reviewText: "", rating: 5, platform: "google", format: "square", gradient: GRADIENTS[0].value });
    toast({ title: "Review card created!" });
  };

  const generateAIImage = async (reviewId: string) => {
    const review = reviewCards.find(r => r.id === reviewId);
    if (!review) return;

    setReviewCards(prev => prev.map(r => r.id === reviewId ? { ...r, generating: true } : r));

    try {
      const { data, error } = await supabase.functions.invoke("generate-review-image", {
        body: {
          reviewerName: review.reviewerName,
          reviewText: review.reviewText,
          rating: review.rating,
          platform: review.platform,
          format: review.format,
          brandName: "CoachLyman.com",
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setReviewCards(prev => prev.map(r =>
        r.id === reviewId ? { ...r, generatedImageUrl: data.imageUrl, generating: false } : r
      ));
      toast({ title: "AI image generated!", description: "Your branded review graphic is ready." });
    } catch (err: any) {
      console.error("AI image generation error:", err);
      setReviewCards(prev => prev.map(r => r.id === reviewId ? { ...r, generating: false } : r));
      toast({ title: "Generation failed", description: err.message || "Please try again.", variant: "destructive" });
    }
  };

  const toggleBadge = (label: string) => {
    setSelectedBadges(prev => prev.includes(label) ? prev.filter(b => b !== label) : [...prev, label]);
  };

  const copySnippet = (type: string) => {
    const snippets: Record<string, string> = {
      testimonials: `<TestimonialRotator testimonials={${JSON.stringify(testimonials.map(t => ({ name: t.name, role: t.role, text: t.text, rating: t.rating })), null, 2)}} />`,
      notifications: `<PurchaseNotifications enabled={${notifEnabled}} notifications={${JSON.stringify(notifications)}} />`,
      badges: `<TrustBadges badges={${JSON.stringify(selectedBadges)}} />`,
      reviews: `<BrandedReviewCards reviews={${JSON.stringify(reviewCards.map(r => ({ name: r.reviewerName, text: r.reviewText, rating: r.rating, platform: r.platform })), null, 2)}} />`,
    };
    navigator.clipboard.writeText(snippets[type] || "");
    toast({ title: "Snippet copied!" });
  };

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Social Proof Widgets | Admin</title></Helmet>
      {isMobile && <Header />}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Star className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Social Proof Widgets</h1>
            <p className="text-muted-foreground">AI-powered branded reviews, testimonials, purchase popups & trust badges</p>
          </div>
        </div>

        <Tabs defaultValue="reviews">
          <TabsList className="mb-6 flex-wrap">
            <TabsTrigger value="reviews"><Sparkles className="w-4 h-4 mr-2" />Branded Reviews</TabsTrigger>
            <TabsTrigger value="testimonials"><MessageSquare className="w-4 h-4 mr-2" />Testimonials</TabsTrigger>
            <TabsTrigger value="wall"><Star className="w-4 h-4 mr-2" />Review Wall</TabsTrigger>
            <TabsTrigger value="notifications"><Bell className="w-4 h-4 mr-2" />Purchase Popups</TabsTrigger>
            <TabsTrigger value="badges"><ShieldCheck className="w-4 h-4 mr-2" />Trust Badges</TabsTrigger>
            <TabsTrigger value="embed"><ExternalLink className="w-4 h-4 mr-2" />Embed Widget</TabsTrigger>
          </TabsList>

          {/* ── Branded Reviews (SignalBoost-style) ── */}
          <TabsContent value="reviews">
            <div className="grid lg:grid-cols-[1fr_1.4fr] gap-8">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-primary" />
                      Create Review Card
                    </CardTitle>
                    <CardDescription>Generate branded social-media-ready review graphics. Create a CSS preview, then use AI to generate a downloadable image.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">Reviewer Name</Label>
                      <Input placeholder="e.g. Sarah M." value={newReview.reviewerName} onChange={e => setNewReview(p => ({ ...p, reviewerName: e.target.value }))} />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">Review Text</Label>
                      <Textarea placeholder="Their review or testimonial..." value={newReview.reviewText} onChange={e => setNewReview(p => ({ ...p, reviewText: e.target.value }))} rows={3} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1.5 block">Platform</Label>
                        <Select value={newReview.platform} onValueChange={(v: any) => setNewReview(p => ({ ...p, platform: v }))}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="google">Google</SelectItem>
                            <SelectItem value="facebook">Facebook</SelectItem>
                            <SelectItem value="yelp">Yelp</SelectItem>
                            <SelectItem value="website">Website</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground mb-1.5 block">Format</Label>
                        <Select value={newReview.format} onValueChange={(v: any) => setNewReview(p => ({ ...p, format: v }))}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="square">Square (1:1)</SelectItem>
                            <SelectItem value="story">Story (9:16)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">Color Theme</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {GRADIENTS.map(g => (
                          <button key={g.label} onClick={() => setNewReview(p => ({ ...p, gradient: g.value }))}
                            className={`h-10 rounded-lg border-2 transition-all ${newReview.gradient === g.value ? "border-primary shadow-md scale-105" : "border-transparent"}`}
                            style={{ background: g.value }} title={g.label} />
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">Rating</Label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(r => (
                          <button key={r} onClick={() => setNewReview(p => ({ ...p, rating: r }))}
                            className={`text-xl transition-transform hover:scale-110 ${r <= newReview.rating ? "text-amber-400" : "text-muted-foreground/20"}`}>★</button>
                        ))}
                      </div>
                    </div>
                    <Button onClick={addReviewCard} className="w-full btn-premium"><Plus className="w-4 h-4 mr-2" />Create Card</Button>
                  </CardContent>
                </Card>
                <Button variant="outline" className="w-full" onClick={() => copySnippet("reviews")}><Copy className="w-4 h-4 mr-2" />Copy Component Code</Button>
              </div>

              {/* Gallery */}
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-muted-foreground" />
                    Review Gallery
                    <Badge variant="outline" className="ml-1">{reviewCards.length} cards</Badge>
                  </h3>
                </div>

                {reviewCards.length === 0 ? (
                  <Card><CardContent className="py-12 text-center">
                    <Sparkles className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
                    <p className="text-muted-foreground">No review cards yet. Create your first one!</p>
                  </CardContent></Card>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {reviewCards.map(review => (
                      <div key={review.id} className="group relative space-y-3">
                        {/* Show AI-generated image if available, else CSS preview */}
                        {review.generatedImageUrl ? (
                          <div className={`relative overflow-hidden rounded-2xl shadow-2xl ${review.format === "story" ? "aspect-[9/16] max-w-[240px]" : "aspect-square max-w-[320px]"} w-full mx-auto`}>
                            <img src={review.generatedImageUrl} alt={`Review by ${review.reviewerName}`} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <BrandedReviewCard review={review} />
                        )}

                        {/* Action bar */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <Button
                            size="sm"
                            variant={review.generatedImageUrl ? "outline" : "default"}
                            className={review.generatedImageUrl ? "" : "btn-premium"}
                            disabled={review.generating}
                            onClick={() => generateAIImage(review.id)}
                          >
                            {review.generating ? (
                              <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />Generating...</>
                            ) : review.generatedImageUrl ? (
                              <><Wand2 className="w-3.5 h-3.5 mr-1.5" />Regenerate</>
                            ) : (
                              <><Wand2 className="w-3.5 h-3.5 mr-1.5" />Generate AI Image</>
                            )}
                          </Button>
                          {review.generatedImageUrl && (
                            <a href={review.generatedImageUrl} target="_blank" rel="noopener noreferrer">
                              <Button size="sm" variant="outline"><Download className="w-3.5 h-3.5 mr-1.5" />Download</Button>
                            </a>
                          )}
                          <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive ml-auto"
                            onClick={() => setReviewCards(prev => prev.filter(r => r.id !== review.id))}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>

                        {/* Caption suggestion */}
                        <p className="text-[11px] text-muted-foreground italic leading-snug">
                          <span className="font-semibold text-foreground/70">Suggested caption:</span>{" "}
                          "{review.reviewText.slice(0, 60)}…" — {review.reviewerName} ⭐ #{review.platform}review #leadership #5stars
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* ── Testimonials ── */}
          <TabsContent value="testimonials">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Card>
                  <CardHeader><CardTitle className="text-lg">Add Testimonial</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <Input placeholder="Name" value={newTestimonial.name} onChange={e => setNewTestimonial(p => ({ ...p, name: e.target.value }))} />
                    <Input placeholder="Role / Company" value={newTestimonial.role} onChange={e => setNewTestimonial(p => ({ ...p, role: e.target.value }))} />
                    <Textarea placeholder="Testimonial text..." value={newTestimonial.text} onChange={e => setNewTestimonial(p => ({ ...p, text: e.target.value }))} rows={3} />
                    <div className="flex items-center gap-2">
                      <Label>Rating:</Label>
                      {[1, 2, 3, 4, 5].map(r => (
                        <button key={r} onClick={() => setNewTestimonial(p => ({ ...p, rating: r }))} className={`text-lg ${r <= newTestimonial.rating ? "text-amber-400" : "text-muted-foreground/30"}`}>★</button>
                      ))}
                    </div>
                    <Button onClick={addTestimonial} className="w-full"><Plus className="w-4 h-4 mr-2" />Add</Button>
                  </CardContent>
                </Card>
                <Button variant="outline" className="w-full" onClick={() => copySnippet("testimonials")}><Copy className="w-4 h-4 mr-2" />Copy Component Code</Button>
              </div>
              <Card>
                <CardHeader><CardTitle className="text-lg">Preview</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {testimonials.map(t => (
                    <div key={t.id} className="p-4 rounded-lg border bg-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">{t.name[0]}</div>
                          <div>
                            <p className="font-semibold text-sm">{t.name}</p>
                            <p className="text-xs text-muted-foreground">{t.role}</p>
                          </div>
                        </div>
                        <Button size="icon" variant="ghost" onClick={() => setTestimonials(prev => prev.filter(x => x.id !== t.id))}><Trash2 className="w-3 h-3" /></Button>
                      </div>
                      <div className="text-amber-400 text-xs mb-1">{"★".repeat(t.rating)}{"☆".repeat(5 - t.rating)}</div>
                      <p className="text-sm text-muted-foreground italic">"{t.text}"</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ── Animated Review Wall ── */}
          <TabsContent value="wall">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Star className="w-5 h-5 text-primary" />Animated Testimonial Wall</CardTitle>
                <CardDescription>Auto-scrolling marquee of client testimonials — embed on any page for social proof. Add testimonials in the Testimonials tab.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-xl border bg-muted/20 overflow-hidden p-4">
                  <TestimonialWall testimonials={testimonials} />
                </div>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" onClick={() => {
                    navigator.clipboard.writeText(`<TestimonialWall testimonials={${JSON.stringify(testimonials.map(t => ({ name: t.name, role: t.role, text: t.text, rating: t.rating })))}} />`);
                    toast({ title: "Wall snippet copied!" });
                  }}><Copy className="w-4 h-4 mr-2" />Copy Wall Code</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Purchase Notifications ── */}
          <TabsContent value="notifications">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center justify-between">
                    Purchase Notifications
                    <div className="flex items-center gap-2">
                      <Label className="text-sm font-normal">Enabled</Label>
                      <Switch checked={notifEnabled} onCheckedChange={setNotifEnabled} />
                    </div>
                  </CardTitle>
                  <CardDescription>Show real-time purchase popups on funnel pages</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {notifications.map(n => (
                    <div key={n.id} className="flex items-center gap-2 p-2 rounded border">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{n.name}</p>
                        <p className="text-xs text-muted-foreground">{n.product} • {n.location}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">{n.timeAgo}</Badge>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full" onClick={() => copySnippet("notifications")}><Copy className="w-4 h-4 mr-2" />Copy Component Code</Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-lg">Live Preview</CardTitle></CardHeader>
                <CardContent>
                  <div className="relative min-h-[200px] bg-muted/30 rounded-lg p-4">
                    <p className="text-center text-muted-foreground mb-8">Your funnel page content...</p>
                    {notifEnabled && (
                      <div className="fixed-preview animate-in slide-in-from-left bg-card border shadow-lg rounded-lg p-3 max-w-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs">🛒</div>
                          <div>
                            <p className="text-sm font-semibold">{notifications[activeNotif]?.name} just purchased</p>
                            <p className="text-xs text-muted-foreground">{notifications[activeNotif]?.product}</p>
                            <p className="text-xs text-muted-foreground">{notifications[activeNotif]?.location} • {notifications[activeNotif]?.timeAgo}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 mt-3">
                    {notifications.map((_, i) => (
                      <Button key={i} size="sm" variant={activeNotif === i ? "default" : "outline"} onClick={() => setActiveNotif(i)} className="text-xs">#{i + 1}</Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ── Trust Badges ── */}
          <TabsContent value="badges">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Select Trust Badges</CardTitle>
                  <CardDescription>Choose which badges to display on funnel pages</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {TRUST_BADGES.map(badge => (
                    <button key={badge.label} onClick={() => toggleBadge(badge.label)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors text-left ${selectedBadges.includes(badge.label) ? "border-primary bg-primary/5" : "border-border"}`}>
                      <span className="text-xl">{badge.icon}</span>
                      <span className="text-sm font-medium">{badge.label}</span>
                      {selectedBadges.includes(badge.label) && <Badge className="ml-auto text-xs">Active</Badge>}
                    </button>
                  ))}
                  <Button variant="outline" className="w-full mt-4" onClick={() => copySnippet("badges")}><Copy className="w-4 h-4 mr-2" />Copy Component Code</Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-lg">Badge Preview</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3 p-4 bg-muted/30 rounded-lg justify-center">
                    {selectedBadges.length === 0 ? (
                      <p className="text-muted-foreground text-sm">Select badges to preview</p>
                    ) : (
                      selectedBadges.map(label => {
                        const badge = TRUST_BADGES.find(b => b.label === label);
                        return (
                          <div key={label} className="flex items-center gap-2 bg-card border rounded-full px-4 py-2 shadow-sm">
                            <span>{badge?.icon}</span>
                            <span className="text-xs font-semibold">{label}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ── Embed Widget Code Generator ── */}
          <TabsContent value="embed">
            <EmbedWidgetGenerator testimonials={testimonials} selectedBadges={selectedBadges} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SocialProofWidgets;
