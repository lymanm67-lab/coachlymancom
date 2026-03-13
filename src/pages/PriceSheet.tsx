import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DollarSign, TrendingUp, Info, Loader2 } from "lucide-react";

interface PriceItem {
  program: string;
  category: string;
  price: string;
  priceId: string;
  justification: string;
  tier: "entry" | "mid" | "premium" | "flagship";
}

const priceSheet: PriceItem[] = [
  // Faith & Culture
  {
    program: "Sacred Greeks™ Movement",
    category: "Faith & Culture",
    price: "Free (Lead Gen)",
    priceId: "—",
    tier: "entry",
    justification: "Primary brand awareness funnel. Drives traffic to paid programs, podcast, and Sacred Greeks Life App. Value is in audience building, not direct revenue.",
  },
  {
    program: "The PROOF™ Framework",
    category: "Faith & Culture",
    price: "$500 – $1,500",
    priceId: "—",
    tier: "entry",
    justification: "Workshop-style offering. $500 for self-paced digital, $1,500 for live facilitated sessions. Comparable to niche apologetics courses and cultural leadership workshops.",
  },
  {
    program: "Sacred Greeks™ Life App",
    category: "Faith & Culture",
    price: "Free (Lead Gen) → $19.99/mo Premium",
    priceId: "—",
    tier: "entry",
    justification: "Free tier drives community growth and funnel entry. Optional $19.99/mo premium tier for exclusive devotionals, live coaching calls, and accountability tools. Comparable to faith apps (Hallow $12.99/mo, Pray.com $9.99/mo). Premium pricing reflects added Greek-specific coaching value.",
  },
  {
    program: "Sacred Greeks™ Podcast",
    category: "Faith & Culture",
    price: "Free (Lead Gen)",
    priceId: "—",
    tier: "entry",
    justification: "Content marketing asset. Drives authority, SEO, and email list growth. Monetizable through sponsorships at scale (est. $500–$2,000/episode at 5K+ downloads).",
  },

  // Compliance & HR
  {
    program: "Engage Me Business Suite",
    category: "Compliance & HR",
    price: "$8,000 – $25,000",
    priceId: "price_1T66E7KM3bFtsNWNtseXTsfa",
    tier: "flagship",
    justification: "Full-stack employee engagement system. $8K base for small orgs (< 25 employees), $15K mid for 25–100, $25K enterprise with ongoing support. Comparable to boutique HR consulting firms charging $10K–$30K for similar scope. High ROI: clients report 40%+ turnover reduction.",
  },
  {
    program: "Compliance Power Day™",
    category: "Compliance & HR",
    price: "$5,500 – $7,500",
    priceId: "price_1T66E8KM3bFtsNWNIsisLZ9O",
    tier: "premium",
    justification: "One-day intensive on-site. $5,500 base, $7,500 with follow-up report. Market rate for compliance consultants is $3K–$10K/day. This is competitively priced given the mock audit + training + action plan deliverables. A single failed DODD audit costs agencies $50K+ in remediation.",
  },
  {
    program: "Business Clarity Intensive™",
    category: "Compliance & HR",
    price: "$3,500 – $5,500",
    priceId: "price_1T66EAKM3bFtsNWNU0zDDuwu",
    tier: "mid",
    justification: "Half-day ($3,500) or full-day ($5,500) deep dive. Comparable to EOS/Traction implementer day rates ($3K–$7K). Delivers custom growth roadmap with 30-day implementation plan. High perceived value for agency owners stuck in operations.",
  },
  {
    program: "5S Growth Accelerator™",
    category: "Compliance & HR",
    price: "$7,500 – $18,000",
    priceId: "price_1T66ECKM3bFtsNWNiYolOFtv",
    tier: "flagship",
    justification: "4–12 week implementation program. $7,500 for 4-week sprint, $12K for 8-week, $18K for 12-week with ongoing coaching. Executive coaching programs typically run $10K–$25K. This bundles systems design + leadership coaching, offering strong value.",
  },

  // Business & Personal Growth
  {
    program: "Business Transformation System",
    category: "Business Growth",
    price: "$9,000 – $12,000",
    priceId: "price_1T66EEKM3bFtsNWNEOsKgF4g",
    tier: "flagship",
    justification: "End-to-end growth system. Basic 6–8 weeks ($9K), Advanced 12 weeks ($10.5K), Premier with retreat + ongoing ($12K). Comparable to Scaling Up / EOS implementations ($8K–$15K). Includes complete audit, systems design, and executive coaching.",
  },
  {
    program: "Monetize Me™",
    category: "Business Growth",
    price: "$3,000 – $5,000",
    priceId: "price_1T66EGKM3bFtsNWNoVb6SuL1",
    tier: "mid",
    justification: "Expertise-to-offer packaging program. $3K entry for framework + templates, $5K 'scale up' with funnel buildout and done-for-you upgrades. Online course/coaching packaging programs typically run $2K–$8K. Strong ROI if clients launch even one $500+ offer.",
  },
  {
    program: "FAST Training",
    category: "Business Growth",
    price: "$2,000 – $10,000",
    priceId: "price_1T66EHKM3bFtsNWN5otuBsqs",
    tier: "mid",
    justification: "Sales acceleration training. Wide range reflects group size (5 vs. 50 people) and customization level. Corporate sales training market averages $1,500–$5,000/person. Group pricing at $2K–$10K total is highly competitive.",
  },
  {
    program: "START Training",
    category: "Business Growth",
    price: "$2,500 – $12,000",
    priceId: "price_1T66EJKM3bFtsNWNhqa7hT4V",
    tier: "mid",
    justification: "Speaker transformation program. $2,500 digital self-paced, $6K with group coaching, $12K done-with-you including manuscript and launch strategy. Speaker coaching programs range $3K–$15K. This is well-positioned for the mid-market.",
  },

  // Tools & Resources
  {
    program: "Story Casting School",
    category: "Tools & Resources",
    price: "$1,500 – $8,000",
    priceId: "price_1T66EKKM3bFtsNWN6NWKsj9Y",
    tier: "mid",
    justification: "$1,500 self-paced, $4K with 1-on-1 coaching, $8K done-for-you with manuscript feedback + launch strategy. Book coaching programs typically run $2K–$10K. The story-to-stage angle adds unique value vs. pure ghostwriting services.",
  },
  {
    program: "The F.O.C.U.S. Planner™",
    category: "Tools & Resources",
    price: "$49.99",
    priceId: "price_1T66EQKM3bFtsNWNIldIcOAJ",
    tier: "entry",
    justification: "Physical/digital planner product. Premium planners (Full Focus, Panda, Clever Fox) sell for $30–$60. At $49.99, this is competitively positioned in the premium tier with the brand authority of Dr. Montgomery. High margin, scalable product.",
  },
  {
    program: "The 5 Persona Blueprint™",
    category: "Tools & Resources",
    price: "$750",
    priceId: "price_1T66EMKM3bFtsNWNkxruoSoi",
    tier: "entry",
    justification: "Team assessment and engagement typing system. Comparable to DISC ($150–$500/person) and StrengthsFinder team packages ($500–$1,500). At $750 for the full blueprint, it's accessible for small teams while maintaining perceived value.",
  },
  {
    program: "Engagement Persona Dojo™",
    category: "Tools & Resources",
    price: "$750 – $1,250",
    priceId: "price_1T66EOKM3bFtsNWNWpnNjAle",
    tier: "mid",
    justification: "$750 for up to 10 employees with reports and debrief. $1,250 for expanded teams with coaching follow-up. Employee assessment tools (Gallup Q12, Culture Index) charge $200–$500/person. This flat-rate model is attractive for budget-conscious agency owners.",
  },
];

