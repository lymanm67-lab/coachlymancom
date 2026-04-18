import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, Download, FileText, BarChart3, Target, ArrowRight, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const SITE_URL = "https://www.coachlyman.com";
const REPORT_URL = "/reports/dodd-agency-market-report-2026.html";

export default function MarketReport2026() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [size, setSize] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || !name) {
      toast({ title: "Please complete all required fields", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      await supabase.from("funnel_leads").insert({
        email,
        name,
        step: "market-report-2026",
        source_page: "/market-report-2026",
        audience_segment: "research-buyer",
        tags: ["lead-magnet", "market-report-2026", role || "unspecified-role"].filter(Boolean),
      });
      await supabase.from("broadcast_contacts" as any).upsert(
        {
          email,
          name,
          source: "market-report-2026",
          tags: ["lead-magnet", "market-report-2026", role, size].filter(Boolean),
        },
        { onConflict: "email" }
      );
      setSubmitted(true);
      // Open the report in a new tab for instant access
      setTimeout(() => window.open(REPORT_URL, "_blank"), 400);
    } catch (err: any) {
      toast({ title: "Could not save", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>2026 DODD &amp; Growth Market Report — Free Download | Coach Lyman</title>
        <meta name="description" content="The 2026 market intelligence report for DODD agencies, coaches, and faith leaders. TAM/SAM/SOM, affordability quadrant, 8 segment profiles. Free instant download." />
        <link rel="canonical" href={`${SITE_URL}/market-report-2026`} />
        <meta property="og:title" content="2026 DODD &amp; Growth Market Report" />
        <meta property="og:description" content="The full market intelligence report for 2026: 8 segments, TAM/SAM/SOM, pitch templates. Free." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/market-report-2026`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Report",
          name: "2026 DODD & Growth Market Report",
          author: { "@type": "Person", name: "Dr. Lyman Montgomery" },
          publisher: { "@type": "Organization", name: "Coach Lyman" },
          url: `${SITE_URL}/market-report-2026`,
          description: "Market intelligence report covering 8 highest-opportunity segments for DODD agencies, coaches, and faith-based leaders in 2026.",
        })}</script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-2 gap-10 items-start">
            {/* Left column: report info */}
            <div className="space-y-6">
              <div>
                <Badge variant="outline" className="mb-3">
                  <FileText className="w-3 h-3 mr-1" /> 2026 Edition · Free
                </Badge>
                <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
                  The 2026 DODD &amp; Growth Market Report
                </h1>
                <p className="text-lg text-muted-foreground">
                  The same market intelligence we use to advise agency owners, coaches, and faith leaders making 6 and 7-figure decisions in 2026.
                </p>
              </div>

              <Card className="bg-muted/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BarChart3 className="w-4 h-4 text-primary" /> What&apos;s inside
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    {[
                      "8 highest-opportunity market segments ranked by fit and revenue potential",
                      "TAM / SAM / SOM sizing for each segment",
                      "Affordability quadrant: median household income vs. addressable size",
                      "Pitch templates and product-market fit notes for each segment",
                      "Top 10 MSAs by ICP density (Columbus, Atlanta, Dallas, etc.)",
                      "Search intent map and pain-product fit matrix",
                      "Methodology and data sources",
                    ].map((item) => (
                      <li key={item} className="flex gap-2">
                        <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" /> {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <Target className="w-4 h-4" />
                <span>Built from primary research, BLS / Census / ODM data, and 1:1 client interviews.</span>
              </div>
            </div>

            {/* Right column: lead form */}
            <div className="md:sticky md:top-8">
              <Card className="border-primary/30 shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" /> Get the report
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Instant access. We&apos;ll also email you a copy for your records.
                  </p>
                </CardHeader>
                <CardContent>
                  {submitted ? (
                    <div className="space-y-4 text-center py-6">
                      <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
                      <h3 className="text-xl font-semibold">Your report is opening now</h3>
                      <p className="text-sm text-muted-foreground">
                        If it didn&apos;t open in a new tab,{" "}
                        <a href={REPORT_URL} target="_blank" rel="noreferrer" className="text-primary underline">
                          click here to view it
                        </a>.
                      </p>
                      <div className="flex flex-col gap-2 pt-4">
                        <Button asChild size="lg">
                          <Link to="/strategy-call">Book a Strategy Call <ArrowRight className="w-4 h-4 ml-2" /></Link>
                        </Button>
                        <Button asChild variant="outline">
                          <Link to="/find-your-market">Take the 60-second market quiz</Link>
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-3">
                      <Input required placeholder="Your name *" value={name} onChange={(e) => setName(e.target.value)} />
                      <Input required type="email" placeholder="Work email *" value={email} onChange={(e) => setEmail(e.target.value)} />
                      <Select value={role} onValueChange={setRole}>
                        <SelectTrigger><SelectValue placeholder="Your role (optional)" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="agency-owner">DODD / DSP Agency Owner</SelectItem>
                          <SelectItem value="coach">Coach / Consultant</SelectItem>
                          <SelectItem value="faith-leader">Pastor / Faith Leader</SelectItem>
                          <SelectItem value="founder">Founder / Solo Operator</SelectItem>
                          <SelectItem value="executive">Executive / L&amp;D Leader</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={size} onValueChange={setSize}>
                        <SelectTrigger><SelectValue placeholder="Org size (optional)" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="solo">Just me</SelectItem>
                          <SelectItem value="2-10">2–10</SelectItem>
                          <SelectItem value="11-25">11–25</SelectItem>
                          <SelectItem value="26-100">26–100</SelectItem>
                          <SelectItem value="100+">100+</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                        {submitting ? "Preparing your report…" : "Get the free report"}{" "}
                        <Download className="w-4 h-4 ml-2" />
                      </Button>
                      <p className="text-xs text-muted-foreground text-center">
                        Your data is private. No spam. Unsubscribe anytime.
                      </p>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
