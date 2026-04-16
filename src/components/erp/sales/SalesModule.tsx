import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Receipt, FileText, TrendingUp, Sparkles } from "lucide-react";
import SalesInvoices from "./SalesInvoices";
import SalesQuotes from "./SalesQuotes";
import SalesOverview from "./SalesOverview";
import SalesAIInsights from "./SalesAIInsights";

const SalesModule = () => {
  const [tab, setTab] = useState("overview");

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-heading font-bold text-foreground">Sales & Invoicing</h2>
        <p className="text-sm text-muted-foreground">Quotes, invoices, payments, and revenue tracking</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="h-auto flex-wrap gap-1">
          <TabsTrigger value="overview" className="gap-2 text-xs">
            <TrendingUp className="w-3.5 h-3.5" /> Overview
          </TabsTrigger>
          <TabsTrigger value="invoices" className="gap-2 text-xs">
            <Receipt className="w-3.5 h-3.5" /> Invoices
          </TabsTrigger>
          <TabsTrigger value="quotes" className="gap-2 text-xs">
            <FileText className="w-3.5 h-3.5" /> Quotes
          </TabsTrigger>
          <TabsTrigger value="ai" className="gap-2 text-xs">
            <Sparkles className="w-3.5 h-3.5" /> AI Insights
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview"><SalesOverview /></TabsContent>
        <TabsContent value="invoices"><SalesInvoices /></TabsContent>
        <TabsContent value="quotes"><SalesQuotes /></TabsContent>
        <TabsContent value="ai"><SalesAIInsights /></TabsContent>
      </Tabs>
    </div>
  );
};

export default SalesModule;
