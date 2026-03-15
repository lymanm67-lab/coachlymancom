import { useState } from "react";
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
import { Copy, Loader2, ShieldCheck, Star, Bell, MessageSquare, Plus, Trash2, Sparkles, Download, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  avatar?: string;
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
  {
    id: "r1",
    reviewerName: "Sarah M.",
    reviewText: "Coach Lyman's compliance framework saved our agency from a critical audit finding. Worth every penny.",
    rating: 5,
    platform: "google",
    format: "square",
    gradient: GRADIENTS[0].value,
  },
  {
    id: "r2",
    reviewerName: "Marcus J.",
    reviewText: "The Sacred Greeks leadership model completely transformed how I run my organization. A true paradigm shift.",
    rating: 5,
    platform: "facebook",
    format: "story",
    gradient: GRADIENTS[1].value,
  },
  {
    id: "r3",
    reviewerName: "Patricia W.",
    reviewText: "Went from surviving to thriving in 90 days. The coaching is unmatched.",
    rating: 5,
    platform: "google",
    format: "square",
    gradient: GRADIENTS[5].value,
  },
];

/* ── Branded Review Card Component (SignalBoost-style) ── */
const BrandedReviewCard = ({ review }: { review: ReviewCard }) => {
  const gradientObj = GRADIENTS.find(g => g.value === review.gradient) || GRADIENTS[0];
  const platformInfo = PLATFORM_LABELS[review.platform];
  const isStory = review.format === "story";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl shadow-2xl ${isStory ? "aspect-[9/16] max-w-[240px]" : "aspect-square max-w-[320px]"} w-full mx-auto`}
      style={{ background: review.gradient }}
    >
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage: `radial-gradient(circle at 25% 25%, white 1px, transparent 1px), radial-gradient(circle at 75% 75%, white 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
      }} />

      {/* Glowing accent orb */}
      <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full opacity-10" style={{
        background: "radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)",
      }} />

      {/* Content */}
      <div className={`relative z-10 h-full flex flex-col justify-between ${isStory ? "p-6" : "p-7"}`}>
        {/* Header */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-white/90 font-display text-xs font-bold tracking-[0.2em] uppercase">
              CoachLyman.com
            </span>
            <Badge className={`text-[10px] border-0 ${platformInfo.color}`}>
              {platformInfo.label}
            </Badge>
          </div>
          <div className="w-10 h-[2px] bg-primary/60 rounded-full" />
        </div>

        {/* Quote */}
        <div className="flex-1 flex flex-col justify-center py-4">
          <div className={`text-5xl leading-none mb-2 opacity-30 ${gradientObj.text}`}>"</div>
          <p className={`${isStory ? "text-sm" : "text-base"} leading-relaxed text-white/90 font-medium italic`}>
            {review.reviewText}
          </p>
        </div>

        {/* Footer */}
        <div className="space-y-3">
          <div className="flex text-amber-400 text-sm gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className={i < review.rating ? "opacity-100" : "opacity-20"}>★</span>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white font-bold text-sm">
              {review.reviewerName[0]}
            </div>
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

  // Review Cards state
  const [reviewCards, setReviewCards] = useState<ReviewCard[]>(DEFAULT_REVIEWS);
  const [newReview, setNewReview] = useState<Omit<ReviewCard, "id">>({
    reviewerName: "",
    reviewText: "",
    rating: 5,
    platform: "google",
    format: "square",
    gradient: GRADIENTS[0].value,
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
            <p className="text-muted-foreground">Branded reviews, testimonials, purchase popups & trust badges</p>
          </div>
        </div>

        <Tabs defaultValue="reviews">
          <TabsList className="mb-6">
            <TabsTrigger value="reviews"><Sparkles className="w-4 h-4 mr-2" />Branded Reviews</TabsTrigger>
            <TabsTrigger value="testimonials"><MessageSquare className="w-4 h-4 mr-2" />Testimonials</TabsTrigger>
            <TabsTrigger value="notifications"><Bell className="w-4 h-4 mr-2" />Purchase Popups</TabsTrigger>
            <TabsTrigger value="badges"><ShieldCheck className="w-4 h-4 mr-2" />Trust Badges</TabsTrigger>
          </TabsList>

          {/* ── Branded Reviews (SignalBoost-style) ── */}
          <TabsContent value="reviews">
            <div className="grid lg:grid-cols-[1fr_1.4fr] gap-8">
              {/* Builder */}
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-primary" />
                      Create Review Card
                    </CardTitle>
                    <CardDescription>Generate branded social-media-ready review graphics</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">Reviewer Name</Label>
                      <Input
                        placeholder="e.g. Sarah M."
                        value={newReview.reviewerName}
                        onChange={e => setNewReview(p => ({ ...p, reviewerName: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">Review Text</Label>
                      <Textarea
                        placeholder="Their review or testimonial..."
                        value={newReview.reviewText}
                        onChange={e => setNewReview(p => ({ ...p, reviewText: e.target.value }))}
                        rows={3}
                      />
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
                          <button
                            key={g.label}
                            onClick={() => setNewReview(p => ({ ...p, gradient: g.value }))}
                            className={`h-10 rounded-lg border-2 transition-all ${newReview.gradient === g.value ? "border-primary shadow-md scale-105" : "border-transparent"}`}
                            style={{ background: g.value }}
                            title={g.label}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">Rating</Label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(r => (
                          <button
                            key={r}
                            onClick={() => setNewReview(p => ({ ...p, rating: r }))}
                            className={`text-xl transition-transform hover:scale-110 ${r <= newReview.rating ? "text-amber-400" : "text-muted-foreground/20"}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>

                    <Button onClick={addReviewCard} className="w-full btn-premium">
                      <Plus className="w-4 h-4 mr-2" />Generate Card
                    </Button>
                  </CardContent>
                </Card>
                <Button variant="outline" className="w-full" onClick={() => copySnippet("reviews")}>
                  <Copy className="w-4 h-4 mr-2" />Copy Component Code
                </Button>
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
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Sparkles className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
                      <p className="text-muted-foreground">No review cards yet. Create your first one!</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {reviewCards.map(review => (
                      <div key={review.id} className="group relative">
                        <BrandedReviewCard review={review} />
                        {/* Overlay controls */}
                        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1.5">
                          <Button
                            size="icon"
                            variant="secondary"
                            className="w-7 h-7 bg-black/60 hover:bg-black/80 backdrop-blur text-white border-0"
                            onClick={() => setReviewCards(prev => prev.filter(r => r.id !== review.id))}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                        {/* Caption suggestion */}
                        <p className="mt-2 text-[11px] text-muted-foreground italic leading-snug">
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
                    <button
                      key={badge.label}
                      onClick={() => toggleBadge(badge.label)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors text-left ${selectedBadges.includes(badge.label) ? "border-primary bg-primary/5" : "border-border"}`}
                    >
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
        </Tabs>
      </div>
    </div>
  );
};

export default SocialProofWidgets;
