import { useState, useEffect, useRef } from "react";
import { Upload, Landmark, FileText, AlertTriangle, CheckCircle, Loader2, ExternalLink, Globe, CreditCard } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface CreditReport {
  id: string;
  bureau: string;
  score: number | null;
  status: string;
  tradelines: any[];
  negative_items: any[];
  created_at: string;
  report_date: string | null;
}

const bureaus = [
  { id: "equifax", label: "Equifax", color: "text-red-500" },
  { id: "experian", label: "Experian", color: "text-blue-500" },
  { id: "transunion", label: "TransUnion", color: "text-green-500" },
];

const freeSources = [
  {
    name: "AnnualCreditReport.com",
    url: "https://www.annualcreditreport.com",
    description: "Official federally-authorized source — one free report per bureau per year (currently free weekly).",
    bureaus: ["Equifax", "Experian", "TransUnion"],
    icon: "🏛️",
  },
  {
    name: "Credit Karma",
    url: "https://www.creditkarma.com",
    description: "Free TransUnion & Equifax reports with VantageScore 3.0. Updated weekly.",
    bureaus: ["TransUnion", "Equifax"],
    icon: "📊",
  },
  {
    name: "Experian Free",
    url: "https://www.experian.com/consumer-products/free-credit-report.html",
    description: "Free Experian report + FICO Score 8 directly from the bureau.",
    bureaus: ["Experian"],
    icon: "📋",
  },
  {
    name: "Equifax Core Credit",
    url: "https://my.equifax.com/consumer-registration/UCSC/#/personal-info",
    description: "Free Equifax report with monthly updates and lock/alert features.",
    bureaus: ["Equifax"],
    icon: "🔒",
  },
  {
    name: "TransUnion Free",
    url: "https://www.transunion.com/credit-monitoring",
    description: "Free TransUnion credit report and score with credit monitoring.",
    bureaus: ["TransUnion"],
    icon: "📈",
  },
  {
    name: "NerdWallet",
    url: "https://www.nerdwallet.com/lp/free-credit-score",
    description: "Free TransUnion report + VantageScore with weekly updates.",
    bureaus: ["TransUnion"],
    icon: "🧮",
  },
  {
    name: "Your Credit Union / Bank",
    url: "",
    description: "Many credit unions and banks offer free FICO scores and credit reports — check your online banking portal.",
    bureaus: ["Varies"],
    icon: "🏦",
  },
];

