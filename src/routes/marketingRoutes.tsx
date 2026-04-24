import { lazy } from "react";
import { Route } from "react-router-dom";

const MarketingLayout = lazy(() => import("@/components/marketing/MarketingLayout"));
const MarketingDashboard = lazy(() => import("@/components/marketing/MarketingDashboard"));
const MarketingTeam = lazy(() => import("@/components/marketing/MarketingTeam"));
const MarketingFeedback = lazy(() => import("@/components/marketing/MarketingFeedback"));
const MarketingSettings = lazy(() => import("@/components/marketing/MarketingSettings"));
const NewCampaign = lazy(() => import("@/components/marketing/NewCampaign"));
const CampaignDetail = lazy(() => import("@/components/marketing/CampaignDetail"));
const AgentWorkspace = lazy(() => import("@/components/marketing/AgentWorkspace"));
const AIToolbox = lazy(() => import("@/pages/AIToolbox"));

// Hubs (consolidated)
const CampaignsHub = lazy(() => import("@/components/marketing/hubs/CampaignsHub"));
const CreationHub = lazy(() => import("@/components/marketing/hubs/CreationHub"));
const ResearchHub = lazy(() => import("@/components/marketing/hubs/ResearchHub"));
const AutomationHub = lazy(() => import("@/components/marketing/hubs/AutomationHub"));

// Legacy components kept reachable via deep links / bookmarks
const CampaignsList = lazy(() => import("@/components/marketing/CampaignsList"));
const LaunchCenter = lazy(() => import("@/components/marketing/LaunchCenter"));
const MarketingWeekly = lazy(() => import("@/components/marketing/MarketingWeekly"));
const MarketingAutomation = lazy(() => import("@/components/marketing/MarketingAutomation"));
const ContentStudio = lazy(() => import("@/components/marketing/ContentStudio"));
const TranslationHub = lazy(() => import("@/components/marketing/TranslationHub"));
const AssetBriefBuilder = lazy(() => import("@/components/marketing/AssetBriefBuilder"));
const PromptVault = lazy(() => import("@/components/marketing/PromptVault"));
const SocialWorkflows = lazy(() => import("@/pages/SocialWorkflows"));
const MarketResearch = lazy(() => import("@/pages/MarketResearch"));
const ContentOpportunityEngine = lazy(() => import("@/pages/ContentOpportunityEngine"));
const AIResearchHub = lazy(() => import("@/pages/AIResearchHub"));
const AIAvatarStudio = lazy(() => import("@/pages/AIAvatarStudio"));
const QueryTerminalDemo = lazy(() => import("@/pages/QueryTerminalDemo"));
const SocialInbox = lazy(() => import("@/pages/SocialInbox"));

export const MarketingRoutes = () => (
  <Route path="/admin/marketing" element={<MarketingLayout />}>
    <Route index element={<MarketingDashboard />} />
    <Route path="team" element={<MarketingTeam />} />

    {/* Consolidated hubs */}
    <Route path="campaigns" element={<CampaignsHub />} />
    <Route path="creation" element={<CreationHub />} />
    <Route path="research" element={<ResearchHub />} />
    <Route path="automation" element={<AutomationHub />} />

    {/* Campaign detail / new still standalone */}
    <Route path="campaigns/new" element={<NewCampaign />} />
    <Route path="campaigns/:id" element={<CampaignDetail />} />
    <Route path="agent/:agentId" element={<AgentWorkspace />} />

    {/* Standalone tools */}
    <Route path="ai-toolbox" element={<AIToolbox />} />
    <Route path="feedback" element={<MarketingFeedback />} />
    <Route path="settings" element={<MarketingSettings />} />

    {/* Legacy direct routes (kept for bookmarks / deep links) */}
    <Route path="campaigns-list" element={<CampaignsList />} />
    <Route path="launch-center" element={<LaunchCenter />} />
    <Route path="weekly" element={<MarketingWeekly />} />
    <Route path="content-studio" element={<ContentStudio />} />
    <Route path="translation" element={<TranslationHub />} />
    <Route path="assets" element={<AssetBriefBuilder />} />
    <Route path="prompts" element={<PromptVault />} />
    <Route path="avatar-studio" element={<AIAvatarStudio />} />
    <Route path="agent-pipelines" element={<MarketingAutomation />} />
    <Route path="social-workflows" element={<SocialWorkflows />} />
    <Route path="market-research" element={<MarketResearch />} />
    <Route path="opportunity-engine" element={<ContentOpportunityEngine />} />
    <Route path="ai-research" element={<AIResearchHub />} />
    <Route path="query-terminal-demo" element={<QueryTerminalDemo />} />
    <Route path="inbox" element={<SocialInbox />} />
  </Route>
);
