import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Search, Compass, Sparkles, GraduationCap, Heart, Shield, Crown,
  Users, BookOpen, Wrench, ClipboardList, Target, Megaphone,
  Briefcase, FileText, BarChart3, Settings, UserCircle, Scale,
  Rocket, ArrowRight, ChevronDown, Plus, MoreVertical, RotateCcw,
} from "lucide-react";
import { publicRoutes } from "@/routes/publicRoutes";
import { adminRoutes } from "@/routes/adminRoutes";

type Item = { path: string; label: string; desc?: string };
type Group = {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  color: string; // text color class
  ring: string;  // border / hover ring
  items: Item[];
};

// Curated, journey-based grouping. Visitors first, members next, admin last.
const GROUPS: Group[] = [
  {
    id: "start",
    title: "Start Here",
    subtitle: "New visitor? Pick your path.",
    icon: Sparkles, color: "text-primary", ring: "border-primary/30 hover:border-primary/60",
    items: [
      { path: "/", label: "Home" },
      { path: "/gateway", label: "Audience Gateway", desc: "Pick your journey" },
      { path: "/start-here", label: "Start Here" },
      { path: "/why-coach-lyman", label: "Why Coach Lyman" },
      { path: "/case-studies", label: "Case Studies" },
      { path: "/results", label: "Results & Wins" },
      { path: "/strategy-call", label: "Book a Strategy Call" },
      { path: "/apply", label: "Apply to Work With Us" },
    ],
  },
  {
    id: "coaching",
    title: "Coaching Programs",
    subtitle: "Leadership and executive coaching.",
    icon: GraduationCap, color: "text-amber-400", ring: "border-amber-400/30 hover:border-amber-400/60",
    items: [
      { path: "/coaching", label: "Coaching Overview" },
      { path: "/leadership-coaching", label: "Leadership Coaching" },
      { path: "/coaching-for-coaches", label: "Coaching for Coaches" },
      { path: "/focus-driven-coaching", label: "Focus Driven Coaching" },
      { path: "/focused-driven-coaching", label: "Focused Driven Coaching" },
      { path: "/clarity-app", label: "Clarity App" },
      { path: "/clarity-suite", label: "Clarity Suite" },
      { path: "/clarity-app/persona-builder", label: "Persona Builder" },
    ],
  },
  {
    id: "compliance",
    title: "Compliance & HR",
    subtitle: "Training, scorecards and HR systems.",
    icon: Shield, color: "text-teal-400", ring: "border-teal-400/30 hover:border-teal-400/60",
    items: [
      { path: "/compliance", label: "Compliance Overview" },
      { path: "/compliance-training", label: "Compliance Training" },
      { path: "/compliance-accelerator", label: "Compliance Accelerator" },
      { path: "/compliance-scorecard", label: "Compliance Scorecard" },
      { path: "/focused-driven-compliance", label: "Focused Driven Compliance" },
      { path: "/focusos-hr", label: "FocusOS HR" },
    ],
  },
  {
    id: "faith",
    title: "Faith & Sacred Greeks",
    subtitle: "Faith-based leadership content.",
    icon: Heart, color: "text-rose-400", ring: "border-rose-400/30 hover:border-rose-400/60",
    items: [
      { path: "/sacred-greeks", label: "Sacred Greeks" },
      { path: "/sacredgreeks-site", label: "Sacred Greeks Hub" },
      { path: "/sacred-not-sinful", label: "Sacred Not Sinful" },
      { path: "/sacred-greeks-assessment", label: "Sacred Greeks Assessment" },
      { path: "/ebook/sacred-greeks-field-guide", label: "Field Guide eBook" },
      { path: "/ebook/proof-pastoral-guide", label: "PROOF Pastoral Guide" },
    ],
  },
  {
    id: "rejection",
    title: "Rejection Advantage",
    subtitle: "Behavioral resilience suite.",
    icon: Crown, color: "text-violet-400", ring: "border-violet-400/30 hover:border-violet-400/60",
    items: [
      { path: "/rejection-advantage", label: "Overview" },
      { path: "/rejection-advantage/dashboard", label: "Dashboard" },
      { path: "/rejection-advantage/assessment", label: "Assessment" },
      { path: "/rejection-advantage/daily", label: "Daily Practice" },
      { path: "/rejection-advantage/challenge", label: "30-Day Challenge" },
      { path: "/rejection-advantage/journal", label: "Journal" },
      { path: "/rejection-advantage/scenarios", label: "Scenarios" },
      { path: "/rejection-advantage/simulator", label: "Simulator" },
      { path: "/rejection-advantage/cold-leads", label: "Cold Lead Engine" },
      { path: "/rejection-advantage/masks", label: "Masks" },
      { path: "/rejection-advantage/shield", label: "Shield" },
      { path: "/rejection-advantage/value-score", label: "Value Score" },
      { path: "/rejection-advantage/wisdom", label: "Wisdom" },
      { path: "/rejection-advantage/leaderboard", label: "Leaderboard" },
      { path: "/rejection-advantage/certificate", label: "Certificate" },
      { path: "/rejection-resilience", label: "Resilience Pillar" },
      { path: "/shattered-masks-assessment", label: "Shattered Masks Assessment" },
    ],
  },
  {
    id: "network",
    title: "Leadership Network",
    subtitle: "Membership community.",
    icon: Users, color: "text-cyan-400", ring: "border-cyan-400/30 hover:border-cyan-400/60",
    items: [
      { path: "/network", label: "Network Home" },
      { path: "/network/membership", label: "Membership" },
      { path: "/network/communities", label: "Communities" },
      { path: "/network/courses", label: "Courses" },
      { path: "/network/events", label: "Events" },
      { path: "/network/profile", label: "My Profile" },
      { path: "/network/referrals", label: "Referrals" },
      { path: "/join", label: "Join Community" },
      { path: "/team", label: "Team Hub" },
    ],
  },
  {
    id: "learn",
    title: "Learn & Read",
    subtitle: "Tracks, books, audio and blog.",
    icon: BookOpen, color: "text-emerald-400", ring: "border-emerald-400/30 hover:border-emerald-400/60",
    items: [
      { path: "/tracks", label: "Learning Tracks" },
      { path: "/books", label: "Books" },
      { path: "/audio-library", label: "Audio Library" },
      { path: "/audio-library/subscribe", label: "Audio Subscription" },
      { path: "/podcast", label: "Podcast" },
      { path: "/blog", label: "Blog" },
      { path: "/example-articles", label: "Example Articles" },
      { path: "/training", label: "Training Catalog" },
      { path: "/certification", label: "Certification" },
      { path: "/dodd-ebook", label: "DODD eBook" },
      { path: "/ebook/coachs-first-90-days", label: "Coach's First 90 Days" },
      { path: "/ebook/i-cant-to-i-will", label: "I Can't to I Will" },
      { path: "/ebook/mask-you-wear-at-work", label: "Mask You Wear At Work" },
      { path: "/free-guide", label: "Free Guide" },
      { path: "/leadership-assessment", label: "Leadership Assessment" },
      { path: "/quizzes", label: "Quizzes" },
    ],
  },
  {
    id: "tools",
    title: "Free Tools",
    subtitle: "Generators, calculators, recorders.",
    icon: Wrench, color: "text-sky-400", ring: "border-sky-400/30 hover:border-sky-400/60",
    items: [
      { path: "/free-tools", label: "Free Tools Hub" },
      { path: "/roi-calculator", label: "ROI Calculator" },
      { path: "/find-your-market", label: "Find Your Market" },
      { path: "/image-generator", label: "Image Generator" },
      { path: "/video-generator", label: "Video Generator" },
      { path: "/teleprompter", label: "Teleprompter" },
      { path: "/teleprompter/remote", label: "Teleprompter Remote" },
      { path: "/pitchloop", label: "Pitchloop Recorder" },
      { path: "/loom-demo", label: "Loom Demo" },
      { path: "/tts-demo", label: "Text to Speech Demo" },
    ],
  },
  {
    id: "products",
    title: "Apps & Products",
    subtitle: "Embedded platforms and shops.",
    icon: Rocket, color: "text-pink-400", ring: "border-pink-400/30 hover:border-pink-400/60",
    items: [
      { path: "/products", label: "All Products" },
      { path: "/prism-budget", label: "Prism Budget" },
      { path: "/prism-budget/dashboard", label: "Prism Dashboard" },
      { path: "/focusos-app", label: "FocusOS App" },
      { path: "/financial-command-center", label: "Financial Command Center" },
      { path: "/engage-me-suite", label: "EnGAGE Me Suite" },
      { path: "/workflow-office-system", label: "Workflow Office System" },
      { path: "/ai-workers", label: "AI Workers" },
      { path: "/gifts", label: "Gifts" },
      { path: "/gift-shop", label: "Gift Shop" },
      { path: "/media-gallery", label: "Media Gallery" },
    ],
  },
  {
    id: "pricing",
    title: "Pricing & Booking",
    subtitle: "Plans, payment and scheduling.",
    icon: Target, color: "text-orange-400", ring: "border-orange-400/30 hover:border-orange-400/60",
    items: [
      { path: "/pricing", label: "Pricing" },
      { path: "/price-sheet", label: "Price Sheet" },
      { path: "/book", label: "Book a Call" },
      { path: "/pay", label: "Pay Now" },
      { path: "/payment-success", label: "Payment Success" },
      { path: "/payment-canceled", label: "Payment Canceled" },
      { path: "/enterprise", label: "Enterprise" },
      { path: "/partners", label: "Partners" },
    ],
  },

  // ===== ADMIN =====
  {
    id: "admin-hub",
    title: "Admin Hub",
    subtitle: "Operations center.",
    icon: Briefcase, color: "text-primary", ring: "border-primary/40 hover:border-primary/70",
    items: [
      { path: "/admin", label: "Admin Dashboard" },
      { path: "/admin/erp", label: "ERP Control Center" },
      { path: "/content-admin", label: "Content Studio" },
      { path: "/admin/ai-settings", label: "AI Settings" },
      { path: "/admin/dev-pool", label: "Dev Pool Reporter" },
      { path: "/admin/scheduling", label: "Scheduling" },
      { path: "/admin/scheduler", label: "Social Scheduler" },
      { path: "/admin/events", label: "Events" },
      { path: "/admin/courses", label: "Courses" },
      { path: "/admin/tracks", label: "Learning Tracks" },
      { path: "/admin/financing", label: "Financing" },
      { path: "/admin/financing-recovery", label: "Financing Recovery" },
      { path: "/admin/audio-library", label: "Audio Library Admin" },
      { path: "/admin/flipbooks", label: "Flipbooks" },
      { path: "/admin/book", label: "Booking Admin" },
      { path: "/admin/webinar", label: "Webinar Admin" },
      { path: "/admin/icf-importer", label: "ICF Importer" },
      { path: "/admin/screendrop/popout", label: "Screendrop Popout" },
    ],
  },
  {
    id: "admin-sales",
    title: "Sales & CRM",
    subtitle: "Pipeline, deals, documents.",
    icon: FileText, color: "text-amber-400", ring: "border-amber-400/40 hover:border-amber-400/70",
    items: [
      { path: "/admin/bopa", label: "BOPA Pipeline" },
      { path: "/admin/bopa/opportunities", label: "BOPA Opportunities" },
      { path: "/admin/bopa/pipeline", label: "BOPA Board" },
      { path: "/admin/bopa/reports", label: "BOPA Reports" },
      { path: "/admin/pass", label: "PASS Pipeline" },
      { path: "/admin/pass/opportunities", label: "PASS Opportunities" },
      { path: "/admin/pass/pipeline", label: "PASS Board" },
      { path: "/admin/pass/reports", label: "PASS Reports" },
      { path: "/admin/pass/branding-audit", label: "Branding Audit" },
      { path: "/admin/sales-coach", label: "AI Sales Coach" },
      { path: "/admin/proposals", label: "Proposals" },
      { path: "/admin/agreements", label: "Agreements" },
      { path: "/admin/documents", label: "Documents" },
      { path: "/admin/quick-send", label: "Quick Send" },
      { path: "/admin/quick-send/picker", label: "Quick Send Picker" },
      { path: "/admin/affiliates", label: "Affiliates" },
      { path: "/clients", label: "Clients" },
      { path: "/invoices", label: "Invoices" },
    ],
  },
  {
    id: "admin-marketing",
    title: "Marketing HQ",
    subtitle: "Campaigns, content, social.",
    icon: Megaphone, color: "text-rose-400", ring: "border-rose-400/40 hover:border-rose-400/70",
    items: [
      { path: "/admin/marketing", label: "Marketing Dashboard" },
      { path: "/admin/marketing/team", label: "AI Marketing Team" },
      { path: "/admin/marketing/campaigns", label: "Campaigns Hub" },
      { path: "/admin/marketing/campaigns-list", label: "Campaigns List" },
      { path: "/admin/marketing/launch-center", label: "Launch Center" },
      { path: "/admin/marketing/creation", label: "Creation Hub" },
      { path: "/admin/marketing/content-studio", label: "Content Studio" },
      { path: "/admin/marketing/assets", label: "Asset Brief Builder" },
      { path: "/admin/marketing/prompts", label: "Prompt Vault" },
      { path: "/admin/marketing/avatar-studio", label: "AI Avatar Studio" },
      { path: "/admin/marketing/translation", label: "Translation Hub" },
      { path: "/admin/marketing/research", label: "Research Hub" },
      { path: "/admin/marketing/market-research", label: "Market Research" },
      { path: "/admin/marketing/ai-research", label: "AI Research" },
      { path: "/admin/marketing/opportunity-engine", label: "Opportunity Engine" },
      { path: "/admin/marketing/automation", label: "Automation Hub" },
      { path: "/admin/marketing/agent-pipelines", label: "Agent Pipelines" },
      { path: "/admin/marketing/social-workflows", label: "Social Workflows" },
      { path: "/admin/marketing/inbox", label: "Social Inbox" },
      { path: "/admin/marketing/ai-toolbox", label: "AI Toolbox" },
      { path: "/admin/marketing/weekly", label: "Weekly Report" },
      { path: "/admin/marketing/feedback", label: "Feedback" },
      { path: "/admin/marketing/settings", label: "Marketing Settings" },
      { path: "/admin/marketing/query-terminal-demo", label: "Query Terminal Demo" },
      { path: "/social-inbox", label: "Public Social Inbox" },
    ],
  },
  {
    id: "admin-content",
    title: "Content & Campaigns",
    subtitle: "Funnels, broadcasts, playbooks.",
    icon: ClipboardList, color: "text-violet-400", ring: "border-violet-400/40 hover:border-violet-400/70",
    items: [
      { path: "/admin/content", label: "Content Library" },
      { path: "/admin/funnels", label: "Funnels" },
      { path: "/admin/lifecycle-campaigns", label: "Lifecycle Campaigns" },
      { path: "/admin/campaign-playbook", label: "Campaign Playbook" },
      { path: "/admin/auction-playbook", label: "Auction Playbook" },
      { path: "/ad-launch-playbook", label: "Ad Launch Playbook" },
      { path: "/admin/broadcasts", label: "Broadcasts (Email/SMS)" },
      { path: "/admin/email-templates", label: "Email Templates" },
      { path: "/admin/content-retargeting", label: "Content Retargeting" },
      { path: "/admin/deck-generator", label: "Deck Generator" },
      { path: "/admin/viral-lab", label: "Viral Lab" },
      { path: "/admin/remix", label: "Remix Studio" },
      { path: "/admin/social-proof", label: "Social Proof" },
      { path: "/admin/reputation", label: "Reputation Manager" },
      { path: "/admin/engagement", label: "Engagement" },
    ],
  },
  {
    id: "admin-analytics",
    title: "Analytics & Growth",
    subtitle: "Numbers, SEO and experiments.",
    icon: BarChart3, color: "text-cyan-400", ring: "border-cyan-400/40 hover:border-cyan-400/70",
    items: [
      { path: "/admin/marketing-analytics", label: "Marketing Analytics" },
      { path: "/admin/marketing-map", label: "Marketing Map" },
      { path: "/admin/funnel-analytics", label: "Funnel Analytics" },
      { path: "/admin/ab-testing", label: "A/B Testing" },
      { path: "/admin/utm-builder", label: "UTM Builder" },
      { path: "/admin/seo-landing-pages", label: "SEO Landing Pages" },
      { path: "/seo-dashboard", label: "SEO Dashboard" },
      { path: "/market-report-2026", label: "Market Report 2026" },
      { path: "/success", label: "Success Dashboard" },
      { path: "/history", label: "Activity History" },
    ],
  },

  // ===== ACCOUNT / SYSTEM =====
  {
    id: "account",
    title: "Account",
    subtitle: "Sign in, profile, preferences.",
    icon: UserCircle, color: "text-foreground", ring: "border-border hover:border-primary/50",
    items: [
      { path: "/login", label: "Login" },
      { path: "/reset-password", label: "Reset Password" },
      { path: "/onboarding", label: "Onboarding" },
      { path: "/affiliate", label: "Affiliate Signup" },
      { path: "/affiliate/dashboard", label: "Affiliate Dashboard" },
      { path: "/email/preferences", label: "Email Preferences" },
      { path: "/integrations", label: "Integrations" },
      { path: "/summit", label: "Summit" },
      { path: "/webinar", label: "Webinar Registration" },
      { path: "/press", label: "Press" },
      { path: "/faq", label: "FAQ" },
      { path: "/faqs", label: "FAQs" },
    ],
  },
  {
    id: "legal",
    title: "Legal",
    subtitle: "Policies and data.",
    icon: Scale, color: "text-muted-foreground", ring: "border-border hover:border-muted-foreground",
    items: [
      { path: "/privacy-policy", label: "Privacy Policy" },
      { path: "/terms-of-service", label: "Terms of Service" },
      { path: "/data-deletion", label: "Data Deletion" },
    ],
  },
];