const CreditReportUploader = () => {
  const [reports, setReports] = useState<CreditReport[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<CreditReport | null>(null);
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const genericFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => { loadReports(); }, []);

  const loadReports = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("credit_reports")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setReports((data as CreditReport[]) || []);
  };

  const pollForResult = async (reportId: string, bureau: string) => {
    const maxAttempts = 100;
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise(r => setTimeout(r, 3000));
      const { data } = await supabase
        .from("credit_reports")
        .select("*")
        .eq("id", reportId)
        .single();

      if (!data) continue;

      if (data.status === "parsed") {
        const tl = Array.isArray(data.tradelines) ? data.tradelines : [];
        toast.success(`${bureau} report parsed: ${tl.length} tradelines found`);
        await loadReports();
        return;
      }

      if (data.status === "error" || data.status === "no_data") {
        const parseError = typeof data.parsed_data === "object" && data.parsed_data && "error" in data.parsed_data
          ? String((data.parsed_data as { error?: unknown }).error ?? "")
          : "";
        toast.error(parseError || `${bureau} report could not be parsed. Try CSV export for fastest results.`);
        await loadReports();
        return;
      }
    }

    toast.info("Still processing in background — leave this page open and refresh in a moment.");
    await loadReports();
  };

  const handleUpload = async (bureau: string, file: File) => {
    setUploading(bureau);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bureau", bureau);

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { toast.error("Please sign in first"); return; }

      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/parse-credit-report`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: formData,
        }
      );

      const result = await resp.json();
      if (!resp.ok) throw new Error(result.error || "Upload failed");

      if (result.processing) {
        toast.info(`${bureau} report uploaded — parsing started. Large PDFs can take a few minutes.`);
        await loadReports();
        // Poll in background (don't block UI)
        pollForResult(result.report.id, bureau).finally(() => setUploading(null));
        return;
      }

      toast.success(`${bureau} report parsed: ${result.summary.totalTradelines} tradelines found`);
      await loadReports();
    } catch (e: any) {
      toast.error(e.message || "Upload failed");
    } finally {
      setUploading(null);
    }
  };

  const detectBureauFromFile = (file: File): string => {
    const name = file.name.toLowerCase();
    if (name.includes("equifax") || name.includes("eqfx")) return "equifax";
    if (name.includes("experian") || name.includes("exp")) return "experian";
    if (name.includes("transunion") || name.includes("tu")) return "transunion";
    return "equifax"; // default
  };

  const handleGenericUpload = async (file: File) => {
    const bureau = detectBureauFromFile(file);
    toast.info(`Auto-detected bureau: ${bureau.charAt(0).toUpperCase() + bureau.slice(1)}`);
    await handleUpload(bureau, file);
  };

  const latestByBureau = (bureau: string) => reports.find(r => r.bureau === bureau);

  return (
    <div className="space-y-6">
      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upload" className="text-xs sm:text-sm">
            <Upload className="h-4 w-4 mr-1.5" />
            Upload Report
          </TabsTrigger>
          <TabsTrigger value="free-sources" className="text-xs sm:text-sm">
            <Globe className="h-4 w-4 mr-1.5" />
            Get Free Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-4 mt-4">
          {/* Quick Upload Banner */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <CreditCard className="h-8 w-8 text-primary shrink-0" />
                <div className="flex-1 text-center sm:text-left">
                  <p className="font-semibold text-sm">Quick Upload</p>
                  <p className="text-xs text-muted-foreground">
                    Upload any credit report file — we'll auto-detect the bureau from the filename.
                  </p>
                </div>
                <input
                  ref={genericFileRef}
                  type="file"
                  accept=".pdf,.csv,.json,.txt,.html"
                  className="hidden"
                  onChange={e => e.target.files?.[0] && handleGenericUpload(e.target.files[0])}
                />
                <Button
                  size="sm"
                  disabled={!!uploading}
                  onClick={() => genericFileRef.current?.click()}
                >
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Upload className="h-4 w-4 mr-1" />}
                  Upload Any Report
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Bureau Upload Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {bureaus.map(b => {
              const report = latestByBureau(b.id);
              const isUploading = uploading === b.id;
              return (
                <Card key={b.id} className={`text-center transition-all ${report ? "border-primary/30" : ""}`}>
                  <CardContent className="pt-6 pb-4">
                    <Landmark className={`h-8 w-8 mx-auto mb-2 ${report ? b.color : "text-muted-foreground/40"}`} />
                    <p className="font-semibold">{b.label}</p>

                    {report ? (
                      <div className="mt-2 space-y-1">
                        {report.score && (
                          <p className="text-3xl font-bold font-display">{report.score}</p>
                        )}
                        <div className="flex justify-center gap-2 text-xs text-muted-foreground">
                          <span>{(report.tradelines as any[])?.length || 0} tradelines</span>
                          <span>•</span>
                          <span className={((report.negative_items as any[])?.length || 0) > 0 ? "text-destructive" : "text-emerald-500"}>
                            {(report.negative_items as any[])?.length || 0} negative
                          </span>
                        </div>
                        <Badge variant="outline" className="text-xs mt-1">
                          {report.status === "parsed" ? (
                            <><CheckCircle className="h-3 w-3 mr-1 text-emerald-500" /> Parsed</>
                          ) : report.status === "processing" ? (
                            <><Loader2 className="h-3 w-3 mr-1 animate-spin" /> Processing</>
                          ) : report.status === "error" ? (
                            <><AlertTriangle className="h-3 w-3 mr-1 text-destructive" /> Error</>
                          ) : (
                            <><FileText className="h-3 w-3 mr-1" /> Uploaded</>
                          )}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-2 text-xs"
                          onClick={() => setSelectedReport(report)}
                        >
                          View Details
                        </Button>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground mt-1">No report uploaded</p>
                    )}

                    <input
                      ref={el => { fileRefs.current[b.id] = el; }}
                      type="file"
                      accept=".pdf,.csv,.json,.txt,.html"
                      className="hidden"
                      onChange={e => e.target.files?.[0] && handleUpload(b.id, e.target.files[0])}
                    />
                    <Button
                      variant={report ? "outline" : "default"}
                      size="sm"
                      className="mt-3 w-full"
                      disabled={isUploading}
                      onClick={() => fileRefs.current[b.id]?.click()}
                    >
                      {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Upload className="h-4 w-4 mr-1" />}
                      {report ? "Replace" : "Upload"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="text-xs text-muted-foreground text-center">
            Accepted formats: PDF, CSV, JSON, TXT, HTML. Reports are encrypted and stored securely.
          </div>
        </TabsContent>

        <TabsContent value="free-sources" className="space-y-4 mt-4">
          <div className="text-center mb-4">
            <h3 className="font-semibold text-lg">Get Your Free Credit Reports</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Download from any source below, then upload using the Upload tab.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {freeSources.map((source) => (
              <Card key={source.name} className="hover:border-primary/30 transition-all">
                <CardContent className="py-4">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{source.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm truncate">{source.name}</p>
                        <Badge variant="secondary" className="text-[10px] shrink-0">FREE</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{source.description}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {source.bureaus.map(b => (
                          <Badge key={b} variant="outline" className="text-[10px]">{b}</Badge>
                        ))}
                      </div>
                      {source.url && (
                        <Button
                          variant="link"
                          size="sm"
                          className="px-0 h-auto mt-2 text-xs"
                          onClick={() => window.open(source.url, "_blank", "noopener")}
                        >
                          Visit Site <ExternalLink className="h-3 w-3 ml-1" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="bg-muted/50 border-dashed">
            <CardContent className="py-4 text-center">
              <p className="text-sm font-medium">📥 How to Upload</p>
              <ol className="text-xs text-muted-foreground mt-2 space-y-1 text-left max-w-md mx-auto">
                <li>1. Visit any free source above and download your credit report</li>
                <li>2. Save the report as PDF, CSV, or HTML from your browser</li>
                <li>3. Switch to the <strong>Upload Report</strong> tab and upload the file</li>
                <li>4. We'll auto-parse tradelines, scores, and negative items</li>
              </ol>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Selected Report Details */}
      {selectedReport && (
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold capitalize">{selectedReport.bureau} Report Details</h3>
              <Button variant="ghost" size="sm" onClick={() => setSelectedReport(null)}>Close</Button>
            </div>

            {(selectedReport.tradelines as any[])?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="py-2 pr-4">Creditor</th>
                      <th className="py-2 pr-4">Type</th>
                      <th className="py-2 pr-4 text-right">Balance</th>
                      <th className="py-2 pr-4 text-right">Limit</th>
                      <th className="py-2 pr-4 text-right">Util</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedReport.tradelines as any[]).map((t: any, i: number) => (
                      <tr key={i} className={`border-b last:border-0 ${t.isNegative ? "bg-destructive/5" : ""}`}>
                        <td className="py-2 pr-4 font-medium">{t.creditor}</td>
                        <td className="py-2 pr-4 text-muted-foreground">{t.accountType}</td>
                        <td className="py-2 pr-4 text-right">${t.balance?.toLocaleString()}</td>
                        <td className="py-2 pr-4 text-right">${t.creditLimit?.toLocaleString()}</td>
                        <td className="py-2 pr-4 text-right">{t.utilization}%</td>
                        <td className="py-2">
                          {t.isNegative ? (
                            <Badge variant="destructive" className="text-xs"><AlertTriangle className="h-3 w-3 mr-1" />{t.paymentStatus}</Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs text-emerald-600">{t.paymentStatus}</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">No tradelines parsed from this report.</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CreditReportUploader;
