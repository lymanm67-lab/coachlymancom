import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Search, Download, Sparkles, Upload } from "lucide-react";
import { ProspectCsvImportDialog } from "@/components/marketing/research/ProspectCsvImportDialog";
import { ProspectResultsTable, type ProspectResult } from "@/components/marketing/research/ProspectResultsTable";
import { ProspectCreditMeter } from "@/components/marketing/research/ProspectCreditMeter";
import ProspectCompetitorComparison from "@/components/marketing/research/ProspectCompetitorComparison";
import { ProspectSavedSearches } from "@/components/marketing/research/ProspectSavedSearches";
import { ProspectCsvExportDialog } from "@/components/marketing/research/ProspectCsvExportDialog";
import { ProspectHubSpotPushButton } from "@/components/marketing/research/ProspectHubSpotPushButton";
import { EnrollProspectsButton } from "@/components/marketing/research/EnrollProspectsButton";
import { ProspectIcpTemplates } from "@/components/marketing/research/ProspectIcpTemplates";
import { ProspectSuppressionManager, fetchSuppressionSet } from "@/components/marketing/research/ProspectSuppressionManager";
import { ProspectComplianceBanner } from "@/components/marketing/research/ProspectComplianceBanner";
import { SequencePushDialog } from "@/components/marketing/research/SequencePushDialog";
import { ComplianceGateModal } from "@/components/marketing/research/ComplianceGateModal";

interface Filters {
  job_titles: string;
  seniorities: string;
  company_size: string;
  industries: string;
  locations: string;
  keywords: string;
}

const EMPTY: Filters = {
  job_titles: "",
  seniorities: "",
  company_size: "",
  industries: "",
  locations: "",
  keywords: "",
};

const TEMPLATES: { label: string; filters: Filters }[] = [
  {
    label: "DODD Agency Owners — Ohio",
    filters: { ...EMPTY, job_titles: "Owner, Executive Director, CEO", industries: "Mental Health Care, Disability Services", locations: "Ohio, US", keywords: "DODD agency provider" },
  },
  {
    label: "Church Youth Pastors — Midwest",
    filters: { ...EMPTY, job_titles: "Youth Pastor, Student Pastor, Youth Director", locations: "Ohio, US, Indiana, US, Michigan, US", keywords: "youth ministry church" },
  },
  {
    label: "Coaches & Consultants — US",
    filters: { ...EMPTY, job_titles: "Coach, Consultant, Founder", company_size: "1,10", locations: "United States", keywords: "executive leadership coach" },
  },
];

function splitCsv(s: string): string[] {
  return s.split(",").map((x) => x.trim()).filter(Boolean);
}

