import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, ExternalLink, Compass } from "lucide-react";

// Auto-generated list from src/routes/*.tsx (static, non-parameterized routes).
const ALL_ROUTES: string[] = [
  "/", "/ad-launch-playbook", "/admin", "/admin/ab-testing", "/admin/affiliates",
  "/admin/agreements", "/admin/ai-settings", "/admin/auction-playbook",
  "/admin/audio-library", "/admin/book", "/admin/bopa", "/admin/bopa/opportunities",
  "/admin/bopa/pipeline", "/admin/bopa/reports", "/admin/broadcasts",
  "/admin/campaign-playbook", "/admin/content", "/admin/content-retargeting",
  "/admin/courses", "/admin/deck-generator", "/admin/documents",
  "/admin/email-templates", "/admin/engagement", "/admin/erp", "/admin/events",
  "/admin/financing", "/admin/financing-recovery", "/admin/flipbooks",
  "/admin/funnel-analytics", "/admin/funnels", "/admin/icf-importer",
  "/admin/lifecycle-campaigns", "/admin/marketing-analytics", "/admin/marketing-map",
  "/admin/pass", "/admin/pass/branding-audit", "/admin/pass/opportunities",
  "/admin/pass/pipeline", "/admin/pass/reports", "/admin/proposals",
  "/admin/quick-send", "/admin/quick-send/picker", "/admin/remix",
  "/admin/reputation", "/admin/sales-coach", "/admin/scheduler",
  "/admin/scheduling", "/admin/screendrop/popout", "/admin/seo-landing-pages",
  "/admin/social-proof", "/admin/tracks", "/admin/utm-builder", "/admin/viral-lab",
  "/admin/webinar", "/admin/marketing", "/admin/marketing/team",
  "/admin/marketing/campaigns", "/admin/marketing/creation",
  "/admin/marketing/research", "/admin/marketing/automation",
  "/admin/marketing/ai-toolbox", "/admin/marketing/feedback",
  "/admin/marketing/settings", "/admin/marketing/campaigns-list",
  "/admin/marketing/launch-center", "/admin/marketing/weekly",
  "/admin/marketing/content-studio", "/admin/marketing/translation",
  "/admin/marketing/assets", "/admin/marketing/prompts",
  "/admin/marketing/avatar-studio", "/admin/marketing/agent-pipelines",
  "/admin/marketing/social-workflows", "/admin/marketing/market-research",
  "/admin/marketing/opportunity-engine", "/admin/marketing/ai-research",
  "/admin/marketing/query-terminal-demo", "/admin/marketing/inbox",
  "/affiliate", "/affiliate/dashboard", "/ai-workers", "/apply",
  "/audio-library", "/audio-library/subscribe", "/blog", "/book", "/books",
  "/case-studies", "/certification", "/clarity-app",
  "/clarity-app/persona-builder", "/clarity-suite", "/clients", "/coaching",
  "/coaching-for-coaches", "/compliance", "/compliance-accelerator",
  "/compliance-scorecard", "/compliance-training", "/content-admin",
  "/data-deletion", "/dodd-ebook", "/ebook/coachs-first-90-days",
  "/ebook/i-cant-to-i-will", "/ebook/mask-you-wear-at-work",
  "/ebook/proof-pastoral-guide", "/ebook/sacred-greeks-field-guide",
  "/email/preferences", "/engage-me-suite", "/enterprise", "/example-articles",
  "/faq", "/faqs", "/financial-command-center", "/find-your-market",
  "/focus-driven-coaching", "/focused-driven-coaching",
  "/focused-driven-compliance", "/focusos-app", "/focusos-hr", "/free-guide",
  "/free-tools", "/gateway", "/gift-shop", "/gifts", "/history",
  "/image-generator", "/integrations", "/invoices", "/join",
  "/leadership-assessment", "/leadership-coaching", "/login", "/loom-demo",
  "/market-report-2026", "/media-gallery", "/network", "/network/communities",
  "/network/courses", "/network/events", "/network/membership",
  "/network/profile", "/network/referrals", "/onboarding", "/partners", "/pay",
  "/payment-canceled", "/payment-success", "/pitchloop", "/podcast", "/press",
  "/price-sheet", "/pricing", "/prism-budget", "/prism-budget/dashboard",
  "/privacy-policy", "/products", "/quizzes", "/rejection-advantage",
  "/rejection-advantage/assessment", "/rejection-advantage/certificate",
  "/rejection-advantage/challenge", "/rejection-advantage/cold-leads",
  "/rejection-advantage/daily", "/rejection-advantage/dashboard",
  "/rejection-advantage/journal", "/rejection-advantage/leaderboard",
  "/rejection-advantage/masks", "/rejection-advantage/scenarios",
  "/rejection-advantage/shield", "/rejection-advantage/simulator",
  "/rejection-advantage/value-score", "/rejection-advantage/wisdom",
  "/rejection-resilience", "/reset-password", "/results", "/reviews/submit",
  "/roi-calculator", "/sacred-greeks", "/sacred-greeks-assessment",
  "/sacred-not-sinful", "/sacredgreeks-site", "/seo-dashboard",
  "/shattered-masks-assessment", "/social-inbox", "/start-here",
  "/strategy-call", "/success", "/summit", "/team", "/teleprompter",
  "/teleprompter/remote", "/terms-of-service", "/tracks", "/training",
  "/tts-demo", "/video-generator", "/webinar", "/why-coach-lyman",
  "/workflow-office-system",
];

