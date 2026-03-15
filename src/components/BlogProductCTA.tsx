import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, Shield, Target, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/** Pillar-aware product recommendations shown at the bottom of blog posts */

interface Product {
  title: string;
  description: string;
  path: string;
  price: string;
  pillar: string;
  icon: typeof BookOpen;
}

const PRODUCTS: Product[] = [
  // Coaching
  { title: "The Story Casting Cheat Sheet™", description: "Craft your signature story that converts audiences into clients.", path: "/funnel/story-casting-cheat-sheet", price: "$27", pillar: "coaching", icon: Target },
  { title: "The Monetize Me Starter Map™", description: "Turn your expertise into a monetizable coaching offer.", path: "/funnel/monetize-me-starter-map", price: "$27", pillar: "coaching", icon: Target },
  { title: "The FAST Sales Accelerator™", description: "Close more deals with proven sales frameworks.", path: "/funnel/fast-sales-accelerator", price: "$27", pillar: "coaching", icon: Target },
  { title: "The Speaker Launch Playbook™", description: "Land paid speaking gigs and build your platform.", path: "/funnel/speaker-launch-playbook", price: "$27", pillar: "coaching", icon: Target },
  { title: "The Clarity Roadmap Workbook™", description: "Map out your next 90 days with precision.", path: "/funnel/clarity-roadmap-workbook", price: "$27", pillar: "coaching", icon: Target },
  { title: "Harmony in the Hustle™", description: "Balance high performance with sustainable rhythms.", path: "/funnel/harmony-in-the-hustle", price: "$27", pillar: "coaching", icon: Target },
  { title: "7-Minute Success Journal™", description: "Daily journaling system for focused leaders.", path: "/funnel/7-minute-success-journal", price: "$19", pillar: "coaching", icon: Target },
  // Compliance
  { title: "Focused Driven™ Agency Blueprint", description: "Build a compliant, scalable DODD agency from scratch.", path: "/funnel/focused-driven-agency", price: "$37", pillar: "compliance", icon: Shield },
  { title: "The 5S Diagnostic Starter™", description: "Diagnose operational gaps before your next audit.", path: "/funnel/5s-diagnostic-starter", price: "$37", pillar: "compliance", icon: Shield },
  { title: "The Mock Audit Survival Kit™", description: "Pass your next mock audit with zero citations.", path: "/funnel/mock-audit-survival-kit", price: "$37", pillar: "compliance", icon: Shield },
  { title: "FOCUS Six Sigma™", description: "Apply Six Sigma principles to disability services.", path: "/funnel/focus-six-sigma", price: "$47", pillar: "compliance", icon: Shield },
  { title: "The Business Audit Blueprint™", description: "Comprehensive audit prep system for agency owners.", path: "/funnel/business-audit-blueprint", price: "$37", pillar: "compliance", icon: Shield },
  { title: "Ad Campaign Simulator™", description: "Practice building compliant ad campaigns risk-free.", path: "/funnel/ad-campaign-simulator", price: "$37", pillar: "compliance", icon: Shield },
  // Faith
  { title: "Sacred Not Sinful™", description: "Reclaim your identity at the intersection of faith and sexuality.", path: "/funnel/sacred-not-sinful", price: "$27", pillar: "faith", icon: BookOpen },
  { title: "Shattered Masks™", description: "Break free from the masks that hold you back.", path: "/funnel/shattered-masks", price: "$27", pillar: "faith", icon: BookOpen },
  { title: "The Faith & Fraternity Field Guide™", description: "Navigate Greek life with faith-centered leadership.", path: "/funnel/faith-fraternity-field-guide", price: "$19", pillar: "faith", icon: BookOpen },
  { title: "The Engagement Pulse Scorecard™", description: "Measure and grow your community engagement.", path: "/funnel/engagement-pulse-scorecard", price: "$27", pillar: "faith", icon: BookOpen },
  { title: "The 5 Persona Quick-Type Quiz™", description: "Discover your leadership persona and unlock your strengths.", path: "/funnel/5-persona-quick-type-quiz", price: "$27", pillar: "faith", icon: BookOpen },
];

/** Map blog categories to pillars */
const CATEGORY_TO_PILLAR: Record<string, string> = {
  coaching: "coaching",
  leadership: "coaching",
  business: "coaching",
  entrepreneurship: "coaching",
  "personal development": "coaching",
  compliance: "compliance",
  dodd: "compliance",
  agency: "compliance",
  operations: "compliance",
  faith: "faith",
  "greek life": "faith",
  spirituality: "faith",
  identity: "faith",
  "sacred greeks": "faith",
};

function getPillarFromCategory(category: string): string {
  const lower = category.toLowerCase();
  return CATEGORY_TO_PILLAR[lower] || "coaching"; // default to coaching
}

function getRecommendedProducts(category: string, count = 3): Product[] {
  const pillar = getPillarFromCategory(category);
  const pillarProducts = PRODUCTS.filter((p) => p.pillar === pillar);
  // Shuffle and pick
  const shuffled = [...pillarProducts].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

const PILLAR_LABELS: Record<string, { label: string; color: string }> = {
  coaching: { label: "Coaching Tools", color: "bg-primary/10 text-primary" },
  compliance: { label: "Compliance Tools", color: "bg-emerald-500/10 text-emerald-600" },
  faith: { label: "Faith Resources", color: "bg-amber-500/10 text-amber-600" },
};

export function BlogProductCTA({ category }: { category: string }) {
  const pillar = getPillarFromCategory(category);
  const products = getRecommendedProducts(category, 3);
  const pillarInfo = PILLAR_LABELS[pillar] || PILLAR_LABELS.coaching;

  if (products.length === 0) return null;

  return (
    <section className="mt-12 mb-8 py-8 px-6 rounded-2xl border bg-card/50">
      <div className="flex items-center gap-2 mb-1">
        <Sparkles className="w-5 h-5 text-accent" />
        <h3 className="text-lg font-bold">Recommended for You</h3>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Based on this article, you might find these {pillarInfo.label.toLowerCase()} helpful.
      </p>
      <div className="grid sm:grid-cols-3 gap-4">
        {products.map((product) => (
          <Link key={product.path} to={product.path}>
            <Card className="h-full group hover:border-accent/40 transition-all hover:shadow-md">
              <CardContent className="p-4 flex flex-col h-full">
                <div className="flex items-center gap-2 mb-2">
                  <product.icon className="w-4 h-4 text-accent shrink-0" />
                  <Badge variant="secondary" className={`text-[10px] ${pillarInfo.color}`}>
                    {pillarInfo.label}
                  </Badge>
                </div>
                <h4 className="font-semibold text-sm group-hover:text-accent transition-colors mb-1">
                  {product.title}
                </h4>
                <p className="text-xs text-muted-foreground flex-1 mb-3">
                  {product.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-accent">{product.price}</span>
                  <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-accent p-0">
                    View <ArrowRight className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <div className="text-center mt-4">
        <Link to="/products">
          <Button variant="link" className="text-sm text-muted-foreground gap-1">
            Browse all products & services <ArrowRight className="w-3 h-3" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
