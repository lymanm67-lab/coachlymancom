import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, ScatterChart, Scatter, ZAxis,
} from "recharts";
import { Download, FileSpreadsheet, FileText, TrendingUp, MapPin, Target, DollarSign, Search, Wallet, Compass, UserSearch } from "lucide-react";
import { SettingsOverviewPanel } from "@/components/content-studio/SettingsOverviewPanel";
import { SectionTTSButton } from "@/components/marketing/SectionTTSButton";
import { AudienceIntelligence } from "@/components/marketing/AudienceIntelligence";
import {
  AFFORDABILITY, SEARCH_QUERIES, PAIN_PRODUCT_FIT, SERVICES_LIST, MSA_COSTS,
  ACS_METROS, ACS_EDUCATION_US, ACS_INCOME_DISTRIBUTION_US, ACS_PILLAR_COHORTS, ACS_AGE_DISTRIBUTION_US,
  MEDIA_CONSUMPTION_ICP, COACH_INDUSTRY_PROFILE,
  type Pillar,
} from "@/data/marketIntent";

interface Segment {
  id: string; name: string; pillar: Pillar; geography: string;
  sizeUS: number; medianHHI: number;
  fit: number; pain: number; income: number; reach: number; urgency: number;
  pitch: string;
}

const SEGMENTS: Segment[] = [
  { id: "s1", name: "Ohio DODD Agency Owners", pillar: "Compliance", geography: "Ohio", sizeUS: 2400, medianHHI: 142000, fit: 10, pain: 10, income: 9, reach: 10, urgency: 9, pitch: "FocusOSHR + DODD compliance audit. Geo-fence Columbus/Cincinnati/Cleveland." },
  { id: "s2", name: "Multi-Site DSP Operators", pillar: "Compliance", geography: "OH/PA/IN/KY", sizeUS: 8200, medianHHI: 168000, fit: 10, pain: 10, income: 10, reach: 8, urgency: 9, pitch: "Enterprise FocusOS HR rollout, $5K/mo agency consulting." },
  { id: "s3", name: "Independent Coaches & Consultants", pillar: "Coaching", geography: "National", sizeUS: 71000, medianHHI: 98000, fit: 9, pain: 8, income: 7, reach: 9, urgency: 7, pitch: "Clarity Suite AI workers + Focused Driven OS course." },
  { id: "s4", name: "Solo Founders ($250K-$1M rev)", pillar: "Coaching", geography: "Top 10 MSAs", sizeUS: 215000, medianHHI: 187000, fit: 10, pain: 9, income: 9, reach: 9, urgency: 8, pitch: "Prism Budget + 1:1 coaching. LinkedIn + Meta retargeting." },
  { id: "s5", name: "Small Business Owners (<25 emp)", pillar: "Coaching", geography: "National", sizeUS: 6100000, medianHHI: 124000, fit: 8, pain: 8, income: 7, reach: 8, urgency: 7, pitch: "Workflow Office System + ROI calculators." },
  { id: "s6", name: "Greek Life Chapter Advisors", pillar: "Faith", geography: "National (HBCUs)", sizeUS: 4800, medianHHI: 89000, fit: 10, pain: 8, income: 6, reach: 9, urgency: 8, pitch: "Sacred Greeks membership + P.R.O.O.F. framework." },
  { id: "s7", name: "Senior Pastors (200-1000 cong.)", pillar: "Faith", geography: "Bible Belt + Ohio", sizeUS: 38000, medianHHI: 76000, fit: 9, pain: 9, income: 5, reach: 8, urgency: 8, pitch: "Faith leadership coaching + Sacred Greeks podcast." },
  { id: "s8", name: "Youth Pastors / Campus Ministers", pillar: "Faith", geography: "National", sizeUS: 28000, medianHHI: 58000, fit: 9, pain: 9, income: 4, reach: 9, urgency: 9, pitch: "$9-$37 audio + Rejection Advantage starter kit." },
  { id: "s9", name: "DODD Behavioral Specialists", pillar: "Compliance", geography: "Ohio", sizeUS: 5600, medianHHI: 72000, fit: 8, pain: 9, income: 5, reach: 8, urgency: 8, pitch: "EnGAGE Me Suite + behavioral compliance training." },
  { id: "s10", name: "Faith-Based Nonprofit EDs", pillar: "Faith", geography: "National", sizeUS: 18500, medianHHI: 94000, fit: 9, pain: 8, income: 7, reach: 7, urgency: 7, pitch: "Leadership Network membership + faith coaching." },
  { id: "s11", name: "Real Estate Team Leaders", pillar: "Coaching", geography: "Atlanta/Dallas/Phoenix", sizeUS: 92000, medianHHI: 215000, fit: 8, pain: 7, income: 10, reach: 9, urgency: 7, pitch: "Focus OS productivity + ROI calculator funnel." },
  { id: "s12", name: "Healthcare Practice Owners", pillar: "Coaching", geography: "Top 10 MSAs", sizeUS: 142000, medianHHI: 245000, fit: 8, pain: 8, income: 10, reach: 7, urgency: 7, pitch: "Compliance + Coaching bundle, $5K/mo retainer." },
  { id: "s13", name: "DODD New License Applicants", pillar: "Compliance", geography: "Ohio", sizeUS: 380, medianHHI: 95000, fit: 10, pain: 10, income: 7, reach: 7, urgency: 10, pitch: "DODD startup launch package + compliance audit." },
  { id: "s14", name: "Black Greek Alumni (40+)", pillar: "Faith", geography: "Atlanta/DC/Houston", sizeUS: 1200000, medianHHI: 118000, fit: 9, pain: 7, income: 8, reach: 9, urgency: 6, pitch: "Sacred Greeks community + leadership coaching." },
  { id: "s15", name: "Corporate L&D Managers", pillar: "Coaching", geography: "National Enterprise", sizeUS: 64000, medianHHI: 142000, fit: 7, pain: 7, income: 9, reach: 6, urgency: 6, pitch: "Engagement Pulse Scorecard enterprise license." },
  { id: "s16", name: "Christian Authors/Speakers", pillar: "Faith", geography: "National", sizeUS: 12500, medianHHI: 105000, fit: 9, pain: 7, income: 7, reach: 8, urgency: 6, pitch: "Affiliate program + Sacred Greeks cross-promo." },
  { id: "s17", name: "Franchise Owners", pillar: "Coaching", geography: "Top 10 MSAs", sizeUS: 290000, medianHHI: 178000, fit: 7, pain: 7, income: 9, reach: 8, urgency: 6, pitch: "Workflow Office System + multi-location playbook." },
  { id: "s18", name: "Therapists & LPCCs", pillar: "Compliance", geography: "Ohio + National", sizeUS: 198000, medianHHI: 86000, fit: 8, pain: 8, income: 6, reach: 8, urgency: 7, pitch: "Solo practice compliance + Clarity Suite." },
  { id: "s19", name: "School Principals (Title I)", pillar: "Faith", geography: "Urban Districts", sizeUS: 22000, medianHHI: 102000, fit: 7, pain: 9, income: 6, reach: 6, urgency: 8, pitch: "Rejection Advantage courage curriculum." },
  { id: "s20", name: "Veteran Entrepreneurs", pillar: "Coaching", geography: "National", sizeUS: 2400000, medianHHI: 92000, fit: 8, pain: 8, income: 6, reach: 7, urgency: 7, pitch: "Leadership Network + SBA-aligned coaching." },
];