function categorize(path: string): string {
  if (path === "/") return "Home";
  const seg = path.split("/")[1];
  const map: Record<string, string> = {
    "admin": "Admin",
    "rejection-advantage": "Rejection Advantage",
    "network": "Leadership Network",
    "ebook": "Ebooks",
    "audio-library": "Audio",
    "clarity-app": "Clarity App",
    "prism-budget": "Prism Budget",
    "teleprompter": "Teleprompter",
    "affiliate": "Affiliates",
  };
  if (map[seg]) return map[seg];
  if (path.startsWith("/admin/marketing")) return "Marketing";
  return "Public Site";
}

function labelize(path: string): string {
  if (path === "/") return "Home";
  const last = path.split("/").filter(Boolean).pop() || path;
  return last
    .replace(/[-_/]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function SiteDirectory() {
  const [q, setQ] = useState("");

  const grouped = useMemo(() => {
    const filtered = ALL_ROUTES.filter((p) =>
      p.toLowerCase().includes(q.toLowerCase().trim()),
    );
    const groups: Record<string, string[]> = {};
    for (const p of filtered) {
      const cat = categorize(p);
      (groups[cat] ||= []).push(p);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [q]);

  const total = ALL_ROUTES.length;
  const shown = grouped.reduce((sum, [, arr]) => sum + arr.length, 0);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Site Directory | Coach Lyman</title>
        <meta name="description" content="Quick-access index of every page in the Coach Lyman platform." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="container mx-auto px-4 py-10 max-w-6xl">
        <header className="mb-8 flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center">
            <Compass className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">Site Directory</h1>
            <p className="text-muted-foreground mt-1">
              Every page in one place. Search by name or path and jump straight there.
            </p>
          </div>
        </header>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            autoFocus
            placeholder="Search pages, e.g. funnels, gateway, admin/erp..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-10 h-11"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Showing {shown} of {total} pages
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {grouped.map(([cat, paths]) => (
            <Card key={cat}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  <span>{cat}</span>
                  <Badge variant="secondary">{paths.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {paths.map((p) => (
                  <Link
                    key={p}
                    to={p}
                    className="group flex items-center justify-between gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors"
                  >
                    <span className="font-medium truncate">{labelize(p)}</span>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono truncate">
                      {p}
                      <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </span>
                  </Link>
                ))}
              </CardContent>
            </Card>
          ))}
          {grouped.length === 0 && (
            <p className="text-muted-foreground col-span-full text-center py-12">
              No pages match "{q}".
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
