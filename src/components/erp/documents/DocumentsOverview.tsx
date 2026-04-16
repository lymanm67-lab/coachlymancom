import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, AlertTriangle, CheckCircle2, Clock, Shield, FileSignature } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const DocumentsOverview = () => {
  const [stats, setStats] = useState({ totalDocs: 0, active: 0, expiringSoon: 0, expired: 0, totalAgreements: 0, signed: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ data: docs }, { data: agreements }] = await Promise.all([
        supabase.from("compliance_documents").select("id, status, expiration_date"),
        supabase.from("agreements").select("id, status"),
      ]);

      const d = docs || [];
      const a = agreements || [];
      const today = new Date().toISOString().split("T")[0];
      const soon = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];

      setStats({
        totalDocs: d.length,
        active: d.filter(x => x.status === "active").length,
        expiringSoon: d.filter(x => x.expiration_date && x.expiration_date <= soon && x.expiration_date >= today).length,
        expired: d.filter(x => x.expiration_date && x.expiration_date < today).length,
        totalAgreements: a.length,
        signed: a.filter(x => x.status === "signed").length,
      });
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="text-center py-12 text-muted-foreground text-sm">Loading...</div>;

  const kpis = [
    { label: "Total Documents", value: stats.totalDocs, icon: FileText, color: "text-primary" },
    { label: "Active", value: stats.active, icon: CheckCircle2, color: "text-emerald-400" },
    { label: "Expiring Soon", value: stats.expiringSoon, icon: Clock, color: "text-amber-400" },
    { label: "Expired", value: stats.expired, icon: AlertTriangle, color: "text-red-400" },
    { label: "Agreements", value: stats.totalAgreements, icon: FileSignature, color: "text-blue-400" },
    { label: "Signed", value: stats.signed, icon: Shield, color: "text-emerald-400" },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {kpis.map(k => (
        <Card key={k.label}>
          <CardContent className="pt-4 pb-3 flex items-center gap-3">
            <k.icon className={`w-8 h-8 ${k.color} shrink-0`} />
            <div>
              <p className="text-xs text-muted-foreground">{k.label}</p>
              <p className="text-2xl font-bold font-heading">{k.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default DocumentsOverview;
