import { useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, FileSignature, Landmark, BarChart3 } from "lucide-react";
import { Helmet } from "react-helmet-async";
import AdminProposals from "@/components/documents/ProposalsTab";
import AdminAgreements from "@/components/documents/AgreementsTab";
import PromissoryNotesTab from "@/components/documents/PromissoryNotesTab";
import PromissoryPortfolioDashboard from "@/components/documents/PromissoryPortfolioDashboard";
import { useSearchParams } from "react-router-dom";

const AdminDocuments = () => {
  useRequireAdmin();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") || "proposals";

  return (
    <>
      <Helmet><title>Documents | Admin</title></Helmet>
      <div className="container max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-display font-bold">Documents</h1>
          <p className="text-sm text-muted-foreground">Create, send, and track proposals, agreements & promissory notes</p>
        </div>

        <Tabs value={tab} onValueChange={(v) => setSearchParams({ tab: v })}>
          <TabsList className="mb-6">
            <TabsTrigger value="proposals" className="gap-2">
              <FileText className="w-4 h-4" /> Proposals
            </TabsTrigger>
            <TabsTrigger value="agreements" className="gap-2">
              <FileSignature className="w-4 h-4" /> Agreements
            </TabsTrigger>
            <TabsTrigger value="promissory" className="gap-2">
              <Landmark className="w-4 h-4" /> Promissory Notes
            </TabsTrigger>
            <TabsTrigger value="portfolio" className="gap-2">
              <BarChart3 className="w-4 h-4" /> Portfolio
            </TabsTrigger>
          </TabsList>

          <TabsContent value="proposals"><AdminProposals /></TabsContent>
          <TabsContent value="agreements"><AdminAgreements /></TabsContent>
          <TabsContent value="promissory"><PromissoryNotesTab /></TabsContent>
          <TabsContent value="portfolio"><PromissoryPortfolioDashboard /></TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default AdminDocuments;
