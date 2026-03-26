import { useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, FileSignature, Landmark, BarChart3, BookTemplate } from "lucide-react";
import { Helmet } from "react-helmet-async";
import AdminProposals from "@/components/documents/ProposalsTab";
import AdminAgreements from "@/components/documents/AgreementsTab";
import PromissoryNotesTab from "@/components/documents/PromissoryNotesTab";
import PromissoryPortfolioDashboard from "@/components/documents/PromissoryPortfolioDashboard";
import DocumentTemplateLibrary from "@/components/documents/DocumentTemplateLibrary";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const AdminDocuments = () => {
  useRequireAdmin();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") || "proposals";

  // Template → composer state
  const [templateAction, setTemplateAction] = useState<{ type: string; data: any } | null>(null);

  const handleUseTemplate = (template: any) => {
    const data = template.template_data;
    const docType = template.doc_type;

    // Navigate to the correct tab and pass template data
    setTemplateAction({ type: docType, data });
    
    if (docType === "proposal") {
      setSearchParams({ tab: "proposals" });
    } else if (docType === "agreement") {
      setSearchParams({ tab: "agreements" });
    } else if (docType === "promissory") {
      setSearchParams({ tab: "promissory" });
    }

    toast.success(`Template "${template.name}" loaded!`);
  };

  // Clear template action when consumed
  const clearTemplateAction = () => setTemplateAction(null);

  return (
    <>
      <Helmet><title>Documents | Admin</title></Helmet>
      <div className="container max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-display font-bold">Documents</h1>
          <p className="text-sm text-muted-foreground">Create, send, and track proposals, agreements & promissory notes</p>
        </div>

        <Tabs value={tab} onValueChange={(v) => setSearchParams({ tab: v })}>
          <TabsList className="mb-6 flex-wrap h-auto gap-1">
            <TabsTrigger value="templates" className="gap-2">
              <BookTemplate className="w-4 h-4" /> Templates
            </TabsTrigger>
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

          <TabsContent value="templates">
            <DocumentTemplateLibrary onUseTemplate={handleUseTemplate} />
          </TabsContent>
          <TabsContent value="proposals">
            <AdminProposals
              templateData={templateAction?.type === "proposal" ? templateAction.data : undefined}
              onTemplateConsumed={clearTemplateAction}
            />
          </TabsContent>
          <TabsContent value="agreements">
            <AdminAgreements
              templateData={templateAction?.type === "agreement" ? templateAction.data : undefined}
              onTemplateConsumed={clearTemplateAction}
            />
          </TabsContent>
          <TabsContent value="promissory">
            <PromissoryNotesTab
              templateData={templateAction?.type === "promissory" ? templateAction.data : undefined}
              onTemplateConsumed={clearTemplateAction}
            />
          </TabsContent>
          <TabsContent value="portfolio"><PromissoryPortfolioDashboard /></TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default AdminDocuments;
