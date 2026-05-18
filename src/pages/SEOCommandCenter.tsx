import { useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Loader2, Search, FileCode, ShieldCheck, BarChart3 } from "lucide-react";
import KeywordsTab from "@/components/seo-command/KeywordsTab";
import PageAuditTab from "@/components/seo-command/PageAuditTab";
import SchemaTab from "@/components/seo-command/SchemaTab";
import TrustProofTab from "@/components/seo-command/TrustProofTab";

export default function SEOCommandCenter() {
  const { checking, isAdmin } = useRequireAdmin();
  const [tab, setTab] = useState("keywords");

  if (checking) {
    return (
      <div className="min-h-screen grid place-items-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">SEO Command Center</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Keyword intelligence, AI search readiness, schema, and trust optimization for coachlyman.com.
          </p>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-auto">
            <TabsTrigger value="keywords" className="gap-2 py-2"><Search className="w-4 h-4" /> Keywords</TabsTrigger>
            <TabsTrigger value="audit" className="gap-2 py-2"><BarChart3 className="w-4 h-4" /> Page Audit</TabsTrigger>
            <TabsTrigger value="schema" className="gap-2 py-2"><FileCode className="w-4 h-4" /> Schema</TabsTrigger>
            <TabsTrigger value="trust" className="gap-2 py-2"><ShieldCheck className="w-4 h-4" /> Trust + Proof</TabsTrigger>
          </TabsList>

          <Card className="mt-4 p-4 md:p-6">
            <TabsContent value="keywords" className="mt-0"><KeywordsTab /></TabsContent>
            <TabsContent value="audit" className="mt-0"><PageAuditTab /></TabsContent>
            <TabsContent value="schema" className="mt-0"><SchemaTab /></TabsContent>
            <TabsContent value="trust" className="mt-0"><TrustProofTab /></TabsContent>
          </Card>
        </Tabs>
      </div>
    </div>
  );
}
