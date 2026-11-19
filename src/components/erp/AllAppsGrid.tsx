import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Search, Star, StarOff, ExternalLink, ChevronRight,
  Rocket, Briefcase, Megaphone, Target, BookOpen, GraduationCap,
  Users, Bot, Wrench, Heart, Shield, FileText, Compass, Layers,
  Globe, DollarSign, Plane, ShoppingBag, Clapperboard, Building,
  Church, Monitor, UserCheck, Podcast,
  Presentation, Radio, Images, FileSignature, Handshake, Mail, Mic, Scissors,
} from "lucide-react";

type AppItem = { name: string; path: string; description: string; type: "app" | "admin" | "public" | "tool" };
type Category = { id: string; label: string; icon: React.ElementType; colorClass: string; apps: AppItem[] };

const categories: Category[] = [
  {
    id: "lovable-apps", label: "My Lovable Apps", icon: Rocket, colorClass: "text-primary",
    apps: [
      { name: "Prism Budget", path: "/prism-budget", description: "Financial control system", type: "app" },
      { name: "FocusOS", path: "/focusos-app", description: "Productivity OS", type: "app" },
      { name: "Focused Driven Coach", path: "/focus-driven-coaching", description: "Coaching platform", type: "app" },
      { name: "Montgomery Family Trust", path: "/financial-command-center", description: "Trust vault", type: "app" },
      { name: "Story Cast Academy", path: "/content-admin", description: "Content academy", type: "app" },
      { name: "SacredGreeks Life", path: "/sacredgreeks-site", description: "Greek life platform", type: "app" },
      { name: "FocusOS HR", path: "/focusos-hr", description: "HR compliance", type: "app" },
      { name: "Dove Love Travel", path: "/gifts", description: "Travel experiences", type: "app" },
      { name: "Destto Resellz", path: "/gift-shop", description: "Product marketplace", type: "app" },
    ],
  },
  {
    id: "business", label: "Business Ops", icon: Briefcase, colorClass: "text-sky-400",
    apps: [
      { name: "Clients", path: "/clients", description: "Client management", type: "admin" },
      { name: "Invoices", path: "/invoices", description: "Billing", type: "admin" },
      { name: "Documents", path: "/admin/documents", description: "All documents", type: "admin" },
      { name: "Proposals", path: "/admin/proposals", description: "Create and send proposals", type: "admin" },
      { name: "Agreements", path: "/admin/agreements", description: "Contracts and e-sign", type: "admin" },
      { name: "PASS", path: "/admin/pass", description: "Speaking gig pipeline, reports and branding audit", type: "admin" },
      { name: "Products", path: "/products", description: "Product catalog", type: "public" },
      { name: "Price Sheet", path: "/price-sheet", description: "Pricing", type: "public" },
    ],
  },
  {
    id: "marketing", label: "Marketing", icon: Megaphone, colorClass: "text-amber-400",
    apps: [
      { name: "Marketing Dept", path: "/admin/marketing", description: "Campaign HQ", type: "admin" },
      { name: "Social Scheduler", path: "/admin/scheduler", description: "Social media calendar", type: "admin" },
      { name: "Viral Lab", path: "/admin/viral-lab", description: "Hook templates + AI reel coach", type: "admin" },
      { name: "SEO Dashboard", path: "/seo-dashboard", description: "SEO tracking", type: "admin" },
      { name: "Newsletter Studio", path: "/admin/newsletter", description: "Compose, templates and previews", type: "admin" },
      { name: "Broadcasts", path: "/admin/broadcasts", description: "Email & SMS", type: "admin" },
      { name: "YouTube Growth", path: "/admin/marketing/creation?tab=outliers", description: "Outliers, niches, thumbnails, channel tracker, title score", type: "admin" },
      { name: "A/B Testing", path: "/admin/ab-testing", description: "Split tests", type: "admin" },
      { name: "Analytics", path: "/admin/marketing-analytics", description: "Performance", type: "admin" },
    ],
  },
  {
    id: "funnels", label: "Sales & Funnels", icon: Target, colorClass: "text-rose-400",
    apps: [
      { name: "AI Sales Coach", path: "/admin/sales-coach", description: "Score call transcripts (COD rubric)", type: "admin" },
      { name: "Auction Campaign Playbook", path: "/admin/auction-playbook", description: "96-hour scarcity launch generator", type: "admin" },
      { name: "Slide Studio", path: "/admin/slides", description: "AI decks, themes, present, share, PowerPoint", type: "admin" },
      { name: "Card Decline Recovery", path: "/admin/financing-recovery", description: "Recover failed Stripe charges", type: "admin" },
      { name: "Client Financing", path: "/admin/financing", description: "Affirm, Klarna, Afterpay, BNPL config", type: "admin" },
      { name: "Funnel Manager", path: "/admin/funnels", description: "Manage funnels", type: "admin" },
      { name: "Funnel Analytics", path: "/admin/funnel-analytics", description: "Performance data", type: "admin" },
      { name: "Strategy Call", path: "/strategy-call", description: "Booking page", type: "public" },
    ],
  },
  {
    id: "content", label: "Content & Media", icon: BookOpen, colorClass: "text-violet-400",
    apps: [
      { name: "Content Studio", path: "/content-admin", description: "Content workflow", type: "admin" },
      { name: "Clip Studio", path: "/clip-studio", description: "Cut short clips from long video", type: "tool" },
      { name: "Flipbooks", path: "/admin/flipbooks", description: "Page-turn readers from PDFs", type: "admin" },
      { name: "PodcastOS Studio", path: "/podcastos", description: "Transcript editing, AI producer, shows and RSS", type: "admin" },
      { name: "Blog", path: "/blog", description: "Published articles", type: "public" },
      { name: "Audio Library", path: "/audio-library", description: "Audio hub", type: "public" },
      { name: "Image Generator", path: "/image-generator", description: "AI images", type: "tool" },
      { name: "Video Generator", path: "/video-generator", description: "AI video", type: "tool" },
      { name: "Pitchloop Recorder", path: "/pitchloop", description: "Screen + face recorder with shareable library", type: "tool" },
      { name: "Site Directory", path: "/directory", description: "Searchable index of every page on the site", type: "tool" },
    ],
  },
  {
    id: "ai", label: "AI & Automation", icon: Bot, colorClass: "text-cyan-400",
    apps: [
      { name: "AI Workers", path: "/ai-workers", description: "AI agents", type: "admin" },
      { name: "AI Provider Settings", path: "/admin/ai-settings", description: "Toggle providers, test keys", type: "admin" },
      { name: "Dev Pool Reporter", path: "/admin/dev-pool", description: "Log Lovable spend to shared pool", type: "admin" },
      { name: "Workflow Office", path: "/workflow-office-system", description: "Automation", type: "admin" },
      { name: "EngageMe Suite", path: "/engage-me-suite", description: "Engagement", type: "tool" },
    ],
  },
  {
    id: "community", label: "Community", icon: GraduationCap, colorClass: "text-emerald-400",
    apps: [
      { name: "Network", path: "/network", description: "Community home", type: "public" },
      { name: "Courses", path: "/admin/courses", description: "Course management", type: "admin" },
      { name: "Learning Tracks", path: "/admin/tracks", description: "Build packaged tracks (Coursiv-style)", type: "admin" },
      { name: "Tracks Catalog", path: "/tracks", description: "Public learning track catalog", type: "public" },
      { name: "Events", path: "/admin/events", description: "Event management", type: "admin" },
      { name: "Affiliates", path: "/admin/affiliates", description: "Partner management", type: "admin" },
    ],
  },
  {
    id: "live", label: "Live & Webinars", icon: Radio, colorClass: "text-orange-400",
    apps: [
      { name: "WebinarOS", path: "/admin/webinaros", description: "Simulated-live webinars, reminders, replay", type: "admin" },
      { name: "Live Engagement", path: "/admin/engagement", description: "Live polls, Q&A and QR join", type: "admin" },
    ],
  },
];