export default function ProspectFinder() {
  const { toast } = useToast();
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ProspectResult[]>([]);
  const [loadingEmailFor, setLoadingEmailFor] = useState<string | null>(null);
  const [loadingIntentFor, setLoadingIntentFor] = useState<string | null>(null);
  const [loadingLinkedInFor, setLoadingLinkedInFor] = useState<string | null>(null);
  const [credits, setCredits] = useState({ apolloUsed: 0, apolloLimit: 75, hunterUsed: 0, hunterLimit: 25 });
  const [exportOpen, setExportOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const periodMonth = useMemo(() => new Date().toISOString().slice(0, 7) + "-01", []);

  const loadCredits = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data } = await supabase
      .from("prospect_api_credits")
      .select("*")
      .eq("user_id", u.user.id)
      .eq("period_month", periodMonth);
    let a = 0, h = 0;
    (data ?? []).forEach((r) => {
      if (r.provider === "perplexity") a = r.credits_used;
      if (r.provider === "hunter") h = r.credits_used;
    });
    setCredits({ apolloUsed: a, apolloLimit: 75, hunterUsed: h, hunterLimit: 25 });
  };

  useEffect(() => {
    loadCredits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runSearch = async () => {
    setLoading(true);
    try {
      const payload = {
        job_titles: splitCsv(filters.job_titles),
        seniorities: splitCsv(filters.seniorities),
        company_size: splitCsv(filters.company_size),
        industries: splitCsv(filters.industries),
        locations: splitCsv(filters.locations),
        keywords: filters.keywords || undefined,
        per_page: 25,
      };
      const { data, error } = await supabase.functions.invoke("prospect-search-perplexity", { body: payload });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const raw: ProspectResult[] = data.results ?? [];
      const { emails, domains } = await fetchSuppressionSet();
      const filtered = raw.filter((r) => {
        if (r.email && emails.has(r.email.toLowerCase())) return false;
        if (r.company_domain && domains.has(r.company_domain.toLowerCase())) return false;
        return true;
      });
      const suppressed = raw.length - filtered.length;
      setResults(filtered);
      toast({
        title: data.cached ? "Cached results loaded" : `${filtered.length} prospects found`,
        description: `${data.cached ? "Cached" : `Perplexity ${data.credits_used}/${data.credits_limit}`}${suppressed ? ` to suppressed` : ""} - run Find Email to enrich`,
      });
      loadCredits();
    } catch (e) {
      toast({ title: "Search failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const findEmail = async (r: ProspectResult) => {
    if (!r.id) return;
    if (!r.email && (!r.first_name || !r.last_name || (!r.company_domain && !r.company))) {
      toast({ title: "Insufficient data", description: "Need first name, last name, and a company/domain.", variant: "destructive" });
      return;
    }
    setLoadingEmailFor(r.id ?? null);
    try {
      const { data, error } = await supabase.functions.invoke("prospect-verify-email-cascade", {
        body: {
          first_name: r.first_name,
          last_name: r.last_name,
          domain: r.company_domain,
          company: r.company,
          result_id: r.id,
          existing_email: r.email,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setResults((prev) => prev.map((x) => x.id === r.id ? {
        ...x,
        email: data.email ?? x.email,
        email_status: data.email_status ?? x.email_status,
        email_confidence: data.email_confidence ?? null,
        source: (data.sources ?? []).join("+") || x.source,
      } : x));

      if (data.email) {
        toast({
          title: data.email_confidence >= 90 ? "✓ Deliverable email verified" : "Email found",
          description: `${data.email} · ${data.email_confidence}% confidence (${data.email_status})`,
        });
      } else {
        toast({ title: "No email found", description: data.message ?? "Cascade could not locate an email." });
      }
      loadCredits();
    } catch (e) {
      toast({ title: "Verify cascade failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    } finally {
      setLoadingEmailFor(null);
    }
  };

  const enrichIntent = async (r: ProspectResult) => {
    if (!r.id || !r.company) return;
    setLoadingIntentFor(r.id);
    try {
      const { data, error } = await supabase.functions.invoke("prospect-enrich-intent", {
        body: { result_id: r.id, company: r.company, domain: r.company_domain },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResults((prev) => prev.map((x) => x.id === r.id ? {
        ...x,
        intent_score: data.intent_score,
        intent_signals: data.intent_signals,
        tech_stack: data.tech_stack,
      } : x));
      toast({
        title: `Intent ${data.intent_score}/100`,
        description: data.intent_signals?.summary || `${data.tech_stack?.length ?? 0} tech detected, ${data.intent_signals?.signals?.length ?? 0} signals`,
      });
    } catch (e) {
      toast({ title: "Intent scan failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    } finally {
      setLoadingIntentFor(null);
    }
  };

  const enrichLinkedIn = async (r: ProspectResult) => {
    if (!r.id) return;
    setLoadingLinkedInFor(r.id);
    try {
      const { data, error } = await supabase.functions.invoke("prospect-enrich-linkedin", {
        body: {
          result_id: r.id,
          full_name: r.full_name,
          first_name: r.first_name,
          last_name: r.last_name,
          title: r.title,
          company: r.company,
          linkedin_url: r.linkedin_url,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResults((prev) => prev.map((x) => x.id === r.id ? {
        ...x,
        linkedin_headline: data.linkedin_headline,
        linkedin_recent_posts: data.linkedin_recent_posts,
        personalization_snippet: data.personalization_snippet,
      } : x));
      toast({
        title: data.personalization_snippet ? "✨ Personalization ready" : "LinkedIn enriched",
        description: data.personalization_snippet
          ? data.personalization_snippet.slice(0, 120) + (data.personalization_snippet.length > 120 ? "…" : "")
          : data.linkedin_headline ?? "No public LinkedIn data found.",
      });
    } catch (e) {
      toast({ title: "LinkedIn enrichment failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    } finally {
      setLoadingLinkedInFor(null);
    }
  };

  const addToList = (r: ProspectResult) => {
    toast({ title: "Coming soon", description: `Saved-list functionality wires into Outreach in next phase. (${r.full_name})` });
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            Prospect Finder
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Perplexity-powered prospect discovery (75/mo). Hunter.io verifies emails on demand. No fabricated emails - run Find Email per row.
          </p>
        </div>
        <ProspectCreditMeter {...credits} />
      </div>

      <ProspectCompetitorComparison />

      <ProspectComplianceBanner />

      <div className="flex justify-end">
        <ProspectSuppressionManager />
      </div>

      <ProspectIcpTemplates
        currentFilters={filters as unknown as Record<string, string>}
        onLoad={(f) => setFilters({ ...EMPTY, ...f } as Filters)}
      />

      <ProspectSavedSearches currentFilters={filters as unknown as Record<string, string>} onLoad={(f) => setFilters({ ...EMPTY, ...f } as Filters)} />

      {/* Quick templates */}
      <div className="flex flex-wrap gap-2">
        {TEMPLATES.map((t) => (
          <Button key={t.label} variant="outline" size="sm" onClick={() => setFilters(t.filters)}>
            {t.label}
          </Button>
        ))}
        <Button variant="ghost" size="sm" onClick={() => setFilters(EMPTY)}>Clear</Button>
      </div>

      {/* Filter form */}
      <Card className="p-5 space-y-4 border-amber-500/20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs">Job Titles (comma-separated)</Label>
            <Input value={filters.job_titles} onChange={(e) => setFilters({ ...filters, job_titles: e.target.value })} placeholder="Owner, CEO, Founder" />
          </div>
          <div>
            <Label className="text-xs">Seniority</Label>
            <Input value={filters.seniorities} onChange={(e) => setFilters({ ...filters, seniorities: e.target.value })} placeholder="owner, founder, c_suite, vp, director" />
          </div>
          <div>
            <Label className="text-xs">Company Size (Apollo ranges)</Label>
            <Input value={filters.company_size} onChange={(e) => setFilters({ ...filters, company_size: e.target.value })} placeholder="1,10 or 11,50 or 51,200" />
          </div>
          <div>
            <Label className="text-xs">Industries</Label>
            <Input value={filters.industries} onChange={(e) => setFilters({ ...filters, industries: e.target.value })} placeholder="Mental Health Care, Religious Institutions" />
          </div>
          <div>
            <Label className="text-xs">Locations</Label>
            <Input value={filters.locations} onChange={(e) => setFilters({ ...filters, locations: e.target.value })} placeholder="Ohio, US, Texas, US" />
          </div>
          <div>
            <Label className="text-xs">Keywords</Label>
            <Textarea rows={1} value={filters.keywords} onChange={(e) => setFilters({ ...filters, keywords: e.target.value })} placeholder="DODD agency provider compliance" />
          </div>
        </div>
        <div className="flex justify-end gap-2 flex-wrap">
          <ProspectHubSpotPushButton prospects={results} size="default" />
          <EnrollProspectsButton prospects={results} disabled={!results.length} />
          <SequencePushDialog prospects={results} disabled={!results.length} />
          <ComplianceGateModal
            prospects={results}
            triggerLabel="Compliance Check"
            onApproved={(clean) => {
              setResults(clean);
              toast({ title: "Compliance approved", description: `${clean.length} clean prospects ready.` });
            }}
            disabled={!results.length}
          />
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <Upload className="w-4 h-4 mr-2" /> Import CSV
          </Button>
          <Button variant="outline" onClick={() => setExportOpen(true)} disabled={!results.length}>
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </Button>
          <Button onClick={runSearch} disabled={loading} className="bg-amber-500 hover:bg-amber-600 text-black">
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
            {loading ? "Searching web…" : "Search Prospects"}
          </Button>
        </div>
      </Card>

      <ProspectResultsTable
        results={results}
        onFindEmail={findEmail}
        onAddToList={addToList}
        onEnrichIntent={enrichIntent}
        onEnrichLinkedIn={enrichLinkedIn}
        loadingEmailFor={loadingEmailFor}
        loadingIntentFor={loadingIntentFor}
        loadingLinkedInFor={loadingLinkedInFor}
      />

      <ProspectCsvExportDialog open={exportOpen} onClose={() => setExportOpen(false)} results={results} />
      <ProspectCsvImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}
