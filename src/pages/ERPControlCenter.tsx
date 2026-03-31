import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Search, ExternalLink, Star, StarOff,
  Briefcase, Megaphone, Target, BookOpen, GraduationCap,
  Users, Bot, Wrench, Heart, Shield,
  FileText, Compass, ChevronRight, LayoutGrid, List, Layers,
  Globe, Rocket, DollarSign, Plane, ShoppingBag, Clapperboard,
  Building, Church, Monitor, UserCheck,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
type AppItem = {
  name: string;
  path: string;
  description: string;
  type: "app" | "admin" | "public" | "tool";
};

type Category = {
  id: string;
  label: string;
  icon: React.ElementType;
  colorClass: string;
  bgClass: string;
  apps: AppItem[];
};

/* ------------------------------------------------------------------ */
/*  Data — your 9 Lovable apps FIRST, then internal tools              */
/* ------------------------------------------------------------------ */
const categories: Category[] = [
  {
    id: "lovable-apps",
    label: "My Lovable Apps",
    icon: Rocket,
    colorClass: "text-primary",
    bgClass: "bg-primary/10 border-primary/20",
    apps: [
      { name: "Prism Budget", path: "/prism-budget", description: "All-in-one financial control system for entrepreneurs", type: "app" },
      { name: "FocusOS", path: "/focusos-app", description: "Productivity & focus operating system", type: "app" },
      { name: "Focused Driven Coach", path: "/focus-driven-coaching", description: "Leadership coaching platform", type: "app" },
      { name: "Montgomery Family Trust Vault", path: "/financial-command-center", description: "Family trust & financial document vault", type: "app" },
      { name: "Story Cast Academy", path: "/content-admin", description: "Content creation & storytelling academy", type: "app" },
      { name: "SacredGreeks Life App", path: "/sacredgreeks-site", description: "Greek life, faith & identity platform", type: "app" },
      { name: "FocusOS HR", path: "/focusos-hr", description: "HR compliance & team management module", type: "app" },
      { name: "Dove Love Travel", path: "/gifts", description: "Faith-based travel & gift experiences", type: "app" },
      { name: "Destto Resellz", path: "/gift-shop", description: "Digital reselling & product marketplace", type: "app" },
    ],
  },
  {
    id: "business",
    label: "Business Ops",
    icon: Briefcase,
    colorClass: "text-sky-400",
    bgClass: "bg-sky-500/10 border-sky-500/20",
    apps: [
      { name: "Clients", path: "/clients", description: "Client management & CRM", type: "admin" },
      { name: "Invoices", path: "/invoices", description: "Billing & invoicing", type: "admin" },
      { name: "Proposals", path: "/admin/proposals", description: "Create & manage proposals", type: "admin" },
      { name: "Agreements", path: "/admin/agreements", description: "Contract management", type: "admin" },
      { name: "Documents Center", path: "/admin/documents", description: "All documents & notes", type: "admin" },
      { name: "Client Onboarding", path: "/onboarding", description: "New client setup flow", type: "admin" },
      { name: "Products", path: "/products", description: "Product catalog", type: "public" },
      { name: "Payments", path: "/pay", description: "Payment processing", type: "public" },
      { name: "Price Sheet", path: "/price-sheet", description: "Service pricing", type: "public" },
      { name: "Pricing Page", path: "/pricing", description: "Public pricing display", type: "public" },
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    icon: Megaphone,
    colorClass: "text-amber-400",
    bgClass: "bg-amber-500/10 border-amber-500/20",
    apps: [
      { name: "Marketing Dept", path: "/admin/marketing", description: "Campaign HQ & automation", type: "admin" },
      { name: "SEO Dashboard", path: "/seo-dashboard", description: "SEO performance tracking", type: "admin" },
      { name: "SEO Landing Pages", path: "/admin/seo-landing-pages", description: "Manage SEO pages", type: "admin" },
      { name: "Campaign Playbook", path: "/admin/campaign-playbook", description: "Campaign templates", type: "admin" },
      { name: "Ad Launch Playbook", path: "/ad-launch-playbook", description: "Ad creation workflow", type: "admin" },
      { name: "UTM Builder", path: "/admin/utm-builder", description: "URL tracking parameters", type: "tool" },
      { name: "A/B Testing", path: "/admin/ab-testing", description: "Split test management", type: "admin" },
      { name: "Broadcasts", path: "/admin/broadcasts", description: "Email & SMS broadcasts", type: "admin" },
      { name: "Lifecycle Campaigns", path: "/admin/lifecycle-campaigns", description: "Drip sequences", type: "admin" },
      { name: "Email Templates", path: "/admin/email-templates", description: "Email template library", type: "admin" },
      { name: "Marketing Analytics", path: "/admin/marketing-analytics", description: "Marketing performance", type: "admin" },
      { name: "Social Proof", path: "/admin/social-proof", description: "Testimonial widgets", type: "admin" },
      { name: "Content Retargeting", path: "/admin/content-retargeting", description: "Retargeting campaigns", type: "admin" },
    ],
  },
  {
    id: "funnels",
    label: "Sales & Funnels",
    icon: Target,
    colorClass: "text-rose-400",
    bgClass: "bg-rose-500/10 border-rose-500/20",
    apps: [
      { name: "Funnel Manager", path: "/admin/funnels", description: "Build & manage funnels", type: "admin" },
      { name: "Funnel Analytics", path: "/admin/funnel-analytics", description: "Funnel performance data", type: "admin" },
      { name: "Strategy Call", path: "/strategy-call", description: "Booking page", type: "public" },
      { name: "Consulting App", path: "/apply", description: "Application intake form", type: "public" },
      { name: "ROI Calculator", path: "/roi-calculator", description: "Value calculator", type: "public" },
      { name: "Compliance Scorecard", path: "/compliance-scorecard", description: "Compliance assessment", type: "public" },
      { name: "Gateway", path: "/gateway", description: "Audience segment router", type: "public" },
    ],
  },
  {
    id: "content",
    label: "Content & Media",
    icon: BookOpen,
    colorClass: "text-violet-400",
    bgClass: "bg-violet-500/10 border-violet-500/20",
    apps: [
      { name: "Content Studio", path: "/content-admin", description: "Full content workflow", type: "admin" },
      { name: "Blog", path: "/blog", description: "Published articles", type: "public" },
      { name: "Audio Library", path: "/audio-library", description: "Audio content hub", type: "public" },
      { name: "Audio Admin", path: "/admin/audio-library", description: "Manage audio tracks", type: "admin" },
      { name: "Podcast Promo", path: "/podcast", description: "Podcast landing page", type: "public" },
      { name: "Teleprompter", path: "/teleprompter", description: "Video recording tool", type: "tool" },
      { name: "Image Generator", path: "/image-generator", description: "AI image creation", type: "tool" },
      { name: "Video Generator", path: "/video-generator", description: "AI video creation", type: "tool" },
      { name: "Media Gallery", path: "/media-gallery", description: "Asset library", type: "admin" },
      { name: "TTS Demo", path: "/tts-demo", description: "Text-to-speech", type: "tool" },
      { name: "Books", path: "/books", description: "Published books", type: "public" },
      { name: "Press", path: "/press", description: "Press & media kit", type: "public" },
    ],
  },
  {
    id: "learning",
    label: "Learning & Community",
    icon: GraduationCap,
    colorClass: "text-emerald-400",
    bgClass: "bg-emerald-500/10 border-emerald-500/20",
    apps: [
      { name: "Network Dashboard", path: "/network", description: "Community home", type: "public" },
      { name: "Communities", path: "/network/communities", description: "Community groups", type: "public" },
      { name: "Learning Center", path: "/network/courses", description: "Course catalog", type: "public" },
      { name: "Admin Courses", path: "/admin/courses", description: "Course management", type: "admin" },
      { name: "Events", path: "/network/events", description: "Event calendar", type: "public" },
      { name: "Admin Events", path: "/admin/events", description: "Event management", type: "admin" },
      { name: "Webinar", path: "/webinar", description: "Webinar registration", type: "public" },
      { name: "Admin Webinars", path: "/admin/webinar", description: "Webinar management", type: "admin" },
      { name: "Training", path: "/training", description: "Training resources", type: "public" },
      { name: "Membership", path: "/network/membership", description: "Membership plans", type: "public" },
      { name: "Certification", path: "/certification", description: "Certification program", type: "public" },
      { name: "Summit", path: "/summit", description: "Summit event page", type: "public" },
      { name: "Referrals", path: "/network/referrals", description: "Referral program", type: "public" },
    ],
  },
  {
    id: "affiliates",
    label: "Affiliates",
    icon: Users,
    colorClass: "text-orange-400",
    bgClass: "bg-orange-500/10 border-orange-500/20",
    apps: [
      { name: "Affiliate Admin", path: "/admin/affiliates", description: "Manage all affiliates", type: "admin" },
      { name: "Affiliate Dashboard", path: "/affiliate/dashboard", description: "Partner performance", type: "admin" },
      { name: "Affiliate Signup", path: "/affiliate", description: "Partner application", type: "public" },
      { name: "Partner Showcase", path: "/partners", description: "Public partner directory", type: "public" },
    ],
  },
  {
    id: "ai",
    label: "AI & Automation",
    icon: Bot,
    colorClass: "text-cyan-400",
    bgClass: "bg-cyan-500/10 border-cyan-500/20",
    apps: [
      { name: "AI Workers", path: "/ai-workers", description: "AI agent management", type: "admin" },
      { name: "Worker History", path: "/history", description: "AI task history", type: "admin" },
      { name: "Workflow Office", path: "/workflow-office-system", description: "Business automation", type: "admin" },
      { name: "EngageMe Suite", path: "/engage-me-suite", description: "Engagement automation", type: "tool" },
    ],
  },
  {
    id: "coaching",
    label: "Coaching & Programs",
    icon: Compass,
    colorClass: "text-pink-400",
    bgClass: "bg-pink-500/10 border-pink-500/20",
    apps: [
      { name: "Coaching for Coaches", path: "/coaching-for-coaches", description: "Coach training program", type: "public" },
      { name: "Leadership Coaching", path: "/leadership-coaching", description: "Leadership development", type: "public" },
      { name: "Compliance Training", path: "/compliance-training", description: "Compliance pillar page", type: "public" },
      { name: "Compliance Accelerator", path: "/compliance-accelerator", description: "Fast-track compliance", type: "public" },
      { name: "Enterprise", path: "/enterprise", description: "Enterprise solutions", type: "public" },
      { name: "Why Coach Lyman", path: "/why-coach-lyman", description: "About & credibility", type: "public" },
      { name: "Case Studies", path: "/case-studies", description: "Client success stories", type: "public" },
      { name: "Results", path: "/results", description: "Proof & outcomes", type: "public" },
    ],
  },
  {
    id: "rejection",
    label: "Rejection Advantage™",
    icon: Shield,
    colorClass: "text-red-400",
    bgClass: "bg-red-500/10 border-red-500/20",
    apps: [
      { name: "Rejection Advantage", path: "/rejection-advantage", description: "Main landing page", type: "public" },
      { name: "Rejection Resilience", path: "/rejection-resilience", description: "Pillar page", type: "public" },
      { name: "Assessment", path: "/rejection-advantage/assessment", description: "Rejection assessment quiz", type: "public" },
      { name: "Courage Dashboard", path: "/rejection-advantage/dashboard", description: "Personal courage tracker", type: "public" },
      { name: "Journal", path: "/rejection-advantage/journal", description: "Rejection journal", type: "public" },
      { name: "Daily Courage", path: "/rejection-advantage/daily", description: "Daily courage loop", type: "public" },
      { name: "Challenge", path: "/rejection-advantage/challenge", description: "7-day challenge", type: "public" },
      { name: "Simulator", path: "/rejection-advantage/simulator", description: "Rejection scenario sim", type: "public" },
      { name: "Shield Coach", path: "/rejection-advantage/shield", description: "AI resilience coach", type: "tool" },
      { name: "Cold Lead Engine", path: "/rejection-advantage/cold-leads", description: "Lead conversion", type: "admin" },
    ],
  },
  {
    id: "faith",
    label: "Faith & Greek Life",
    icon: Heart,
    colorClass: "text-indigo-400",
    bgClass: "bg-indigo-500/10 border-indigo-500/20",
    apps: [
      { name: "Sacred Not Sinful", path: "/sacred-not-sinful", description: "Faith conversation page", type: "public" },
      { name: "Sacred Greeks", path: "/sacred-greeks", description: "Greek life & faith", type: "public" },
      { name: "SG Assessment", path: "/sacred-greeks-assessment", description: "Sacred Greeks assessment", type: "public" },
      { name: "SG Ebook", path: "/ebook/sacred-greeks-field-guide", description: "Sacred Greeks ebook", type: "public" },
      { name: "Pastoral Guide", path: "/ebook/proof-pastoral-guide", description: "Pastoral guide ebook", type: "public" },
    ],
  },
  {
    id: "tools",
    label: "Tools & Utilities",
    icon: Wrench,
    colorClass: "text-teal-400",
    bgClass: "bg-teal-500/10 border-teal-500/20",
    apps: [
      { name: "Clarity App", path: "/clarity-app", description: "Clarity embedded app", type: "tool" },
      { name: "Free Tools Hub", path: "/free-tools", description: "All free tools", type: "public" },
      { name: "Integrations", path: "/integrations", description: "Connected platforms", type: "admin" },
      { name: "Quizzes", path: "/quizzes", description: "Assessment quizzes", type: "public" },
      { name: "Reputation Mgmt", path: "/admin/reputation", description: "Review management", type: "admin" },
      { name: "Testimonials", path: "/reviews/submit", description: "Submit reviews", type: "public" },
      { name: "Marketing Map", path: "/admin/marketing-map", description: "Visual marketing map", type: "admin" },
    ],
  },
  {
    id: "ebooks",
    label: "Ebooks & Guides",
    icon: FileText,
    colorClass: "text-lime-400",
    bgClass: "bg-lime-500/10 border-lime-500/20",
    apps: [
      { name: "DODD Ebook", path: "/dodd-ebook", description: "DODD compliance guide", type: "public" },
      { name: "I Can't to I Will", path: "/ebook/i-cant-to-i-will", description: "Motivational ebook", type: "public" },
      { name: "Coach's First 90 Days", path: "/ebook/coachs-first-90-days", description: "New coach guide", type: "public" },
      { name: "Mask at Work", path: "/ebook/mask-you-wear-at-work", description: "Workplace identity ebook", type: "public" },
      { name: "Free Guide", path: "/free-guide", description: "Free lead magnet guide", type: "public" },
      { name: "Leadership Assessment", path: "/leadership-assessment", description: "Leadership quiz", type: "public" },
      { name: "Shattered Masks", path: "/shattered-masks-assessment", description: "Masks assessment", type: "public" },
    ],
  },
];

const PINNED_KEY = "erp-pinned-apps";

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
const ERPControlCenter = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [pinnedApps, setPinnedApps] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(PINNED_KEY) || "[]"); } catch { return []; }
  });

  const togglePin = (path: string) => {
    setPinnedApps((prev) => {
      const next = prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path];
      localStorage.setItem(PINNED_KEY, JSON.stringify(next));
      return next;
    });
  };

  const filteredCategories = useMemo(() => {
    const q = search.toLowerCase();
    return categories
      .filter((cat) => !selectedCategory || cat.id === selectedCategory)
      .map((cat) => ({
        ...cat,
        apps: cat.apps.filter(
          (app) => app.name.toLowerCase().includes(q) || app.description.toLowerCase().includes(q)
        ),
      }))
      .filter((cat) => cat.apps.length > 0);
  }, [search, selectedCategory]);

  const pinnedItems = useMemo(() => {
    const all = categories.flatMap((c) => c.apps);
    return all.filter((a) => pinnedApps.includes(a.path));
  }, [pinnedApps]);

  const totalApps = categories.reduce((s, c) => s + c.apps.length, 0);

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const typeBadge = (type: AppItem["type"]) => {
    const map = {
      app: { label: "Lovable App", cls: "bg-primary/20 text-primary" },
      admin: { label: "Admin", cls: "bg-sky-500/20 text-sky-300" },
      public: { label: "Public", cls: "bg-emerald-500/20 text-emerald-300" },
      tool: { label: "Tool", cls: "bg-amber-500/20 text-amber-300" },
    };
    const { label, cls } = map[type];
    return <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${cls}`}>{label}</span>;
  };

  return (
    <>
      <Helmet>
        <title>ERP Control Center | Admin</title>
        <meta name="description" content="Manage all Coach Lyman apps and tools from one central command center." />
      </Helmet>

      <div className="min-h-screen" style={{ background: "var(--gradient-dark)" }}>
        {/* Header */}
        <header className="border-b border-border/30 px-6 py-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-heading font-bold text-foreground flex items-center gap-3">
                  <Layers className="w-7 h-7 text-primary" />
                  ERP Control Center
                </h1>
                <p className="text-muted-foreground text-sm mt-1">
                  {totalApps} apps &amp; tools across {categories.length} categories · <span className="text-primary font-semibold">9 Lovable Apps</span>
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative w-full md:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search all apps…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 bg-card/50 border-border text-foreground"
                  />
                </div>
                <div className="flex border border-border rounded-md overflow-hidden">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 transition-colors ${viewMode === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 transition-colors ${viewMode === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Category pills */}
            <div className="flex flex-wrap gap-2 mt-4">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all ${
                  !selectedCategory
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                }`}
              >
                All ({totalApps})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all flex items-center gap-1.5 ${
                    selectedCategory === cat.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                  }`}
                >
                  <cat.icon className={`w-3 h-3 ${selectedCategory === cat.id ? "" : cat.colorClass}`} />
                  {cat.label} ({cat.apps.length})
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 py-6 space-y-8">
          {/* Pinned */}
          {pinnedItems.length > 0 && !search && !selectedCategory && (
            <section>
              <h2 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Star className="w-4 h-4" /> Pinned Apps
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {pinnedItems.map((app) => (
                  <Card
                    key={app.path}
                    className="bg-card/40 border-amber-500/20 hover:bg-card/60 cursor-pointer transition-all group"
                    onClick={() => navigate(app.path, { state: { fromERP: true } })}
                  >
                    <CardContent className="p-3 text-center">
                      <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">{app.name}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{app.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Categories */}
          {filteredCategories.map((cat) => (
            <section key={cat.id}>
              <h2 className={`text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2 ${cat.colorClass}`}>
                <cat.icon className="w-4 h-4" />
                {cat.label}
                <span className="text-muted-foreground font-normal text-xs">({cat.apps.length})</span>
              </h2>

              {viewMode === "grid" ? (
                <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 ${cat.id === "lovable-apps" ? "lg:grid-cols-3" : "lg:grid-cols-4"} gap-3`}>
                  {cat.apps.map((app) => (
                    <Card
                      key={app.path}
                      className={`border ${cat.id === "lovable-apps" ? "bg-primary/5 border-primary/30 hover:border-primary/60 hover:shadow-lg hover:shadow-primary/10" : `${cat.bgClass} hover:bg-card/60`} cursor-pointer transition-all group relative`}
                      onClick={() => navigate(app.path, { state: { fromERP: true } })}
                    >
                      <CardContent className={`${cat.id === "lovable-apps" ? "p-5" : "p-4"}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className={`font-semibold text-foreground group-hover:text-primary transition-colors truncate ${cat.id === "lovable-apps" ? "text-base" : "text-sm"}`}>
                                {app.name}
                              </p>
                              {typeBadge(app.type)}
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2">{app.description}</p>
                          </div>
                          <div className="flex items-center gap-1 ml-2 shrink-0">
                            <button
                              onClick={(e) => { e.stopPropagation(); togglePin(app.path); }}
                              className="p-1 hover:bg-muted rounded transition-colors"
                              title={pinnedApps.includes(app.path) ? "Unpin" : "Pin"}
                            >
                              {pinnedApps.includes(app.path) ? (
                                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                              ) : (
                                <StarOff className="w-3.5 h-3.5 text-muted-foreground" />
                              )}
                            </button>
                            <ExternalLink className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="space-y-1">
                  {cat.apps.map((app) => (
                    <div
                      key={app.path}
                      onClick={() => navigate(app.path, { state: { fromERP: true } })}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border ${cat.bgClass} hover:bg-card/60 cursor-pointer transition-all group`}
                    >
                      <div className="flex-1 min-w-0 flex items-center gap-3">
                        <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors whitespace-nowrap">{app.name}</p>
                        {typeBadge(app.type)}
                        <p className="text-xs text-muted-foreground truncate hidden sm:block">{app.description}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={(e) => { e.stopPropagation(); togglePin(app.path); }}
                          className="p-1 hover:bg-muted rounded transition-colors"
                        >
                          {pinnedApps.includes(app.path) ? (
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          ) : (
                            <StarOff className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          )}
                        </button>
                        <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}

          {filteredCategories.length === 0 && (
            <div className="text-center py-16">
              <Search className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No apps found for &ldquo;{search}&rdquo;</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ERPControlCenter;
