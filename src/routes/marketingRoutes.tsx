import { lazy } from "react";
import { Route } from "react-router-dom";

const MarketingLayout = lazy(() => import("@/components/marketing/MarketingLayout"));
const SocialWorkflows = lazy(() => import("@/pages/SocialWorkflows"));
const MarketingDashboard = lazy(() => import("@/components/marketing/MarketingDashboard"));
const CampaignsList = lazy(() => import("@/components/marketing/CampaignsList"));
const NewCampaign = lazy(() => import("@/components/marketing/NewCampaign"));
const CampaignDetail = lazy(() => import("@/components/marketing/CampaignDetail"));
const MarketingAutomation = lazy(() => import("@/components/marketing/MarketingAutomation"));
const MarketingFeedback = lazy(() => import("@/components/marketing/MarketingFeedback"));
const MarketingWeekly = lazy(() => import("@/components/marketing/MarketingWeekly"));
const MarketingTeam = lazy(() => import("@/components/marketing/MarketingTeam"));
const MarketingSettings = lazy(() => import("@/components/marketing/MarketingSettings"));
const AgentWorkspace = lazy(() => import("@/components/marketing/AgentWorkspace"));
const ContentStudio = lazy(() => import("@/components/marketing/ContentStudio"));
const LaunchCenter = lazy(() => import("@/components/marketing/LaunchCenter"));
const TranslationHub = lazy(() => import("@/components/marketing/TranslationHub"));
const AssetBriefBuilder = lazy(() => import("@/components/marketing/AssetBriefBuilder"));
const PromptVault = lazy(() => import("@/components/marketing/PromptVault"));
const AIToolbox = lazy(() => import("@/pages/AIToolbox"));
const MarketResearch = lazy(() => import("@/pages/MarketResearch"));
const ContentOpportunityEngine = lazy(() => import("@/pages/ContentOpportunityEngine"));
const AIResearchHub = lazy(() => import("@/pages/AIResearchHub"));
const AIAvatarStudio = lazy(() => import("@/pages/AIAvatarStudio"));

export const MarketingRoutes = () => (
  <Route path="/admin/marketing" element={<MarketingLayout />}>
    <Route index element={<MarketingDashboard />} />
    <Route path="campaigns" element={<CampaignsList />} />
    <Route path="campaigns/new" element={<NewCampaign />} />
    <Route path="campaigns/:id" element={<CampaignDetail />} />
    <Route path="automation" element={<MarketingAutomation />} />
    <Route path="feedback" element={<MarketingFeedback />} />
    <Route path="weekly" element={<MarketingWeekly />} />
    <Route path="team" element={<MarketingTeam />} />
    <Route path="settings" element={<MarketingSettings />} />
    <Route path="agent/:agentId" element={<AgentWorkspace />} />
    <Route path="content-studio" element={<ContentStudio />} />
    <Route path="launch-center" element={<LaunchCenter />} />
    <Route path="translation" element={<TranslationHub />} />
    <Route path="assets" element={<AssetBriefBuilder />} />
    <Route path="prompts" element={<PromptVault />} />
    <Route path="social-workflows" element={<SocialWorkflows />} />
     <Route path="ai-toolbox" element={<AIToolbox />} />
    <Route path="market-research" element={<MarketResearch />} />
    <Route path="opportunity-engine" element={<ContentOpportunityEngine />} />
    <Route path="research" element={<AIResearchHub />} />
    <Route path="avatar-studio" element={<AIAvatarStudio />} />
  </Route>
);
