import { useState, Suspense } from "react";
import { Helmet } from "react-helmet-async";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import ERPSidebar, { type ERPModule } from "@/components/erp/ERPSidebar";
import CEODashboard from "@/components/erp/CEODashboard";
import AllAppsGrid from "@/components/erp/AllAppsGrid";
import PlaceholderModule from "@/components/erp/PlaceholderModule";
import CRMModule from "@/components/erp/crm/CRMModule";
import SalesModule from "@/components/erp/sales/SalesModule";
import FinanceModule from "@/components/erp/finance/FinanceModule";
import ProjectsModule from "@/components/erp/projects/ProjectsModule";
import DocumentsModule from "@/components/erp/documents/DocumentsModule";
import MarketingModule from "@/components/erp/marketing/MarketingModule";
import AIModule from "@/components/erp/ai/AIModule";
import ReportsAnalyticsHub from "@/components/erp/reports/ReportsAnalyticsHub";
import SettingsModule from "@/components/erp/settings/SettingsModule";
import ClientPortalModule from "@/components/erp/portal/ClientPortalModule";
import TeamModule from "@/components/erp/team/TeamModule";
import AIAssistantPanel from "@/components/erp/AIAssistantPanel";
import ModuleErrorBoundary from "@/components/ModuleErrorBoundary";
import PageSkeleton from "@/components/PageSkeleton";
import GlobalSearch from "@/components/erp/GlobalSearch";
import { GlobalSearch as SiteSearch } from "@/components/GlobalSearch";
import NotificationCenter from "@/components/erp/NotificationCenter";
import FavoritesPanel from "@/components/erp/FavoritesPanel";
import WorkflowAutomations from "@/components/erp/WorkflowAutomations";
import HRModule from "@/components/erp/hr/HRModule";
import InventoryModule from "@/components/erp/inventory/InventoryModule";
import AnalyticsDashboardModule from "@/components/erp/analytics/AnalyticsDashboardModule";
import CalendarModule from "@/components/erp/calendar/CalendarModule";
import WikiModule from "@/components/erp/wiki/WikiModule";
import StarterGrid from "@/components/erp/StarterGrid";
import { useExperienceLevel } from "@/hooks/useExperienceLevel";

const moduleLabels: Record<ERPModule, string> = {
  dashboard: "CEO Command Center",
  crm: "CRM & Relationships",
  sales: "Sales & Invoicing",
  finance: "Finance Overview",
  projects: "Projects & Delivery",
  documents: "Documents & Compliance",
  ai: "AI Command Center",
  marketing: "Marketing Operations",
  reports: "Reports & Insights",
  settings: "Admin & Settings",
  portal: "Client Portal",
  team: "Team Collaboration",
  workflows: "Workflow Automations",
  hr: "HR & Payroll",
  inventory: "Digital Products",
  analytics: "Analytics Dashboard",
  calendar: "Calendar & Scheduling",
  wiki: "Knowledge Base",
  apps: "All Apps",
};

const VALID_MODULES: ERPModule[] = [
  "dashboard","crm","sales","finance","projects","documents","ai","marketing",
  "reports","settings","portal","team","workflows","hr","inventory","analytics",
  "calendar","wiki","apps",
];

const ERPControlCenter = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const { module } = useParams<{ module?: string }>();
  const navigate = useNavigate();
  const activeModule: ERPModule =
    module && (VALID_MODULES as string[]).includes(module) ? (module as ERPModule) : "dashboard";
  const setActiveModule = (mod: ERPModule) => navigate(`/admin/erp/${mod}`);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const { level, promote } = useExperienceLevel();
  const [forceFullDashboard, setForceFullDashboard] = useState(false);
  const showStarter = level === "new" && activeModule === "dashboard" && !forceFullDashboard && !module;

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const renderModule = () => {
    if (showStarter) {
      return (
        <StarterGrid
          onPick={setActiveModule}
          onShowAll={() => setForceFullDashboard(true)}
          onPromote={async () => { await promote(); setForceFullDashboard(true); }}
        />
      );
    }
    switch (activeModule) {
      case "dashboard":
        return <CEODashboard />;
      case "apps":
        return <AllAppsGrid />;
      case "crm":
        return <CRMModule />;
      case "sales":
        return <SalesModule />;
      case "finance":
        return <FinanceModule />;
      case "projects":
        return <ProjectsModule />;
      case "documents":
        return <DocumentsModule />;
      case "ai":
        return <AIModule onOpenAssistant={() => setAiPanelOpen(true)} />;
      case "marketing":
        return <MarketingModule />;
      case "reports":
        return <ReportsAnalyticsHub analytics={<AnalyticsDashboardModule />} />;
      case "settings":
        return <SettingsModule />;
      case "portal":
        return <ClientPortalModule />;
      case "team":
        return <TeamModule />;
      case "workflows":
        return <WorkflowAutomations />;
      case "hr":
        return <HRModule />;
      case "inventory":
        return <InventoryModule />;
      case "analytics":
        return <Navigate to="/admin/erp/reports?tab=analytics" replace />;
      case "calendar":
        return <CalendarModule />;
      case "wiki":
        return <WikiModule />;
      default:
        return <CEODashboard />;
    }
  };

  return (
    <>
      <Helmet>
        <title>{moduleLabels[activeModule]} | Business OS</title>
      </Helmet>

      <div className="min-h-screen flex" style={{ background: "var(--gradient-dark)" }}>
        <ERPSidebar active={activeModule} onModuleChange={setActiveModule} />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <header className="flex items-center justify-between px-6 py-3 border-b border-border/30">
            <h1 className="text-lg font-heading font-bold text-foreground">
              {moduleLabels[activeModule]}
            </h1>
            <div className="flex items-center gap-2">
              <SiteSearch />
              <GlobalSearch />
              <FavoritesPanel />
              <NotificationCenter />
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-xs"
                onClick={() => setAiPanelOpen(!aiPanelOpen)}
              >
                <Bot className="w-3.5 h-3.5" />
                AI Command Center
              </Button>
            </div>
          </header>

          {/* Module content */}
          <main className="flex-1 overflow-y-auto p-6">
            <ModuleErrorBoundary fallbackTitle={`Error in ${moduleLabels[activeModule]}`}>
              <Suspense fallback={<PageSkeleton />}>
                {renderModule()}
              </Suspense>
            </ModuleErrorBoundary>
          </main>
        </div>

        {/* AI Assistant slide-out */}
        <AIAssistantPanel open={aiPanelOpen} onClose={() => setAiPanelOpen(false)} />
      </div>
    </>
  );
};

export default ERPControlCenter;
