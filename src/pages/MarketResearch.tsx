import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar,
} from "recharts";
import { Download, FileSpreadsheet, FileText, TrendingUp, MapPin, Target, DollarSign } from "lucide-react";

type Pillar = "Coaching" | "Compliance" | "Faith";

interface Segment {
  id: string;
  name: string;
  pillar: Pillar;
  geography: string;
  sizeUS: number;
  medianHHI: number;
  fit: number;
  pain: number;
  income: number;
  reach: number;
  urgency: number;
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

const MarketResearch = () => {
  const [pillarFilter, setPillarFilter] = useState<"all" | Pillar>("all");
  const [search, setSearch] = useState("");

  const scored = useMemo(
    () =>
      SEGMENTS.map((s) => ({ ...s, total: s.fit + s.pain + s.income + s.reach + s.urgency })).sort(
        (a, b) => b.total - a.total,
      ),
    [],
  );

  const filtered = useMemo(
    () =>
      scored.filter(
        (s) =>
          (pillarFilter === "all" || s.pillar === pillarFilter) &&
          (!search || s.name.toLowerCase().includes(search.toLowerCase())),
      ),
    [scored, pillarFilter, search],
  );

  const pillarTotals = useMemo(() => {
    const map: Record<Pillar, number> = { Coaching: 0, Compliance: 0, Faith: 0 };
    SEGMENTS.forEach((s) => (map[s.pillar] += s.sizeUS));
    return (Object.keys(map) as Pillar[]).map((p) => ({ name: p, value: map[p] }));
  }, []);

  const topRadar = useMemo(
    () =>
      [
        { factor: "Fit", ...Object.fromEntries(scored.slice(0, 3).map((s) => [s.name, s.fit])) },
        { factor: "Pain", ...Object.fromEntries(scored.slice(0, 3).map((s) => [s.name, s.pain])) },
        { factor: "Income", ...Object.fromEntries(scored.slice(0, 3).map((s) => [s.name, s.income])) },
        { factor: "Reach", ...Object.fromEntries(scored.slice(0, 3).map((s) => [s.name, s.reach])) },
        { factor: "Urgency", ...Object.fromEntries(scored.slice(0, 3).map((s) => [s.name, s.urgency])) },
      ],
    [scored],
  );

  const top3 = scored.slice(0, 3);

  const downloadCSV = () => {
    const headers = ["Rank", "Segment", "Pillar", "Geography", "US Size", "Median HHI", "Fit", "Pain", "Income", "Reach", "Urgency", "Total", "Tier", "Pitch"];
    const rows = scored.map((s, i) => [
      i + 1, s.name, s.pillar, s.geography, s.sizeUS, s.medianHHI,
      s.fit, s.pain, s.income, s.reach, s.urgency, s.total,
      tierFor(s.total).label, `"${s.pitch.replace(/"/g, '""')}"`,
    ].join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "CoachLyman_MarketResearch_Segments.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Helmet>
        <title>Market Research & Target Analysis | AI Marketing Dept</title>
      </Helmet>

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-3xl font-bold text-foreground">Market Research & Target Analysis</h1>
            <p className="text-sm text-muted-foreground mt-1">
              US Census ACS 2022 + BLS + Ohio DODD data. 5-factor scoring across 20 ICP segments.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={downloadCSV} className="gap-2">
              <Download className="w-4 h-4" /> CSV
            </Button>
            <Button variant="outline" size="sm" asChild className="gap-2">
              <a href="/CoachLyman_MarketResearch.xlsx" download>
                <FileSpreadsheet className="w-4 h-4" /> Excel
              </a>
            </Button>
            <Button size="sm" asChild className="gap-2 bg-accent hover:bg-accent/90">
              <a href="/CoachLyman_MarketResearch.pdf" download>
                <FileText className="w-4 h-4" /> PDF Report
              </a>
            </Button>
          </div>
        </div>

        {/* KPI tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Segments", value: "20", icon: Target, color: "text-sky-400" },
            { label: "Tier A (Hot)", value: scored.filter((s) => s.total >= 42).length, icon: TrendingUp, color: "text-emerald-400" },
            { label: "Top MSAs", value: "10", icon: MapPin, color: "text-amber-400" },
            { label: "Avg HHI (Top 3)", value: `$${Math.round(top3.reduce((a, b) => a + b.medianHHI, 0) / 3 / 1000)}K`, icon: DollarSign, color: "text-violet-400" },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <Card key={k.label}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">{k.label}</p>
                    <p className="text-2xl font-bold text-foreground mt-1">{k.value}</p>
                  </div>
                  <Icon className={`w-8 h-8 ${k.color}`} />
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Tabs defaultValue="segments" className="space-y-4">
          <TabsList>
            <TabsTrigger value="segments">Segment Rankings</TabsTrigger>
            <TabsTrigger value="demographics">Demographics</TabsTrigger>
            <TabsTrigger value="geography">Geography (MSAs)</TabsTrigger>
            <TabsTrigger value="strategy">Pitch Strategy</TabsTrigger>
          </TabsList>

          {/* Segments */}
          <TabsContent value="segments" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Top 3 Segments — Factor Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={320}>
                  <RadarChart data={topRadar}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="factor" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                    <PolarRadiusAxis domain={[0, 10]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                    {top3.map((s, i) => (
                      <Radar
                        key={s.id}
                        name={s.name}
                        dataKey={s.name}
                        stroke={["hsl(173 80% 40%)", "hsl(217 91% 60%)", "hsl(38 92% 50%)"][i]}
                        fill={["hsl(173 80% 40%)", "hsl(217 91% 60%)", "hsl(38 92% 50%)"][i]}
                        fillOpacity={0.25}
                      />
                    ))}
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3 flex-row items-center justify-between gap-3 flex-wrap">
                <CardTitle className="text-base">All Segments (Ranked)</CardTitle>
                <div className="flex gap-2">
                  <Input
                    placeholder="Search segments..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-48 h-8 text-xs"
                  />
                  <Select value={pillarFilter} onValueChange={(v) => setPillarFilter(v as typeof pillarFilter)}>
                    <SelectTrigger className="w-36 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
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
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">#</TableHead>
                      <TableHead>Segment</TableHead>
                      <TableHead>Pillar</TableHead>
                      <TableHead className="text-right">Fit</TableHead>
                      <TableHead className="text-right">Pain</TableHead>
                      <TableHead className="text-right">Income</TableHead>
                      <TableHead className="text-right">Reach</TableHead>
                      <TableHead className="text-right">Urgency</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Tier</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((s, i) => {
                      const t = tierFor(s.total);
                      return (
                        <TableRow key={s.id}>
                          <TableCell className="text-muted-foreground text-xs">{scored.indexOf(s) + 1}</TableCell>
                          <TableCell className="font-medium text-sm">
                            {s.name}
                            <div className="text-xs text-muted-foreground">{s.geography} · {s.sizeUS.toLocaleString()} US · ${(s.medianHHI / 1000).toFixed(0)}K HHI</div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" style={{ borderColor: PILLAR_COLORS[s.pillar], color: PILLAR_COLORS[s.pillar] }}>
                              {s.pillar}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-sm">{s.fit}</TableCell>
                          <TableCell className="text-right text-sm">{s.pain}</TableCell>
                          <TableCell className="text-right text-sm">{s.income}</TableCell>
                          <TableCell className="text-right text-sm">{s.reach}</TableCell>
                          <TableCell className="text-right text-sm">{s.urgency}</TableCell>
                          <TableCell className="text-right font-bold">{s.total}/50</TableCell>
                          <TableCell>
                            <Badge className={t.color} variant="outline">{t.label}</Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Demographics */}
          <TabsContent value="demographics" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base">SAM by Pillar (US)</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={pillarTotals} dataKey="value" nameKey="name" outerRadius={100} label>
                        {pillarTotals.map((p) => (
                          <Cell key={p.name} fill={PILLAR_COLORS[p.name as Pillar]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                        formatter={(v: number) => v.toLocaleString()}
                      />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3"><CardTitle className="text-base">Household Income Distribution by Pillar</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={INCOME_BANDS}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="band" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                      <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} unit="%" />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="coaching" fill={PILLAR_COLORS.Coaching} name="Coaching" />
                      <Bar dataKey="compliance" fill={PILLAR_COLORS.Compliance} name="Compliance" />
                      <Bar dataKey="faith" fill={PILLAR_COLORS.Faith} name="Faith" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Psychographic Themes</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-3 gap-4 text-sm">
                {([
                  { p: "Coaching", themes: ["Time-poor", "Growth-seeking", "ROI-driven", "Tech-adopter", "Self-improvement consumer"] },
                  { p: "Compliance", themes: ["Risk-averse", "Audit anxiety", "Staff retention pain", "Margin pressure", "Regulatory fatigue"] },
                  { p: "Faith", themes: ["Service-oriented", "Community builder", "Legacy mindset", "Mission-driven", "Mentorship hungry"] },
                ] as const).map((g) => (
                  <div key={g.p} className="space-y-2">
                    <Badge variant="outline" style={{ borderColor: PILLAR_COLORS[g.p as Pillar], color: PILLAR_COLORS[g.p as Pillar] }}>
                      {g.p}
                    </Badge>
                    <ul className="space-y-1 text-muted-foreground text-xs">
                      {g.themes.map((t) => <li key={t}>• {t}</li>)}
                    </ul>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Geography */}
          <TabsContent value="geography" className="space-y-4">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Top 10 MSAs — ICP Density vs Median HHI</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={340}>
                  <BarChart data={MSA_DATA} layout="vertical" margin={{ left: 90 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                    <YAxis type="category" dataKey="msa" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} width={120} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="icpDensity" fill="hsl(var(--accent))" name="ICP Density (0-100)" />
                    <Bar dataKey="sam" fill="hsl(173 80% 40%)" name="SAM (units)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">MSA Detail Table</CardTitle></CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>MSA</TableHead>
                      <TableHead className="text-right">ICP Density</TableHead>
                      <TableHead className="text-right">Median HHI</TableHead>
                      <TableHead className="text-right">SAM</TableHead>
                      <TableHead>Recommended Channel</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MSA_DATA.map((m) => (
                      <TableRow key={m.msa}>
                        <TableCell className="font-medium text-sm">{m.msa}</TableCell>
                        <TableCell className="text-right text-sm">{m.icpDensity}</TableCell>
                        <TableCell className="text-right text-sm">${(m.medianHHI / 1000).toFixed(0)}K</TableCell>
                        <TableCell className="text-right text-sm">{m.sam.toLocaleString()}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {m.msa.includes("OH") ? "Meta + LinkedIn DODD geo-fence" : m.msa.includes("Atlanta") || m.msa.includes("DC") ? "Meta + Sacred Greeks community" : "LinkedIn + Google Search"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Strategy */}
          <TabsContent value="strategy" className="space-y-4">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">Recommended Pitch by Segment</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {scored.slice(0, 10).map((s, i) => {
                  const t = tierFor(s.total);
                  return (
                    <div key={s.id} className="border border-border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground text-xs font-mono">#{i + 1}</span>
                          <h3 className="font-semibold text-sm">{s.name}</h3>
                          <Badge variant="outline" style={{ borderColor: PILLAR_COLORS[s.pillar], color: PILLAR_COLORS[s.pillar] }}>
                            {s.pillar}
                          </Badge>
                          <Badge className={t.color} variant="outline">{t.label}</Badge>
                        </div>
                        <span className="text-sm font-bold text-accent">{s.total}/50</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{s.pitch}</p>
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