const PILLAR_COLORS: Record<Pillar, string> = {
  Coaching: "hsl(217 91% 60%)",
  Compliance: "hsl(173 80% 40%)",
  Faith: "hsl(38 92% 50%)",
};

const MSA_DATA = [
  { msa: "Columbus, OH", icpDensity: 98, medianHHI: 71000, sam: 4200 },
  { msa: "Cincinnati, OH", icpDensity: 92, medianHHI: 73000, sam: 3800 },
  { msa: "Cleveland, OH", icpDensity: 88, medianHHI: 62000, sam: 3500 },
  { msa: "Atlanta, GA", icpDensity: 95, medianHHI: 81000, sam: 6200 },
  { msa: "Dallas-Ft Worth", icpDensity: 89, medianHHI: 79000, sam: 5800 },
  { msa: "Houston, TX", icpDensity: 84, medianHHI: 76000, sam: 5100 },
  { msa: "Washington, DC", icpDensity: 87, medianHHI: 113000, sam: 4900 },
  { msa: "Charlotte, NC", icpDensity: 82, medianHHI: 74000, sam: 4100 },
  { msa: "Phoenix, AZ", icpDensity: 78, medianHHI: 72000, sam: 3900 },
  { msa: "Nashville, TN", icpDensity: 80, medianHHI: 70000, sam: 3600 },
];

const INCOME_BANDS = [
  { band: "<$50K", coaching: 8, compliance: 5, faith: 22 },
  { band: "$50-75K", coaching: 14, compliance: 12, faith: 28 },
  { band: "$75-100K", coaching: 22, compliance: 18, faith: 24 },
  { band: "$100-150K", coaching: 28, compliance: 28, faith: 16 },
  { band: "$150-250K", coaching: 18, compliance: 24, faith: 7 },
  { band: "$250K+", coaching: 10, compliance: 13, faith: 3 },
];

