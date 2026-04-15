import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Palette, Type, Target, Users } from "lucide-react";

const BRAND_PILLARS = [
  {
    name: "Sacred Greeks™",
    audience: "Pastors, Youth Leaders, Greek Life Advisors",
    color: "bg-amber-500",
    textColor: "text-amber-500",
    borderColor: "border-amber-500/30",
    tagline: "Bridge faith and fraternity with purpose",
    keywords: ["Faith", "Greek Life", "Youth Ministry", "P.R.O.O.F.™"],
  },
  {
    name: "Focused Driven Coaching",
    audience: "Entrepreneurs, Agency Owners, Coaches",
    color: "bg-teal-500",
    textColor: "text-teal-500",
    borderColor: "border-teal-500/30",
    tagline: "Clarity for your calling. Systems for your mission.",
    keywords: ["Business Growth", "Compliance", "HR", "FocusOS"],
  },
  {
    name: "Faith-based Leadership",
    audience: "Faith Leaders, Ministry Teams, Nonprofits",
    color: "bg-accent",
    textColor: "text-accent",
    borderColor: "border-accent/30",
    tagline: "Lead with conviction. Serve with excellence.",
    keywords: ["Leadership", "Ministry", "Stewardship", "Vision"],
  },
];

const BRAND_FONTS = [
  { role: "Headings", family: "Sora", weight: "Bold / Semibold" },
  { role: "Body", family: "Inter", weight: "Regular / Medium" },
  { role: "Accent", family: "Sora", weight: "Light / Regular" },
];

const BRAND_COLORS = [
  { name: "Primary", swatch: "bg-primary", label: "Navy Blue" },
  { name: "Accent", swatch: "bg-accent", label: "Gold" },
  { name: "Secondary", swatch: "bg-secondary", label: "Teal" },
  { name: "Background", swatch: "bg-background border border-border", label: "Dark Navy" },
  { name: "Foreground", swatch: "bg-foreground", label: "Light" },
  { name: "Muted", swatch: "bg-muted", label: "Slate" },
];

export function BrandGuidelinesCard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-accent/20 to-primary/20 border border-accent/20">
          <Palette className="w-6 h-6 text-accent" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Brand Guidelines</h2>
          <p className="text-muted-foreground text-sm">Visual identity, typography, and messaging standards at a glance</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Color Palette */}
        <Card className="border-border/50">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-accent" />
              <h3 className="font-semibold text-sm">Color Palette</h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {BRAND_COLORS.map((c) => (
                <div key={c.name} className="space-y-1.5">
                  <div className={`w-full h-10 rounded-lg ${c.swatch}`} />
                  <p className="text-[10px] font-medium text-foreground">{c.name}</p>
                  <p className="text-[9px] text-muted-foreground">{c.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Typography */}
        <Card className="border-border/50">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Type className="w-4 h-4 text-accent" />
              <h3 className="font-semibold text-sm">Typography</h3>
            </div>
            <div className="space-y-3">
              {BRAND_FONTS.map((f) => (
                <div key={f.role} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/30 border border-border/30">
                  <div>
                    <p className="text-xs font-medium text-foreground">{f.role}</p>
                    <p className="text-[10px] text-muted-foreground">{f.weight}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">{f.family}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Brand Pillars */}
      <Card className="border-border/50">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-accent" />
            <h3 className="font-semibold text-sm">Brand Pillars</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BRAND_PILLARS.map((pillar) => (
              <div key={pillar.name} className={`p-4 rounded-xl border ${pillar.borderColor} bg-gradient-to-br from-background to-muted/20 space-y-3`}>
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${pillar.color}`} />
                  <h4 className={`text-sm font-bold ${pillar.textColor}`}>{pillar.name}</h4>
                </div>
                <p className="text-xs text-muted-foreground italic">"{pillar.tagline}"</p>
                <div className="flex items-center gap-1.5">
                  <Users className="w-3 h-3 text-muted-foreground shrink-0" />
                  <p className="text-[10px] text-muted-foreground">{pillar.audience}</p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {pillar.keywords.map((kw) => (
                    <Badge key={kw} variant="secondary" className="text-[9px] bg-background/50 border-border/30">{kw}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default BrandGuidelinesCard;