export default function SiteDirectory() {
  const [q, setQ] = useState("");
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set(GROUPS.map((g) => g.id)));
  const [overrides, setOverrides] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem("directoryOverrides");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("directoryOverrides", JSON.stringify(overrides));
    } catch {}
  }, [overrides]);

  const assign = (path: string, groupId: string) =>
    setOverrides((prev) => ({ ...prev, [path]: groupId }));
  const unassign = (path: string) =>
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[path];
      return next;
    });

  const toggle = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const collapseAll = () => setCollapsed(new Set(GROUPS.map((g) => g.id)));
  const expandAll = () => setCollapsed(new Set());
  const query = q.toLowerCase().trim();


  // Auto-discover any route not already listed in a curated group.
  // Keeps the curated structure but ensures every new page added to the
  // route configs automatically shows up here without manual edits.
  const autoGroups = useMemo<Group[]>(() => {
    const curated = new Set<string>();
    GROUPS.forEach((g) => g.items.forEach((it) => curated.add(it.path)));

    const humanize = (path: string) =>
      path
        .replace(/^\//, "")
        .split("/")
        .filter(Boolean)
        .map((seg) =>
          seg
            .replace(/:/g, "")
            .replace(/-/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase()),
        )
        .join(" / ") || "Home";

    const toItems = (routes: { path: string }[]) =>
      routes
        .map((r) => r.path)
        .filter((p) => !p.includes(":") && p !== "*" && !curated.has(p))
        .sort()
        .map((p) => ({ path: p, label: humanize(p) }));

    const publicExtras = toItems(publicRoutes);
    const adminExtras = toItems(adminRoutes);

    const extras: Group[] = [];
    if (publicExtras.length) {
      extras.push({
        id: "auto-public",
        title: "More Pages",
        subtitle: "Recently added public pages (auto-discovered).",
        icon: Plus,
        color: "text-emerald-400",
        ring: "border-emerald-400/30 hover:border-emerald-400/60",
        items: publicExtras,
      });
    }
    if (adminExtras.length) {
      extras.push({
        id: "auto-admin",
        title: "More Admin Pages",
        subtitle: "Recently added admin pages (auto-discovered).",
        icon: Plus,
        color: "text-orange-400",
        ring: "border-orange-400/30 hover:border-orange-400/60",
        items: adminExtras,
      });
    }
    return extras;
  }, []);

  // Apply user overrides: move auto-discovered items into their chosen curated group.
  const ALL_GROUPS = useMemo<Group[]>(() => {
    const valid = new Set([...GROUPS.map((g) => g.id), "auto-public", "auto-admin"]);
    // Build a quick lookup of every item (auto + curated) and where it currently sits.
    const merged = [...GROUPS, ...autoGroups].map((g) => ({ ...g, items: [...g.items] }));
    const indexById = new Map(merged.map((g, i) => [g.id, i]));

    Object.entries(overrides).forEach(([path, targetId]) => {
      if (!valid.has(targetId) || !indexById.has(targetId)) return;
      // Find current location
      for (const grp of merged) {
        const idx = grp.items.findIndex((it) => it.path === path);
        if (idx >= 0) {
          if (grp.id === targetId) return; // already there
          const [moved] = grp.items.splice(idx, 1);
          merged[indexById.get(targetId)!].items.push(moved);
          return;
        }
      }
    });

    // Drop empty auto groups after moves
    return merged.filter((g) => !g.id.startsWith("auto-") || g.items.length > 0);
  }, [autoGroups, overrides]);

  const filteredGroups = useMemo(() => {
    if (!query) return ALL_GROUPS;
    return ALL_GROUPS
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (it) =>
            it.label.toLowerCase().includes(query) ||
            it.path.toLowerCase().includes(query) ||
            (it.desc?.toLowerCase().includes(query) ?? false) ||
            g.title.toLowerCase().includes(query),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [query, ALL_GROUPS]);

  const totalItems = ALL_GROUPS.reduce((n, g) => n + g.items.length, 0);
  const shownItems = filteredGroups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Site Directory | Coach Lyman</title>
        <meta name="description" content="Searchable index of every page on the Coach Lyman platform, grouped by what you want to do." />
        <meta name="robots" content="noindex" />
      </Helmet>

      {/* Hero */}
      <div className="border-b bg-gradient-to-br from-primary/10 via-background to-background">
        <div className="container mx-auto px-4 py-10 max-w-6xl">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
              <Compass className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold">Site Directory</h1>
              <p className="text-muted-foreground mt-1">
                Every page, grouped by what you want to do. Search or jump straight in.
              </p>
            </div>
          </div>

          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              autoFocus
              placeholder="Search pages: pricing, funnels, rejection, admin/erp..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-10 h-12 text-base"
            />
            <p className="text-xs text-muted-foreground mt-2">
              {shownItems} of {totalItems} pages
              {query && ` matching "${q}"`}
            </p>
          </div>

          {/* Section jump chips */}
          {!query && (
            <div className="mt-5 flex flex-wrap gap-2">
              {ALL_GROUPS.map((g) => (
                <a
                  key={g.id}
                  href={`#${g.id}`}
                  className="text-xs px-3 py-1.5 rounded-full border bg-card hover:bg-accent transition-colors flex items-center gap-1.5"
                >
                  <g.icon className={`w-3.5 h-3.5 ${g.color}`} />
                  {g.title}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-6xl space-y-8">
        {filteredGroups.length === 0 && (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              No pages match "{q}". Try a shorter term.
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-end gap-2 -mt-4">
          <button
            onClick={expandAll}
            className="text-xs px-3 py-1.5 rounded-md border bg-card hover:bg-accent transition-colors"
          >
            Expand all
          </button>
          <button
            onClick={collapseAll}
            className="text-xs px-3 py-1.5 rounded-md border bg-card hover:bg-accent transition-colors"
          >
            Collapse all
          </button>
        </div>

        {filteredGroups.map((g) => {
          const Icon = g.icon;
          const isCollapsed = collapsed.has(g.id) && !query;
          return (
            <section key={g.id} id={g.id} className="scroll-mt-20">
              <Card className={`overflow-hidden transition-colors ${g.ring}`}>
                <button
                  type="button"
                  onClick={() => toggle(g.id)}
                  aria-expanded={!isCollapsed}
                  aria-controls={`${g.id}-content`}
                  className="w-full text-left"
                >
                  <CardHeader className={`pb-3 bg-card/50 hover:bg-accent/40 transition-colors ${isCollapsed ? '' : 'border-b'}`}>
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg bg-card border flex items-center justify-center ${g.color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{g.title}</CardTitle>
                          <CardDescription className="text-xs">{g.subtitle}</CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{g.items.length}</Badge>
                        <ChevronDown
                          className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`}
                        />
                      </div>
                    </div>
                  </CardHeader>
                </button>
                {!isCollapsed && (
                  <CardContent id={`${g.id}-content`} className="p-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                      {g.items.map((it) => {
                        const isOverridden = !!overrides[it.path];
                        return (
                          <div
                            key={it.path}
                            className="group relative flex items-center gap-1 rounded-md text-sm hover:bg-accent transition-colors border border-transparent hover:border-border"
                          >
                            <Link
                              to={it.path}
                              className="flex-1 min-w-0 flex items-center justify-between gap-2 px-3 py-2"
                            >
                              <div className="flex-1 min-w-0">
                                <div className="font-medium truncate flex items-center gap-1.5">
                                  {it.label}
                                  {isOverridden && (
                                    <span className="text-[9px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-primary/15 text-primary">
                                      moved
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-muted-foreground font-mono truncate">
                                  {it.path}
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                            </Link>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button
                                  type="button"
                                  aria-label="Move to group"
                                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1.5 mr-1 rounded hover:bg-background"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <MoreVertical className="w-3.5 h-3.5 text-muted-foreground" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="max-h-80 overflow-y-auto">
                                <DropdownMenuLabel className="text-xs">Move to group</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {GROUPS.map((target) => {
                                  const TIcon = target.icon;
                                  return (
                                    <DropdownMenuItem
                                      key={target.id}
                                      onClick={() => assign(it.path, target.id)}
                                      className="text-xs gap-2"
                                    >
                                      <TIcon className={`w-3.5 h-3.5 ${target.color}`} />
                                      {target.title}
                                    </DropdownMenuItem>
                                  );
                                })}
                                {isOverridden && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => unassign(it.path)}
                                      className="text-xs gap-2 text-muted-foreground"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                      Reset to auto-discovered
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                )}
              </Card>
            </section>
          );
        })}

        <p className="text-center text-xs text-muted-foreground pt-4">
          New pages auto-appear under "More Pages". Hover any item and click the menu to move it into a curated group. Choices save to this browser.
        </p>
      </div>
    </div>
  );
}