const tierColors: Record<string, string> = {
  entry: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  mid: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  premium: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  flagship: "bg-purple-500/10 text-purple-600 border-purple-500/20",
};

const tierLabels: Record<string, string> = {
  entry: "Entry",
  mid: "Mid-Tier",
  premium: "Premium",
  flagship: "Flagship",
};

const PriceSheet = () => {
  const { checking, isAdmin } = useRequireAdmin();

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!isAdmin) return null;

  const categories = [...new Set(priceSheet.map((p) => p.category))];

  const totalRevenuePotential = priceSheet.reduce((sum, item) => {
    const match = item.price.match(/[\d,]+/g);
    if (!match) return sum;
    const highest = Math.max(...match.map((n) => parseInt(n.replace(/,/g, ""))));
    return sum + (isNaN(highest) ? 0 : highest);
  }, 0);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Price Sheet | Admin | CoachLyman</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Header />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">
            Program Price Sheet
          </h1>
          <p className="text-muted-foreground text-lg">
            Fair market pricing with competitive justifications — admin only
          </p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6 text-center">
              <DollarSign className="w-6 h-6 text-accent mx-auto mb-2" />
              <p className="text-2xl font-bold">{priceSheet.length}</p>
              <p className="text-xs text-muted-foreground">Total Programs</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <TrendingUp className="w-6 h-6 text-accent mx-auto mb-2" />
              <p className="text-2xl font-bold">${totalRevenuePotential.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Max Revenue (1 client each)</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-2xl font-bold">{priceSheet.filter((p) => p.tier === "flagship").length}</p>
              <p className="text-xs text-muted-foreground">Flagship Programs</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-2xl font-bold">{categories.length}</p>
              <p className="text-xs text-muted-foreground">Categories</p>
            </CardContent>
          </Card>
        </div>

        {/* Price tables by category */}
        {categories.map((category) => {
          const items = priceSheet.filter((p) => p.category === category);
          return (
            <Card key={category} className="mb-8">
              <CardHeader>
                <CardTitle className="text-xl">{category}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[200px]">Program</TableHead>
                        <TableHead className="w-[100px]">Tier</TableHead>
                        <TableHead className="w-[160px]">Fair Market Price</TableHead>
                        <TableHead className="w-[140px]">Stripe Price ID</TableHead>
                        <TableHead>Justification</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-semibold">{item.program}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={tierColors[item.tier]}>
                              {tierLabels[item.tier]}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-bold text-accent whitespace-nowrap">
                            {item.price}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {item.priceId}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground leading-relaxed max-w-md">
                            {item.justification}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Methodology note */}
        <Card className="border-accent/20 bg-accent/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold mb-2">Pricing Methodology</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• <strong>Entry tier:</strong> Low-barrier products that build the funnel — planners, assessments, free content</li>
                  <li>• <strong>Mid tier:</strong> Core revenue drivers — workshops, courses, group programs ($1K–$5K)</li>
                  <li>• <strong>Premium tier:</strong> High-touch intensives — on-site days, deep dives ($5K–$10K)</li>
                  <li>• <strong>Flagship tier:</strong> Signature transformations — multi-week implementations, enterprise suites ($8K–$25K)</li>
                  <li>• All prices benchmarked against comparable offerings in executive coaching, HR consulting, and leadership development markets</li>
                  <li>• Pricing reflects Dr. Montgomery's unique positioning at the intersection of faith, compliance, and leadership — a niche with limited direct competition</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PriceSheet;