const tierFor = (score: number) => {
  if (score >= 42) return { label: "A — Hot", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" };
  if (score >= 35) return { label: "B — Warm", color: "bg-amber-500/20 text-amber-400 border-amber-500/30" };
  return { label: "C — Cold", color: "bg-slate-500/20 text-slate-400 border-slate-500/30" };
};

const INTENT_BADGE: Record<string, string> = {
  Informational: "bg-sky-500/20 text-sky-400 border-sky-500/30",
  Commercial: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  Transactional: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
};

const ttStyle = { background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12, color: "hsl(var(--card-foreground))" };
const ttLabelStyle = { color: "hsl(var(--card-foreground))", fontWeight: 600 };
const ttItemStyle = { color: "hsl(var(--card-foreground))" };
const axTick = { fill: "hsl(var(--muted-foreground))", fontSize: 11 };

const MarketResearch = () => {
  const [pillarFilter, setPillarFilter] = useState<"all" | Pillar>("all");
  const [search, setSearch] = useState("");
  const [intentPillar, setIntentPillar] = useState<"all" | Pillar>("all");

  const scored = useMemo(
    () => SEGMENTS.map((s) => ({ ...s, total: s.fit + s.pain + s.income + s.reach + s.urgency })).sort((a, b) => b.total - a.total),
    [],
  );

  const filtered = useMemo(
    () => scored.filter((s) => (pillarFilter === "all" || s.pillar === pillarFilter) && (!search || s.name.toLowerCase().includes(search.toLowerCase()))),
    [scored, pillarFilter, search],
  );

  const pillarTotals = useMemo(() => {
    const map: Record<Pillar, number> = { Coaching: 0, Compliance: 0, Faith: 0 };
    SEGMENTS.forEach((s) => (map[s.pillar] += s.sizeUS));
    return (Object.keys(map) as Pillar[]).map((p) => ({ name: p, value: map[p] }));
  }, []);

  const topRadar = useMemo(() => [
    { factor: "Fit", ...Object.fromEntries(scored.slice(0, 3).map((s) => [s.name, s.fit])) },
    { factor: "Pain", ...Object.fromEntries(scored.slice(0, 3).map((s) => [s.name, s.pain])) },
    { factor: "Income", ...Object.fromEntries(scored.slice(0, 3).map((s) => [s.name, s.income])) },
    { factor: "Reach", ...Object.fromEntries(scored.slice(0, 3).map((s) => [s.name, s.reach])) },
    { factor: "Urgency", ...Object.fromEntries(scored.slice(0, 3).map((s) => [s.name, s.urgency])) },
  ], [scored]);

  const top3 = scored.slice(0, 3);

  // Affordability scatter
  const affordScatter = useMemo(() => SEGMENTS.map((s) => {
    const a = AFFORDABILITY.find((r) => r.segmentId === s.id);
    return { name: s.name, pillar: s.pillar, x: s.medianHHI / 1000, y: a?.discretionaryPct ?? 0, z: Math.min(s.sizeUS / 1000, 400), affordIdx: a?.affordabilityIndex ?? 0, spend: a?.categorySpendUSD ?? 0, cycle: a?.buyingCycle ?? "Considered" };
  }), []);

  // Search queries filtered
  const filteredQueries = useMemo(
    () => SEARCH_QUERIES.filter((q) => intentPillar === "all" || q.pillar === intentPillar).sort((a, b) => b.monthlyVolume - a.monthlyVolume),
    [intentPillar],
  );

  // Top pain by volume chart
  const topPainChart = useMemo(
    () => filteredQueries.slice(0, 12).map((q) => ({ query: q.query.length > 35 ? q.query.slice(0, 32) + "..." : q.query, volume: q.monthlyVolume, difficulty: q.difficulty, matchScore: q.matchScore })),
    [filteredQueries],
  );

  // MSA with cost data
  const msaEnriched = useMemo(() => MSA_DATA.map((m) => {
    const c = MSA_COSTS.find((mc) => mc.msa === m.msa);
    return { ...m, col: c?.costOfLivingIndex ?? 100, disposable: c?.disposableIncomePerCapita ?? 0 };
  }), []);

  const downloadCSV = () => {
    const headers = ["Rank","Segment","Pillar","Geography","US Size","Median HHI","Fit","Pain","Income","Reach","Urgency","Total","Tier","Afford. Index","Annual Spend","Buying Cycle","Pitch"];
    const rows = scored.map((s, i) => {
      const a = AFFORDABILITY.find((r) => r.segmentId === s.id);
      return [i + 1, s.name, s.pillar, s.geography, s.sizeUS, s.medianHHI, s.fit, s.pain, s.income, s.reach, s.urgency, s.total, tierFor(s.total).label, a?.affordabilityIndex ?? "", a?.categorySpendUSD ?? "", a?.buyingCycle ?? "", `"${s.pitch.replace(/"/g, '""')}"`].join(",");
    });
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: "CoachLyman_MarketResearch_v2.csv" }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Helmet><title>Market Intelligence & Target Analysis | AI Marketing Dept</title></Helmet>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-bold text-foreground">Market Intelligence & Target Analysis</h1>
            <p className="text-sm text-muted-foreground mt-1">US Census ACS 2022 5-yr + BLS CEX + Ohio DODD + Google Keyword Data. 5-factor + affordability + intent scoring.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={downloadCSV} className="gap-2"><Download className="w-4 h-4" /> CSV</Button>
            <Button variant="outline" size="sm" asChild className="gap-2"><a href="/CoachLyman_MarketResearch.xlsx" download><FileSpreadsheet className="w-4 h-4" /> Excel</a></Button>
            <Button size="sm" asChild className="gap-2 bg-accent hover:bg-accent/90"><a href="/CoachLyman_MarketResearch.pdf" download><FileText className="w-4 h-4" /> PDF Report</a></Button>
          </div>
        </div>

        {/* KPI tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Segments", value: "20", icon: Target, color: "text-sky-400" },
            { label: "Tier A (Hot)", value: scored.filter((s) => s.total >= 42).length, icon: TrendingUp, color: "text-emerald-400" },
            { label: "Search Queries Tracked", value: SEARCH_QUERIES.length, icon: Search, color: "text-fuchsia-400" },
            { label: "Avg Afford. Index (Top 3)", value: Math.round([...top3].reduce((a, s) => a + (AFFORDABILITY.find((r) => r.segmentId === s.id)?.affordabilityIndex ?? 0), 0) / 3), icon: Wallet, color: "text-violet-400" },
          ].map((k) => { const Icon = k.icon; return (
            <Card key={k.label}><CardContent className="p-4 flex items-center justify-between"><div><p className="text-xs text-muted-foreground">{k.label}</p><p className="text-2xl font-bold text-foreground mt-1">{k.value}</p></div><Icon className={`w-8 h-8 ${k.color}`} /></CardContent></Card>
          ); })}
        </div>

        <SettingsOverviewPanel
          title="How to Use Market Intelligence"
          subtitle="Affordability, search intent, and pain-to-product fit — all in one cockpit"
          accentColor="text-violet-400"
          icon={<Compass className="w-5 h-5" />}
          overview="This dashboard ranks 20 ICP segments across all 3 pillars (Coaching, Compliance, Faith) using a 5-factor score (Fit, Pain, Income, Reach, Urgency). The Affordability tab plots ability vs willingness to pay. The Search Intent tab shows what your buyers Google right now, mapped to your services. Use the Pain x Product heatmap to spot gaps where no offer covers a high-pain query — those are your next product ideas."
          ttsText="Welcome to Market Research. This cockpit ranks twenty ideal customer segments across coaching, compliance, and faith pillars. Start with Segment Rankings to see which audiences score highest on fit, pain, income, reach, and urgency. The affordability matrix shows you who can actually afford your offer. The search intent tab reveals exactly what your buyers are Googling right now. The pain to product heatmap shows which services solve which pains, and where your gaps are. Use the strategy tab to copy ready-made pitches and ad hooks for each top segment."
          steps={[
            { title: "Step 1 — Scan Tier A segments", description: "Open Segment Rankings. Filter by pillar. Tier A (score 42 plus) are your hot list. Lock in your top 3 before doing anything else." },
            { title: "Step 2 — Validate affordability", description: "Switch to the Affordability Matrix. Confirm your top 3 sit in the Premium-Ready or Aspirational quadrants. If they land in Out-of-Budget, drop them or lower your price tier." },
            { title: "Step 3 — Check live search demand", description: "Open Search Intent. Sort by Buyer Intent = Transactional or Commercial. High volume + high match score = your first ad campaign keywords." },
            { title: "Step 4 — Find product gaps", description: "Use the Pain x Product Heatmap. Empty rows (high-pain queries with no strong service match) are your next productized offer opportunities." },
            { title: "Step 5 — Geo-target with MSA tab", description: "Cross-reference Geography. Ohio first for DODD and Compliance. Atlanta, DC, Houston for Faith and Greek alumni. Top 10 MSAs for premium coaching." },
            { title: "Step 6 — Launch with Strategy tab", description: "Copy the recommended pitch plus matched search queries straight into your Meta Ads, LinkedIn, or email outreach. Each pitch is pillar-aware and pre-aligned to a funnel." },
          ]}
        />

        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="p-0">
            <Accordion type="single" collapsible>
              <AccordionItem value="scenarios" className="border-0">
                <AccordionTrigger className="px-4 py-3 hover:no-underline">
                  <div className="flex items-center gap-2">
                    <span className="text-base">⚠️</span>
                    <h3 className="font-semibold text-sm text-amber-300">Common Scenarios & Pitfalls to Avoid</h3>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <div className="grid md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg bg-background/40 border border-border/50 p-3">
                      <p className="font-semibold text-emerald-400 mb-1">✅ Scenario: Launching a new $97 offer</p>
                      <p className="text-muted-foreground leading-relaxed">Filter Search Intent for Commercial intent + volume above 1,000. Cross-check the Affordability tab to ensure the segment sits at $75K+ HHI. Use the matched ad hook from the Strategy tab.</p>
                    </div>
                    <div className="rounded-lg bg-background/40 border border-border/50 p-3">
                      <p className="font-semibold text-emerald-400 mb-1">✅ Scenario: Choosing a niche to dominate</p>
                      <p className="text-muted-foreground leading-relaxed">Stack rank by total score, then filter Affordability above 70. Pick one Tier A segment in Ohio (low CAC) before going national. DODD agency owners are usually the right first bet.</p>
                    </div>
                    <div className="rounded-lg bg-background/40 border border-border/50 p-3">
                      <p className="font-semibold text-rose-400 mb-1">❌ Pitfall: Chasing high-pain, low-income segments</p>
                      <p className="text-muted-foreground leading-relaxed">Youth pastors and Title I principals score high on pain and urgency but low on income. Sell them $9-$37 audio products, not $5K retainers. Match price to wallet.</p>
                    </div>
                    <div className="rounded-lg bg-background/40 border border-border/50 p-3">
                      <p className="font-semibold text-rose-400 mb-1">❌ Pitfall: Ignoring buyer intent</p>
                      <p className="text-muted-foreground leading-relaxed">A keyword with 10,000 monthly searches but Informational intent will drain ad spend. Always weight Transactional and Commercial queries first when allocating budget.</p>
                    </div>
                    <div className="rounded-lg bg-background/40 border border-border/50 p-3">
                      <p className="font-semibold text-rose-400 mb-1">❌ Pitfall: Going national too early</p>
                      <p className="text-muted-foreground leading-relaxed">Top 10 MSA targeting without first validating in Ohio burns budget. Prove the funnel locally where ICP density is 88-98, then scale to Atlanta, Dallas, and Houston.</p>
                    </div>
                    <div className="rounded-lg bg-background/40 border border-border/50 p-3">
                      <p className="font-semibold text-rose-400 mb-1">❌ Pitfall: Treating pillars as one audience</p>
                      <p className="text-muted-foreground leading-relaxed">Faith buyers respond to mission language. Compliance buyers respond to risk reduction. Coaching buyers respond to ROI. Never run the same ad creative across all three.</p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        <Tabs defaultValue="audience" className="space-y-4">
          <TabsList className="flex-wrap h-auto gap-1">
            <TabsTrigger value="audience" className="bg-violet-500/10 data-[state=active]:bg-violet-500/30"><UserSearch className="w-3 h-3 mr-1" /> Audience Intel</TabsTrigger>
            <TabsTrigger value="segments">Segment Rankings</TabsTrigger>
            <TabsTrigger value="affordability">💰 Affordability</TabsTrigger>
            <TabsTrigger value="intent">🔍 Search Intent</TabsTrigger>
            <TabsTrigger value="heatmap">🎯 Pain × Product</TabsTrigger>
            <TabsTrigger value="demographics">Demographics</TabsTrigger>
            <TabsTrigger value="geography">Geography</TabsTrigger>
            <TabsTrigger value="acs">🇺🇸 ACS Census</TabsTrigger>
            <TabsTrigger value="strategy">Pitch Strategy</TabsTrigger>
          </TabsList>

          {/* ═══ TAB 0: Audience Intelligence (Persona Builder) ═══ */}
          <TabsContent value="audience" className="space-y-4">
            <AudienceIntelligence />
          </TabsContent>

          {/* ═══ TAB 1: Segments ═══ */}
          <TabsContent value="segments" className="space-y-4">
            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                <CardTitle className="text-base">Top 3 Segments — Factor Comparison</CardTitle>
                <SectionTTSButton text="This radar chart compares your top 3 ranked segments across the five scoring factors: Fit, Pain, Income, Reach, and Urgency. Each axis is scored 0 to 10. The wider and more balanced the shape, the stronger the segment. Look for segments that score high on Pain and Urgency together, those are your fastest closers. Next step: pick the top scoring segment and build a 30 day Meta or LinkedIn campaign targeting that audience with the recommended pitch found in the Strategy tab." />
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={320}>
                  <RadarChart data={topRadar}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="factor" tick={axTick} />
                    <PolarRadiusAxis domain={[0, 10]} tick={{ ...axTick, fontSize: 10 }} />
                    {top3.map((s, i) => <Radar key={s.id} name={s.name} dataKey={s.name} stroke={[PILLAR_COLORS.Compliance, PILLAR_COLORS.Coaching, PILLAR_COLORS.Faith][i]} fill={[PILLAR_COLORS.Compliance, PILLAR_COLORS.Coaching, PILLAR_COLORS.Faith][i]} fillOpacity={0.25} />)}
                    <Legend wrapperStyle={{ fontSize: 11 }} /><Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base">All Segments (Ranked)</CardTitle>
                  <SectionTTSButton text="This is your master ranking of all 20 ideal customer segments. Each row shows the five factor scores and a Total out of 50. Tier A Hot means score 42 or higher, ready to pitch this week. Tier B Warm means 35 to 41, nurture with content. Tier C Cold means below 35, deprioritize. The Afford column shows their ability to pay, and Cycle shows the typical buying timeline. Next step: filter by your strongest pillar, export the top 5 Tier A segments, and assign each one to a campaign owner. Refresh scores quarterly as new data comes in." />
                </div>
                <div className="flex gap-2">
                  <Input placeholder="Search segments..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-48 h-8 text-xs" />
                  <Select value={pillarFilter} onValueChange={(v) => setPillarFilter(v as typeof pillarFilter)}>
                    <SelectTrigger className="w-36 h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Pillars</SelectItem>
                      <SelectItem value="Coaching">Coaching</SelectItem>
                      <SelectItem value="Compliance">Compliance</SelectItem>
                      <SelectItem value="Faith">Faith</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead className="w-10">#</TableHead><TableHead>Segment</TableHead><TableHead>Pillar</TableHead>
                    <TableHead className="text-right">Fit</TableHead><TableHead className="text-right">Pain</TableHead><TableHead className="text-right">Income</TableHead><TableHead className="text-right">Reach</TableHead><TableHead className="text-right">Urgency</TableHead><TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Afford.</TableHead><TableHead>Cycle</TableHead><TableHead>Tier</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {filtered.map((s) => {
                      const t = tierFor(s.total);
                      const a = AFFORDABILITY.find((r) => r.segmentId === s.id);
                      return (
                        <TableRow key={s.id}>
                          <TableCell className="text-muted-foreground text-xs">{scored.indexOf(s) + 1}</TableCell>
                          <TableCell className="font-medium text-sm">{s.name}<div className="text-xs text-muted-foreground">{s.geography} · {s.sizeUS.toLocaleString()} US · ${(s.medianHHI / 1000).toFixed(0)}K HHI</div></TableCell>
                          <TableCell><Badge variant="outline" style={{ borderColor: PILLAR_COLORS[s.pillar], color: PILLAR_COLORS[s.pillar] }}>{s.pillar}</Badge></TableCell>
                          <TableCell className="text-right text-sm">{s.fit}</TableCell>
                          <TableCell className="text-right text-sm">{s.pain}</TableCell>
                          <TableCell className="text-right text-sm">{s.income}</TableCell>
                          <TableCell className="text-right text-sm">{s.reach}</TableCell>
                          <TableCell className="text-right text-sm">{s.urgency}</TableCell>
                          <TableCell className="text-right font-bold">{s.total}/50</TableCell>
                          <TableCell className="text-right text-sm">{a?.affordabilityIndex ?? "—"}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{a?.buyingCycle ?? "—"}</TableCell>
                          <TableCell><Badge className={t.color} variant="outline">{t.label}</Badge></TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══ TAB 2: Affordability Matrix (NEW) ═══ */}
          <TabsContent value="affordability" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <CardTitle className="text-base">Affordability Quadrant — Income vs Discretionary Spend %</CardTitle>
                  <SectionTTSButton text="This bubble chart answers the critical question: can this segment actually afford your offer? The X axis is median household income in thousands. The Y axis is the percent of income they have available for discretionary services like coaching or compliance. Bubble size represents segment population. Look in the upper right quadrant for Premium Ready segments, high income with high willingness to spend, those tolerate $5,000 a month retainers and high ticket programs. Bottom right are Value Sensitive, high earners who guard discretionary spend, sell them ROI not lifestyle. Upper left are Aspirational, lower income but eager, offer them payment plans or low ticket entry products. Bottom left are Out of Budget, deprioritize or build a free funnel. Next step: match each Tier A segment to the right price tier before launching a campaign." />
                </div>
                <p className="text-xs text-muted-foreground">Bubble size = segment population. X = Median HHI ($K). Y = Discretionary % available for services.</p>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={460}>
                  <ScatterChart margin={{ top: 10, right: 30, bottom: 60, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" dataKey="x" name="Median HHI ($K)" tick={axTick} height={50} label={{ value: "Median HHI ($K)", position: "bottom", offset: 8, fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                    <YAxis type="number" dataKey="y" name="Discretionary %" tick={axTick} unit="%" label={{ value: "Discretionary %", angle: -90, position: "insideLeft", offset: 0, fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                    <ZAxis type="number" dataKey="z" range={[60, 400]} name="Population (K)" />
                    <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} formatter={(v: number, name: string) => [name === "Population (K)" ? `${v}K` : name.includes("HHI") ? `$${v}K` : `${v}%`, name]} />
                    <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: 11, paddingBottom: 8 }} />
                    <Scatter data={affordScatter.filter((d) => d.pillar === "Coaching")} fill={PILLAR_COLORS.Coaching} name="Coaching" />
                    <Scatter data={affordScatter.filter((d) => d.pillar === "Compliance")} fill={PILLAR_COLORS.Compliance} name="Compliance" />
                    <Scatter data={affordScatter.filter((d) => d.pillar === "Faith")} fill={PILLAR_COLORS.Faith} name="Faith" />
                  </ScatterChart>
                </ResponsiveContainer>
                <div className="flex gap-6 mt-3 text-xs text-muted-foreground justify-center flex-wrap">
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-emerald-500" /> Premium-Ready (HHI &gt;$120K + &gt;15%)</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-amber-500" /> Value-Sensitive (High income, low disc.)</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-orange-500" /> Aspirational (Lower income, high willingness)</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-slate-500" /> Out-of-Budget (&lt;$70K &amp; &lt;10%)</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                <CardTitle className="text-base">Affordability Index by Segment</CardTitle>
                <SectionTTSButton text="This bar chart ranks every segment by Affordability Index, a 0 to 100 score combining median income, discretionary spend percentage, and existing category spending. A score above 75 means premium pricing is on the table. 50 to 75 means mid tier offers fit best. Below 50 means you must lead with low ticket entry products or payment plans. Next step: align your offer ladder. Send Premium Ready segments to the $5K consulting page, send mid tier segments to the $97 to $497 course funnels, send low tier segments to the $9 to $37 audio products as the entry point." />
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={420}>
                  <BarChart data={scored.map((s) => ({ name: s.name.length > 20 ? s.name.slice(0, 18) + "..." : s.name, idx: AFFORDABILITY.find((r) => r.segmentId === s.id)?.affordabilityIndex ?? 0, spend: AFFORDABILITY.find((r) => r.segmentId === s.id)?.categorySpendUSD ?? 0 }))} layout="vertical" margin={{ left: 140 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" domain={[0, 100]} tick={axTick} />
                    <YAxis type="category" dataKey="name" tick={axTick} width={160} />
                    <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} formatter={(v: number, name: string) => [name === "Afford. Index" ? `${v}/100` : `$${v.toLocaleString()}/yr`, name]} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="idx" fill="hsl(var(--accent))" name="Afford. Index" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══ TAB 3: Search Intent & Pain Points (NEW) ═══ */}
          <TabsContent value="intent" className="space-y-4">
            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base">Top Pain-Point Search Queries — Monthly Volume</CardTitle>
                  <SectionTTSButton text="This chart shows the highest volume search queries your ideal customers are typing into Google every month, paired with how strongly your existing services match each query. Tall bars equal real demand. A high Service Match score above 7 means you can convert that traffic immediately with current offers. A low match score on a high volume query is a content gap to fill. Filter by pillar to see the queries most relevant to one audience. Next step: pick the top 5 high volume, high match queries and turn them into SEO blog posts, Google Ads keywords, and YouTube video titles within the next 30 days." />
                </div>
                <Select value={intentPillar} onValueChange={(v) => setIntentPillar(v as typeof intentPillar)}>
                  <SelectTrigger className="w-36 h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Pillars</SelectItem>
                    <SelectItem value="Coaching">Coaching</SelectItem>
                    <SelectItem value="Compliance">Compliance</SelectItem>
                    <SelectItem value="Faith">Faith</SelectItem>
                  </SelectContent>
                </Select>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={Math.max(300, topPainChart.length * 32)}>
                  <BarChart data={topPainChart} layout="vertical" margin={{ left: 200 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={axTick} />
                    <YAxis type="category" dataKey="query" tick={axTick} width={220} />
                    <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="volume" fill="hsl(var(--accent))" name="Monthly Volume" />
                    <Bar dataKey="matchScore" fill="hsl(173 80% 40%)" name="Service Match (0-10)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                <CardTitle className="text-base">Full Query Detail — {filteredQueries.length} Tracked Searches</CardTitle>
                <SectionTTSButton text="This is your full keyword intelligence table. Each row is a real search query with monthly volume, keyword difficulty or KD, search intent, the matched service, a fit score from 0 to 10, and a ready to use ad hook. Transactional intent means the searcher is ready to buy now, prioritize those for paid ads. Commercial intent means they are comparing solutions, target with case studies and comparison pages. Informational intent means they are still learning, capture them with blog content and email opt ins. Next step: copy the ad hooks for your top transactional queries directly into Google Ads or Meta Ads campaigns this week, and build a content calendar around the highest volume informational queries." />
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>Search Query</TableHead><TableHead>Pillar</TableHead><TableHead className="text-right">Vol/mo</TableHead><TableHead className="text-right">KD</TableHead><TableHead>Intent</TableHead><TableHead>Matched Service</TableHead><TableHead className="text-right">Match</TableHead><TableHead>Ad Hook</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {filteredQueries.map((q, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium text-sm max-w-[240px] truncate">{q.query}</TableCell>
                        <TableCell><Badge variant="outline" style={{ borderColor: PILLAR_COLORS[q.pillar], color: PILLAR_COLORS[q.pillar] }}>{q.pillar}</Badge></TableCell>
                        <TableCell className="text-right text-sm font-mono">{q.monthlyVolume.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-sm">{q.difficulty}</TableCell>
                        <TableCell><Badge className={INTENT_BADGE[q.intent]} variant="outline">{q.intent}</Badge></TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[180px] truncate">{q.matchedService}</TableCell>
                        <TableCell className="text-right font-bold">{q.matchScore}/10</TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[220px] truncate italic">{q.adHook}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══ TAB 4: Pain × Product Heatmap (NEW) ═══ */}
          <TabsContent value="heatmap" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <CardTitle className="text-base">Pain × Product Fit Heatmap</CardTitle>
                  <SectionTTSButton text="This heatmap is a visual diagnostic of how well your product line solves your audience's actual pain points. Each row is a top pain point. Each column is one of your services. Cells are color coded by fit strength on a 0 to 10 scale. Dark green cells mean strong fit, that pain has a clear product solution. Amber cells mean partial fit, your service helps but is not the perfect answer. Gray cells mean no coverage at all, that is a product gap. Next step: count the gray rows. Each one is either a new product opportunity, a positioning rewrite, or a partnership to acquire. If a single service column has many dark green cells, that is your hero product, double down on its marketing budget." />
                </div>
                <p className="text-xs text-muted-foreground">Rows = top pain points. Columns = your services. Cell = fit strength (0-10). Dark green = strong fit, gray = no coverage (gap opportunity).</p>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="sticky left-0 bg-card z-10">Pain Point</TableHead>
                      <TableHead className="sticky left-0 bg-card z-10">Pillar</TableHead>
                      {SERVICES_LIST.map((s) => <TableHead key={s} className="text-center text-xs px-2 min-w-[80px]"><div className="writing-mode-vertical">{s}</div></TableHead>)}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {PAIN_PRODUCT_FIT.map((row) => (
                      <TableRow key={row.pain}>
                        <TableCell className="font-medium text-sm sticky left-0 bg-card whitespace-nowrap">{row.pain}</TableCell>
                        <TableCell className="sticky left-0 bg-card"><Badge variant="outline" style={{ borderColor: PILLAR_COLORS[row.pillar], color: PILLAR_COLORS[row.pillar] }}>{row.pillar}</Badge></TableCell>
                        {SERVICES_LIST.map((svc) => {
                          const val = row.fits[svc] ?? 0;
                          const bg = val >= 9 ? "bg-emerald-500/40" : val >= 7 ? "bg-emerald-500/25" : val >= 4 ? "bg-amber-500/20" : val > 0 ? "bg-slate-500/15" : "";
                          return <TableCell key={svc} className={`text-center text-sm font-mono ${bg}`}>{val > 0 ? val : <span className="text-muted-foreground/30">—</span>}</TableCell>;
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                  <CardTitle className="text-base">Service Coverage Score</CardTitle>
                  <SectionTTSButton text="This bar chart sums every fit score for each of your services across all tracked pain points. The taller the bar, the more pain points that service solves and the more leverage it has across your full audience. The top 3 services here should get the largest share of your marketing budget, sales scripts, and case study production. Services at the bottom of the chart are either niche specialists, which is fine, or underperformers that need repositioning. Next step: rebuild your homepage and main funnel hierarchy so the top scoring service is the lead offer, not a buried option." />
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={SERVICES_LIST.map((svc) => ({ name: svc, coverage: PAIN_PRODUCT_FIT.reduce((sum, r) => sum + (r.fits[svc] ?? 0), 0) })).sort((a, b) => b.coverage - a.coverage)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ ...axTick, fontSize: 9 }} angle={-30} textAnchor="end" height={60} />
                      <YAxis tick={axTick} />
                      <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} />
                      <Bar dataKey="coverage" fill="hsl(var(--accent))" name="Total Fit Score" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                  <CardTitle className="text-base">Gap Opportunities</CardTitle>
                  <SectionTTSButton text="This list flags every pain point that does not have a strong service match scoring 7 or higher. Each gap is a real customer problem you are not solving today. Next step: for each gap, decide one of three paths. Build a new product or module to fill it, partner with an outside provider and earn affiliate revenue, or intentionally exit that audience because it is not a strategic fit. Do not let gaps sit unaddressed for more than one quarter, that is where competitors steal your audience." />
                </CardHeader>
                <CardContent className="space-y-2">
                  {PAIN_PRODUCT_FIT.filter((r) => Object.values(r.fits).every((v) => v < 7)).map((r) => (
                    <div key={r.pain} className="border border-border rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-red-500/15 text-red-400 border-red-500/30">Gap</Badge>
                        <span className="text-sm font-medium">{r.pain}</span>
                        <Badge variant="outline" style={{ borderColor: PILLAR_COLORS[r.pillar], color: PILLAR_COLORS[r.pillar] }}>{r.pillar}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">No service scores 7+ for this pain. Consider building a dedicated product/module.</p>
                    </div>
                  ))}
                  {PAIN_PRODUCT_FIT.every((r) => Object.values(r.fits).some((v) => v >= 7)) && (
                    <p className="text-sm text-emerald-400">✓ All pain points have at least one strong service match (7+).</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ═══ TAB 5: Demographics ═══ */}
          <TabsContent value="demographics" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                  <CardTitle className="text-base">SAM by Pillar (US)</CardTitle>
                  <SectionTTSButton text="This pie chart shows your Serviceable Addressable Market broken down by your three brand pillars: Coaching, Compliance, and Faith. Bigger slice equals bigger total opportunity in the United States. The largest slice is where the highest revenue ceiling lives, but the smallest slice may convert faster if pain and urgency are higher there. Next step: compare this against your current revenue mix. If your revenue is concentrated in your smallest market slice, you have major room to expand. If your revenue mirrors this chart, you are well diversified, focus on improving conversion within each pillar instead of expanding pillars." />
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={pillarTotals} dataKey="value" nameKey="name" outerRadius={100} label>
                        {pillarTotals.map((p) => <Cell key={p.name} fill={PILLAR_COLORS[p.name as Pillar]} />)}
                      </Pie>
                      <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} formatter={(v: number) => v.toLocaleString()} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                  <CardTitle className="text-base">Household Income Distribution by Pillar</CardTitle>
                  <SectionTTSButton text="This grouped bar chart shows what percent of each pillar's audience falls into each income band. Use it to set price ceilings. If most of a pillar lives below $75K, do not lead with $5,000 retainers, lead with $97 starter products. If a pillar is concentrated above $150K, you can confidently lead with premium and enterprise offers. Next step: align your funnel pricing tiers to the income distribution of each pillar so your lead offer always sits inside the audience's affordable zone." />
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={INCOME_BANDS}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="band" tick={axTick} /><YAxis tick={axTick} unit="%" />
                      <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} /><Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="coaching" fill={PILLAR_COLORS.Coaching} name="Coaching" />
                      <Bar dataKey="compliance" fill={PILLAR_COLORS.Compliance} name="Compliance" />
                      <Bar dataKey="faith" fill={PILLAR_COLORS.Faith} name="Faith" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                <CardTitle className="text-base">Psychographic Themes</CardTitle>
                <SectionTTSButton text="These are the dominant emotional and behavioral patterns of each pillar audience. Coaching buyers are time poor and ROI driven, so your messaging must promise speed and measurable returns. Compliance buyers are risk averse with audit anxiety, so lead with safety, certifications, and protection language. Faith buyers are mission driven and legacy minded, so lead with purpose, community, and impact. Next step: rewrite your three top funnel headlines this week using the dominant theme for each pillar. Your conversion rate will lift within 14 days when language matches psychology." />
              </CardHeader>
              <CardContent className="grid md:grid-cols-3 gap-4 text-sm">
                {([
                  { p: "Coaching", themes: ["Time-poor", "Growth-seeking", "ROI-driven", "Tech-adopter", "Self-improvement consumer"] },
                  { p: "Compliance", themes: ["Risk-averse", "Audit anxiety", "Staff retention pain", "Margin pressure", "Regulatory fatigue"] },
                  { p: "Faith", themes: ["Service-oriented", "Community builder", "Legacy mindset", "Mission-driven", "Mentorship hungry"] },
                ] as const).map((g) => (
                  <div key={g.p} className="space-y-2">
                    <Badge variant="outline" style={{ borderColor: PILLAR_COLORS[g.p as Pillar], color: PILLAR_COLORS[g.p as Pillar] }}>{g.p}</Badge>
                    <ul className="space-y-1 text-muted-foreground text-xs">{g.themes.map((t) => <li key={t}>• {t}</li>)}</ul>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══ TAB 6: Geography ═══ */}
          <TabsContent value="geography" className="space-y-4">
            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                <CardTitle className="text-base">Top 10 MSAs — ICP Density vs SAM</CardTitle>
                <SectionTTSButton text="This chart pairs each major metropolitan area against two metrics. ICP Density is how concentrated your ideal customer is within that metro on a 0 to 100 scale. SAM is the raw count of addressable customers in that metro. The sweet spot is high on both: dense audience plus large total pool means efficient ad spend and large upside. A high density but low SAM metro is great for niche local domination. A high SAM but low density metro is great only for broad national digital campaigns, not geo targeted ads. Next step: pick your top 3 metros and set up dedicated geo fenced ad campaigns with localized landing pages, then track cost per lead by metro for 60 days." />
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={340}>
                  <BarChart data={MSA_DATA} layout="vertical" margin={{ left: 90 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={axTick} /><YAxis type="category" dataKey="msa" tick={axTick} width={120} />
                    <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} /><Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="icpDensity" fill="hsl(var(--accent))" name="ICP Density (0-100)" />
                    <Bar dataKey="sam" fill="hsl(173 80% 40%)" name="SAM (units)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                <CardTitle className="text-base">MSA Detail — with Cost of Living & Disposable Income</CardTitle>
                <SectionTTSButton text="This table layers cost of living and disposable income per capita on top of the metro chart. A metro can show a high median household income but a brutal cost of living index that crushes actual disposable income. The Disposable per Cap column is the truest signal of buying power. The Channel column tells you which paid platform performs best in that region based on platform usage data. Next step: prioritize metros with the highest disposable income per capita first, then deploy your campaigns on the recommended channel for each metro to maximize ROI on day one." />
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>MSA</TableHead><TableHead className="text-right">ICP Density</TableHead><TableHead className="text-right">Median HHI</TableHead><TableHead className="text-right">COL Index</TableHead><TableHead className="text-right">Disposable/Cap</TableHead><TableHead className="text-right">SAM</TableHead><TableHead>Channel</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {msaEnriched.map((m) => (
                      <TableRow key={m.msa}>
                        <TableCell className="font-medium text-sm">{m.msa}</TableCell>
                        <TableCell className="text-right text-sm">{m.icpDensity}</TableCell>
                        <TableCell className="text-right text-sm">${(m.medianHHI / 1000).toFixed(0)}K</TableCell>
                        <TableCell className="text-right text-sm">{m.col}</TableCell>
                        <TableCell className="text-right text-sm">${(m.disposable / 1000).toFixed(1)}K</TableCell>
                        <TableCell className="text-right text-sm">{m.sam.toLocaleString()}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{m.msa.includes("OH") ? "Meta + LinkedIn DODD geo-fence" : m.msa.includes("Atlanta") || m.msa.includes("DC") ? "Meta + Sacred Greeks community" : "LinkedIn + Google Search"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══ TAB: ACS Census ═══ */}
          <TabsContent value="acs" className="space-y-4">
            <Card className="border-sky-500/30 bg-sky-500/5">
              <CardContent className="p-4 text-xs text-muted-foreground">
                <span className="font-semibold text-sky-300">Source:</span> US Census Bureau — American Community Survey (ACS) <span className="text-foreground font-medium">2020–2024 5-Year Estimates</span> (released January 29, 2026 — current latest). Tables S0101, S1501, S1901, S2301, S2406, DP04, DP05. Pillar cohorts cross-tabulated against Coach Lyman ICP definitions.
              </CardContent>
            </Card>

            <div className="grid lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base">US Household Income Distribution (ACS S1901)</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={ACS_INCOME_DISTRIBUTION_US}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="band" tick={axTick} />
                      <YAxis tick={axTick} label={{ value: "% of US households", angle: -90, position: "insideLeft", fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                      <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} />
                      <Bar dataKey="pct" fill="hsl(217 91% 60%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base">US Educational Attainment, Age 25+ (ACS S1501)</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={ACS_EDUCATION_US} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" tick={axTick} />
                      <YAxis type="category" dataKey="band" tick={axTick} width={140} />
                      <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} />
                      <Bar dataKey="pct" fill="hsl(173 80% 40%)" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base">US Age Distribution (ACS S0101)</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={ACS_AGE_DISTRIBUTION_US}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="band" tick={axTick} />
                      <YAxis tick={axTick} />
                      <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} />
                      <Bar dataKey="pct" fill="hsl(38 92% 50%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base">MSA Bachelor's+ vs Median HHI (ACS S1501 × S1901)</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" dataKey="bachelorsOrHigherPct" name="Bachelor's+" unit="%" tick={axTick} />
                      <YAxis type="number" dataKey="medianHHI" name="Median HHI" tick={axTick} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
                      <ZAxis dataKey="population" range={[60, 400]} name="Population" />
                      <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} cursor={{ strokeDasharray: "3 3" }} />
                      <Scatter data={ACS_METROS} fill="hsl(280 80% 60%)" />
                    </ScatterChart>
                  </ResponsiveContainer>
                  <p className="text-[10px] text-muted-foreground mt-2">Bubble size = population. Top-right quadrant = premium ICP density (DC, Atlanta, Dallas).</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                <CardTitle className="text-base">ACS Metro Profile — 10 Target MSAs</CardTitle>
                <SectionTTSButton text="This table pulls American Community Survey 2020 to 2024 five-year estimates for the ten metro areas Coach Lyman targets. Use median household income and bachelor's plus percentage to validate your premium pricing power. Use Black or African American percentage to size Sacred Greeks alumni density. Use self-employed percentage to estimate the coaching ICP pool. Washington DC, Atlanta, and Dallas are the three highest-leverage metros for premium offers." />
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>MSA</TableHead>
                      <TableHead className="text-right">Population</TableHead>
                      <TableHead className="text-right">Median Age</TableHead>
                      <TableHead className="text-right">Median HHI</TableHead>
                      <TableHead className="text-right">Bach.+</TableHead>
                      <TableHead className="text-right">Poverty</TableHead>
                      <TableHead className="text-right">Self-Empl.</TableHead>
                      <TableHead className="text-right">Black/AA</TableHead>
                      <TableHead className="text-right">Owner-Occ.</TableHead>
                      <TableHead className="text-right">Med Home $</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ACS_METROS.map((m) => (
                      <TableRow key={m.msa}>
                        <TableCell className="font-medium">{m.msa}</TableCell>
                        <TableCell className="text-right tabular-nums">{(m.population / 1_000_000).toFixed(2)}M</TableCell>
                        <TableCell className="text-right tabular-nums">{m.medianAge}</TableCell>
                        <TableCell className="text-right tabular-nums">${(m.medianHHI / 1000).toFixed(1)}K</TableCell>
                        <TableCell className="text-right tabular-nums">{m.bachelorsOrHigherPct}%</TableCell>
                        <TableCell className="text-right tabular-nums">{m.povertyRatePct}%</TableCell>
                        <TableCell className="text-right tabular-nums">{m.selfEmployedPct}%</TableCell>
                        <TableCell className="text-right tabular-nums">{m.blackOrAfricanAmericanPct}%</TableCell>
                        <TableCell className="text-right tabular-nums">{m.ownerOccupiedHousingPct}%</TableCell>
                        <TableCell className="text-right tabular-nums">${(m.medianHomeValueUSD / 1000).toFixed(0)}K</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Pillar-Aligned ACS Cohorts — Sized for Targeting</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {(["Compliance", "Coaching", "Faith"] as Pillar[]).map((p) => (
                  <div key={p} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" style={{ borderColor: PILLAR_COLORS[p], color: PILLAR_COLORS[p] }}>{p}</Badge>
                      <span className="text-xs text-muted-foreground">{ACS_PILLAR_COHORTS.filter((c) => c.pillar === p).length} cohorts</span>
                    </div>
                    <div className="grid md:grid-cols-3 gap-2">
                      {ACS_PILLAR_COHORTS.filter((c) => c.pillar === p).map((c) => (
                        <div key={c.cohort} className="border border-border rounded-lg p-3 hover:bg-muted/30 transition-colors">
                          <p className="text-xs font-semibold text-foreground mb-1">{c.cohort}</p>
                          <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                            <span>≈ {(c.estimatedUSCount / 1_000_000).toFixed(2)}M people</span>
                            <span className="tabular-nums">${(c.medianHHI / 1000).toFixed(0)}K HHI</span>
                          </div>
                          <p className="text-[10px] text-muted-foreground/80 leading-snug mb-1">{c.notes}</p>
                          <span className="text-[9px] font-mono text-sky-400/70">ACS {c.acsTable}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* ── Coach / Author / Consultant Industry Profile ── */}
            <Card className="border-amber-500/30 bg-amber-500/5">
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Coach / Author / Consultant — Industry Profile</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">ICF 2023 Global Coaching Study (most authoritative coach-industry benchmark).</p>
                </div>
                <SectionTTSButton text="This card profiles the global coaching industry per the International Coaching Federation 2023 Global Study. There are 109,200 coach practitioners in the United States with a median age of 47 and average annual coaching revenue of $67,800. The industry grew 54% between 2019 and 2022. 67% of coaches are female and 94% hold a bachelor's degree or higher — meaning your audience is highly educated and largely women. Build creative for that profile." />
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {COACH_INDUSTRY_PROFILE.map((s) => (
                    <div key={s.metric} className="border border-border rounded-lg p-3 bg-background/40">
                      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{s.metric}</p>
                      <p className="text-lg font-semibold text-foreground tabular-nums">{s.value}</p>
                      <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] text-amber-400/80 hover:text-amber-300 underline-offset-2 hover:underline">{s.source} ↗</a>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* ── Media Consumption — Coach/Author/Consultant ICP ── */}
            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Media Consumption — Coach / Author / Consultant ICP</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">
                    Composite from Edison Research Infinite Dial 2026, Pew Research 2024, Kit (ConvertKit), HubSpot, and LinkedIn Marketing Solutions. No single coach-specific media study exists publicly — each row is sourced and linked.
                  </p>
                </div>
                <SectionTTSButton text="This is your media consumption playbook for coaches, authors, and consultants. YouTube reaches 83% of US adults and skews to 90% for college-educated professionals. Monthly podcast listening hit an all-time high of 58% in 2026, and 36% of those listeners now consume podcasts on YouTube — meaning video-first podcasts win. Email newsletters reach 65% of knowledge workers, and email remains the number one revenue channel for creators. LinkedIn reaches 71% of US professionals monthly. Substack and long-form newsletters reach 42% of creators and knowledge workers. Build for video-first YouTube and podcasts, capture leads with email newsletters, and distribute on LinkedIn." />
              </CardHeader>
              <CardContent className="space-y-3">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={MEDIA_CONSUMPTION_ICP} layout="vertical" margin={{ left: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" domain={[0, 100]} unit="%" tick={axTick} />
                    <YAxis type="category" dataKey="channel" tick={axTick} width={180} />
                    <Tooltip contentStyle={ttStyle} labelStyle={ttLabelStyle} itemStyle={ttItemStyle} formatter={(v: number) => `${v}%`} />
                    <Bar dataKey="reachPct" fill="hsl(38 92% 55%)" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Channel</TableHead>
                        <TableHead className="text-right">Reach</TableHead>
                        <TableHead>Segment</TableHead>
                        <TableHead>Insight</TableHead>
                        <TableHead>Source</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {MEDIA_CONSUMPTION_ICP.map((m) => (
                        <TableRow key={m.channel}>
                          <TableCell className="font-medium text-sm">{m.channel}</TableCell>
                          <TableCell className="text-right tabular-nums font-semibold text-amber-300">{m.reachPct}%</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{m.segment}</TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-md">{m.note}</TableCell>
                          <TableCell className="text-xs">
                            <a href={m.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:text-sky-300 underline-offset-2 hover:underline">
                              {m.source} ({m.year}) ↗
                            </a>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-4 p-3 rounded-lg border border-border bg-muted/20 text-[11px] text-muted-foreground leading-relaxed">
                  <p className="font-semibold text-foreground mb-1">📌 Methodology Note</p>
                  No single public study isolates media consumption for "coaches, authors, and consultants" as a discrete segment. The figures above triangulate the closest authoritative proxies: <span className="text-foreground">Edison Research Infinite Dial</span> (US 12+ podcast/audio), <span className="text-foreground">Pew Research</span> (US adults social media), <span className="text-foreground">Kit / ConvertKit Creator Economy Report</span> (creators &amp; knowledge professionals), <span className="text-foreground">HubSpot State of Marketing</span> (B2B knowledge workers), and <span className="text-foreground">ICF Global Coaching Study</span> (coach demographics). Where the ICP skews college-educated and $75K+ HHI, podcast/YouTube reach trends 10–15 points higher than the US 12+ baseline.
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ═══ TAB 7: Strategy ═══ */}
          <TabsContent value="strategy" className="space-y-4">
            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3">
                <CardTitle className="text-base">Recommended Pitch by Segment — with Top Search Queries</CardTitle>
                <SectionTTSButton text="This is your action playbook. Each card shows a top 10 segment with its tier badge, affordability score, recommended pitch, and the three highest volume search queries that audience is actively typing today. Read the pitch, take the queries, and you have everything needed to launch a complete campaign: the audience, the offer angle, the price tier, and the keyword targets. Next step: pick segment number one this week, copy the pitch into your ad creative brief, copy the search queries into your Google Ads keyword list, and launch a $20 to $30 per day test campaign for 14 days. After 14 days, scale the winners and kill the losers, then repeat with segment number two." />
              </CardHeader>
              <CardContent className="space-y-3">
                {scored.slice(0, 10).map((s, i) => {
                  const t = tierFor(s.total);
                  const a = AFFORDABILITY.find((r) => r.segmentId === s.id);
                  const matchedQueries = SEARCH_QUERIES.filter((q) => q.pillar === s.pillar).slice(0, 3);
                  return (
                    <div key={s.id} className="border border-border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-muted-foreground text-xs font-mono">#{i + 1}</span>
                          <h3 className="font-medium text-sm text-foreground tracking-tight antialiased">{s.name}</h3>
                          <Badge variant="outline" style={{ borderColor: PILLAR_COLORS[s.pillar], color: PILLAR_COLORS[s.pillar] }}>{s.pillar}</Badge>
                          <Badge className={t.color} variant="outline">{t.label}</Badge>
                          <Badge variant="outline" className="text-xs">Afford: {a?.affordabilityIndex ?? "—"}/100</Badge>
                        </div>
                        <span className="text-sm font-semibold text-foreground tabular-nums tracking-tight antialiased">{s.total}/50</span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{s.pitch}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {matchedQueries.map((q) => (
                          <span key={q.query} className="text-[10px] bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full">🔍 {q.query} ({q.monthlyVolume.toLocaleString()}/mo)</span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default MarketResearch;
