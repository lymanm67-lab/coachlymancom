import { lazy, Suspense, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ReportsModule from "./ReportsModule";

const MarketingAnalytics = lazy(() => import("@/pages/MarketingAnalytics"));
const FunnelAnalytics = lazy(() => import("@/pages/FunnelAnalytics"));
const SEOCommandCenter = lazy(() => import("@/pages/SEOCommandCenter"));
const BOPAReports = lazy(() => import("@/pages/BOPAReports"));

const TABS = ["business", "analytics", "marketing", "funnels", "seo", "pass"] as const;

const Lazy = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>{children}</Suspense>
);

const ReportsAnalyticsHub = ({ analytics }: { analytics: ReactNode }) => {
  const [params, setParams] = useSearchParams();
  const t = params.get("tab");
  const tab = (TABS as readonly string[]).includes(t ?? "") ? (t as string) : "business";

  return (
    <Tabs value={tab} onValueChange={(v) => setParams({ tab: v }, { replace: true })}>
      <TabsList className="mb-4 flex-wrap h-auto">
        <TabsTrigger value="business">Business</TabsTrigger>
        <TabsTrigger value="analytics">Site Analytics</TabsTrigger>
        <TabsTrigger value="marketing">Marketing</TabsTrigger>
        <TabsTrigger value="funnels">Funnels</TabsTrigger>
        <TabsTrigger value="seo">SEO</TabsTrigger>
        <TabsTrigger value="pass">PASS</TabsTrigger>
      </TabsList>
      <TabsContent value="business"><ReportsModule /></TabsContent>
      <TabsContent value="analytics">{analytics}</TabsContent>
      <TabsContent value="marketing"><Lazy><MarketingAnalytics /></Lazy></TabsContent>
      <TabsContent value="funnels"><Lazy><FunnelAnalytics /></Lazy></TabsContent>
      <TabsContent value="seo"><Lazy><SEOCommandCenter /></Lazy></TabsContent>
      <TabsContent value="pass"><Lazy><BOPAReports /></Lazy></TabsContent>
    </Tabs>
  );
};

export default ReportsAnalyticsHub;