const PINNED_KEY = "erp-pinned-apps";

const AllAppsGrid = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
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

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return categories
      .map((cat) => ({
        ...cat,
        apps: cat.apps.filter((a) => a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)),
      }))
      .filter((cat) => cat.apps.length > 0);
  }, [search]);

  const pinnedItems = useMemo(() => {
    return categories.flatMap((c) => c.apps).filter((a) => pinnedApps.includes(a.path));
  }, [pinnedApps]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search all apps..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-card/50"
          />
        </div>
      </div>

      {/* Pinned */}
      {pinnedItems.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase mb-2">⭐ Pinned</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {pinnedItems.map((app) => (
              <Card
                key={app.path}
                className="bg-card/80 border-primary/20 hover:border-primary/40 cursor-pointer transition-colors"
                onClick={() => navigate(app.path)}
              >
                <CardContent className="p-3 text-center">
                  <p className="text-xs font-medium text-foreground truncate">{app.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Categories */}
      {filtered.map((cat) => (
        <div key={cat.id}>
          <h3 className={`text-xs font-semibold uppercase mb-2 flex items-center gap-1.5 ${cat.colorClass}`}>
            <cat.icon className="w-3.5 h-3.5" />
            {cat.label}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {cat.apps.map((app) => (
              <Card
                key={app.path}
                className="bg-card/60 border-border/30 hover:border-border/60 cursor-pointer transition-colors group"
                onClick={() => navigate(app.path)}
              >
                <CardContent className="p-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{app.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{app.description}</p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); togglePin(app.path); }}
                    className="text-muted-foreground hover:text-amber-400 transition-colors"
                  >
                    {pinnedApps.includes(app.path) ? <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> : <StarOff className="w-3.5 h-3.5" />}
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AllAppsGrid;
