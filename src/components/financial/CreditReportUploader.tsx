import { useState, useEffect, useRef } from "react";
import { Upload, Landmark, FileText, AlertTriangle, CheckCircle, Loader2, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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

const CreditReportUploader = () => {
  const [reports, setReports] = useState<CreditReport[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<CreditReport | null>(null);
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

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

      toast.success(`${bureau} report parsed: ${result.summary.totalTradelines} tradelines found`);
      await loadReports();
    } catch (e: any) {
      toast.error(e.message || "Upload failed");
    } finally {
      setUploading(null);
    }
  };

  const latestByBureau = (bureau: string) => reports.find(r => r.bureau === bureau);

  return (
    <div className="space-y-6">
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
                      <span className={((report.negative_items as any[])?.length || 0) > 0 ? "text-red-500" : "text-emerald-500"}>
                        {(report.negative_items as any[])?.length || 0} negative
                      </span>
                    </div>
                    <Badge variant="outline" className="text-xs mt-1">
                      {report.status === "parsed" ? (
                        <><CheckCircle className="h-3 w-3 mr-1 text-emerald-500" /> Parsed</>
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
                  accept=".pdf,.csv,.json,.txt"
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
                      <tr key={i} className={`border-b last:border-0 ${t.isNegative ? "bg-red-50/50" : ""}`}>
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

      <div className="text-xs text-muted-foreground text-center">
        Accepted formats: PDF, CSV, JSON, TXT. Reports are encrypted and stored securely.
      </div>
    </div>
  );
};

export default CreditReportUploader;
