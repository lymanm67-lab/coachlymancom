import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, ArrowDownUp, PieChart, Sparkles } from "lucide-react";
import FinanceSnapshot from "./FinanceSnapshot";
import FinanceTransactions from "./FinanceTransactions";
import FinancePnL from "./FinancePnL";
import FinanceAIInsights from "./FinanceAIInsights";

const FinanceModule = () => {
  const [tab, setTab] = useState("snapshot");

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-heading font-bold text-foreground">Finance Overview</h2>
        <p className="text-sm text-muted-foreground">Income, expenses, profit tracking, and cash flow</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="h-auto flex-wrap gap-1">
          <TabsTrigger value="snapshot" className="gap-2 text-xs">
            <TrendingUp className="w-3.5 h-3.5" /> Snapshot
          </TabsTrigger>
          <TabsTrigger value="transactions" className="gap-2 text-xs">
            <ArrowDownUp className="w-3.5 h-3.5" /> Transactions
          </TabsTrigger>
          <TabsTrigger value="pnl" className="gap-2 text-xs">
            <PieChart className="w-3.5 h-3.5" /> P&L
          </TabsTrigger>
          <TabsTrigger value="ai" className="gap-2 text-xs">
            <Sparkles className="w-3.5 h-3.5" /> AI Insights
          </TabsTrigger>
        </TabsList>

        <TabsContent value="snapshot"><FinanceSnapshot /></TabsContent>
        <TabsContent value="transactions"><FinanceTransactions /></TabsContent>
        <TabsContent value="pnl"><FinancePnL /></TabsContent>
        <TabsContent value="ai"><FinanceAIInsights /></TabsContent>
      </Tabs>
    </div>
  );
};

export default FinanceModule;
