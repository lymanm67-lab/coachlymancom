import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { lazy, Suspense } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import SkipToContent from "./components/SkipToContent";
const ReturningVisitorCTA = lazy(() => import("./components/ReturningVisitorCTA"));
const FloatingReviewBadge = lazy(() => import("./components/FloatingReviewBadge"));
const MobileBottomNav = lazy(() => import("./components/MobileBottomNav"));
const ExitIntentPopup = lazy(() => import("./components/ExitIntentReviewPopup").then(m => ({ default: m.ExitIntentReviewPopup })));
import PageTransition from "./components/PageTransition";
import BackToERP from "./components/BackToERP";
// Eager-load critical route
import Index from "./pages/Index";

// Lazy-load AppLayout (heavy: sidebar, radix sheet, sidebar context)
const AppLayout = lazy(() => import("./components/AppLayout"));
// Lazy-load TawkToChat (deferred anyway, no visual on load)
const TawkToChat = lazy(() => import("./components/TawkToChat"));
const AIChatbot = lazy(() => import("./components/AIChatbot"));
const WelcomeWizardWrapper = lazy(() => import("./components/onboarding/WelcomeWizardWrapper"));

// Lazy-load all other routes
const SacredNotSinful = lazy(() => import("./pages/SacredNotSinful"));
const FocusDrivenCoaching = lazy(() => import("./pages/FocusDrivenCoaching"));
const SacredGreeks = lazy(() => import("./pages/SacredGreeks"));
const SacredGreeksEmbed = lazy(() => import("./pages/SacredGreeksEmbed"));
const FocusedDrivenCompliance = lazy(() => import("./pages/FocusedDrivenCompliance"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Quizzes = lazy(() => import("./pages/Quizzes"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const DataDeletion = lazy(() => import("./pages/DataDeletion"));
const FreeGuide = lazy(() => import("./pages/FreeGuide"));
const ContentAdmin = lazy(() => import("./pages/ContentAdmin"));
const AIWorkers = lazy(() => import("./pages/AIWorkers"));
const WorkerPage = lazy(() => import("./pages/WorkerPage"));
const PlansStreaks = lazy(() => import("./pages/PlansStreaks"));
const WorkerHistory = lazy(() => import("./pages/WorkerHistory"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const ImageGeneratorPage = lazy(() => import("./pages/ImageGeneratorPage"));
const VideoGeneratorPage = lazy(() => import("./pages/VideoGeneratorPage"));
const MediaGallery = lazy(() => import("./pages/MediaGallery"));
const TTSDemo = lazy(() => import("./pages/TTSDemo"));
const Login = lazy(() => import("./pages/Login"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Invoices = lazy(() => import("./pages/Invoices"));
const Clients = lazy(() => import("./pages/Clients"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const PaymentCanceled = lazy(() => import("./pages/PaymentCanceled"));
const Pay = lazy(() => import("./pages/Pay"));
const Press = lazy(() => import("./pages/Press"));
const Books = lazy(() => import("./pages/Books"));
const Training = lazy(() => import("./pages/Training"));
const FocusOSEmbed = lazy(() => import("./pages/FocusOSEmbed"));
const FocusOSHREmbed = lazy(() => import("./pages/FocusOSHREmbed"));
const PrismBudgetEmbed = lazy(() => import("./pages/PrismBudgetEmbed"));
const PrismDashboard = lazy(() => import("./pages/PrismDashboard"));
const PriceSheet = lazy(() => import("./pages/PriceSheet"));
const Pricing = lazy(() => import("./pages/Pricing"));
const ClarityAppEmbed = lazy(() => import("./pages/ClarityAppEmbed"));
const LeadershipCoachingPillar = lazy(() => import("./pages/LeadershipCoachingPillar"));
const ComplianceTrainingPillar = lazy(() => import("./pages/ComplianceTrainingPillar"));
const RejectionResiliencePillar = lazy(() => import("./pages/RejectionResiliencePillar"));
const ExampleArticles = lazy(() => import("./pages/ExampleArticles"));
const SEODashboard = lazy(() => import("./pages/SEODashboard"));
const PodcastPromo = lazy(() => import("./pages/PodcastPromo"));
const ROICalculatorPage = lazy(() => import("./pages/ROICalculator"));
const NetworkDashboard = lazy(() => import("./pages/NetworkDashboard"));
const NetworkProfile = lazy(() => import("./pages/NetworkProfile"));
const NetworkCommunities = lazy(() => import("./pages/NetworkCommunities"));
const CommunityDetail = lazy(() => import("./pages/CommunityDetail"));
const LearningCenter = lazy(() => import("./pages/LearningCenter"));
const CourseDetail = lazy(() => import("./pages/CourseDetail"));
const Events = lazy(() => import("./pages/Events"));
const AdminCourses = lazy(() => import("./pages/AdminCourses"));
const AdminEvents = lazy(() => import("./pages/AdminEvents"));
const Membership = lazy(() => import("./pages/Membership"));
const JoinCommunity = lazy(() => import("./pages/JoinCommunity"));
const Referrals = lazy(() => import("./pages/Referrals"));
const Results = lazy(() => import("./pages/Results"));
const StartHere = lazy(() => import("./pages/StartHere"));
const WebinarRegistration = lazy(() => import("./pages/WebinarRegistration"));
const AdminWebinarRegistrations = lazy(() => import("./pages/AdminWebinarRegistrations"));
const CoachingForCoaches = lazy(() => import("./pages/CoachingForCoaches"));
const BroadcastAdmin = lazy(() => import("./pages/BroadcastAdmin"));
const EmailUnsubscribe = lazy(() => import("./pages/EmailUnsubscribe"));
const AffiliateSignup = lazy(() => import("./pages/AffiliateSignup"));
const AffiliateDashboard = lazy(() => import("./pages/AffiliateDashboard"));
const FinancialCommandCenter = lazy(() => import("./pages/FinancialCommandCenter"));
const AdminAffiliatesPage = lazy(() => import("./components/admin/AdminAffiliates"));
const AdminProposals = lazy(() => import("./pages/AdminProposals"));
const ProposalView = lazy(() => import("./pages/ProposalView"));
const AdminAgreements = lazy(() => import("./pages/AdminAgreements"));
const AgreementView = lazy(() => import("./pages/AgreementView"));
const AdminDocuments = lazy(() => import("./pages/AdminDocuments"));
const PromissoryNoteView = lazy(() => import("./pages/PromissoryNoteView"));
const FunnelLanding = lazy(() => import("./pages/FunnelLanding"));
const FunnelOTM = lazy(() => import("./pages/FunnelOTM"));
const FunnelSuite = lazy(() => import("./pages/FunnelSuite"));
const FunnelDownsell = lazy(() => import("./pages/FunnelDownsell"));
const FunnelThankYou = lazy(() => import("./pages/FunnelThankYou"));
const AdminFunnels = lazy(() => import("./pages/AdminFunnels"));
const AdLaunchPlaybook = lazy(() => import("./pages/AdLaunchPlaybook"));
const Products = lazy(() => import("./pages/Products"));
const Gifts = lazy(() => import("./pages/Gifts"));
const GiftShop = lazy(() => import("./pages/GiftShop"));
const ClaritySuite = lazy(() => import("./pages/ClaritySuite"));
const DODDEbook = lazy(() => import("./pages/DODDEbook"));
const IWillEbook = lazy(() => import("./pages/IWillEbook"));
const SacredGreeksEbook = lazy(() => import("./pages/SacredGreeksEbook"));
const CoachFirst90DaysEbook = lazy(() => import("./pages/CoachFirst90DaysEbook"));
const MaskAtWorkEbook = lazy(() => import("./pages/MaskAtWorkEbook"));
const ProofPastoralGuide = lazy(() => import("./pages/ProofPastoralGuide"));
const Teleprompter = lazy(() => import("./pages/Teleprompter"));
const ComplianceScorecard = lazy(() => import("./pages/ComplianceScorecard"));
const MarketingLayout = lazy(() => import("./components/marketing/MarketingLayout"));
const SocialWorkflows = lazy(() => import("./pages/SocialWorkflows"));
const MarketingDashboard = lazy(() => import("./components/marketing/MarketingDashboard"));
const CampaignsList = lazy(() => import("./components/marketing/CampaignsList"));
const NewCampaign = lazy(() => import("./components/marketing/NewCampaign"));
const CampaignDetail = lazy(() => import("./components/marketing/CampaignDetail"));
const MarketingAutomation = lazy(() => import("./components/marketing/MarketingAutomation"));
const MarketingFeedback = lazy(() => import("./components/marketing/MarketingFeedback"));
const MarketingWeekly = lazy(() => import("./components/marketing/MarketingWeekly"));
const MarketingTeam = lazy(() => import("./components/marketing/MarketingTeam"));
const MarketingSettings = lazy(() => import("./components/marketing/MarketingSettings"));
const AgentWorkspace = lazy(() => import("./components/marketing/AgentWorkspace"));
const ContentStudio = lazy(() => import("./components/marketing/ContentStudio"));
const LaunchCenter = lazy(() => import("./components/marketing/LaunchCenter"));
const TranslationHub = lazy(() => import("./components/marketing/TranslationHub"));
const AssetBriefBuilder = lazy(() => import("./components/marketing/AssetBriefBuilder"));
const PromptVault = lazy(() => import("./components/marketing/PromptVault"));
const AIToolbox = lazy(() => import("./pages/AIToolbox"));
const ComplianceAccelerator = lazy(() => import("./pages/ComplianceAccelerator"));
const ConsultingApplication = lazy(() => import("./pages/ConsultingApplication"));
const StrategyCall = lazy(() => import("./pages/StrategyCall"));
const EcosystemGateway = lazy(() => import("./pages/EcosystemGateway"));
const ClientOnboarding = lazy(() => import("./pages/ClientOnboarding"));
const LeadershipAssessment = lazy(() => import("./pages/LeadershipAssessment"));
const ShatteredMasksAssessment = lazy(() => import("./pages/ShatteredMasksAssessment"));
const SacredGreeksAssessment = lazy(() => import("./pages/SacredGreeksAssessment"));
const MarketingMap = lazy(() => import("./pages/MarketingMap"));
const MarketingAnalytics = lazy(() => import("./pages/MarketingAnalytics"));
const ContentRetargeting = lazy(() => import("./pages/ContentRetargeting"));
const LifecycleCampaigns = lazy(() => import("./pages/LifecycleCampaigns"));
const ABTestingDashboard = lazy(() => import("./pages/ABTestingDashboard"));
const SEOLandingPagesAdmin = lazy(() => import("./pages/SEOLandingPagesAdmin"));
const SEOLandingPage = lazy(() => import("./pages/SEOLandingPage"));
const UTMBuilder = lazy(() => import("./pages/UTMBuilder"));
const FunnelAnalytics = lazy(() => import("./pages/FunnelAnalytics"));
const SocialProofWidgets = lazy(() => import("./pages/SocialProofWidgets"));
const EmailTemplateLibrary = lazy(() => import("./pages/EmailTemplateLibrary"));
const CampaignPlaybook = lazy(() => import("./pages/CampaignPlaybook"));
const WorkflowOfficeSystem = lazy(() => import("./pages/WorkflowOfficeSystem"));
const AudioLibrary = lazy(() => import("./pages/AudioLibrary"));
const AudioLibrarySubscribe = lazy(() => import("./pages/AudioLibrarySubscribe"));
const AudioLibraryAdmin = lazy(() => import("./pages/AudioLibraryAdmin"));
const RejectionAdvantage = lazy(() => import("./pages/RejectionAdvantage"));
const RejectionAssessment = lazy(() => import("./pages/RejectionAssessment"));
const CourageDashboard = lazy(() => import("./pages/CourageDashboard"));
const RejectionJournal = lazy(() => import("./pages/RejectionJournal"));
const RejectionsChallenge = lazy(() => import("./pages/RejectionsChallenge"));
const DailyCourageLoop = lazy(() => import("./pages/DailyCourageLoop"));
const MasksAssessment = lazy(() => import("./pages/MasksAssessment"));
const RejectionSimulator = lazy(() => import("./pages/RejectionSimulator"));
const ShieldCoach = lazy(() => import("./pages/ShieldCoach"));
const RejectionWisdom = lazy(() => import("./pages/RejectionWisdom"));
const CourageLeaderboard = lazy(() => import("./pages/CourageLeaderboard"));
const CourageCertificate = lazy(() => import("./pages/CourageCertificate"));
const CourageValueScore = lazy(() => import("./pages/CourageValueScore"));
const RejectionScenarios = lazy(() => import("./pages/RejectionScenarios"));
const ColdLeadConversionEngine = lazy(() => import("./pages/ColdLeadConversionEngine"));
const EngageMeSuite = lazy(() => import("./pages/EngageMeSuite"));
const ForumPage = lazy(() => import("./pages/ForumPage"));
const ReputationManagement = lazy(() => import("./pages/ReputationManagement"));
const SubmitTestimonial = lazy(() => import("./pages/SubmitTestimonial"));
const WhyCoachLyman = lazy(() => import("./pages/WhyCoachLyman"));
const CaseStudies = lazy(() => import("./pages/CaseStudies"));
const FreeToolsHub = lazy(() => import("./pages/FreeToolsHub"));
const Enterprise = lazy(() => import("./pages/Enterprise"));
const Certification = lazy(() => import("./pages/Certification"));
const Integrations = lazy(() => import("./pages/Integrations"));
const Summit = lazy(() => import("./pages/Summit"));
const AffiliateShowcase = lazy(() => import("./pages/AffiliateShowcase"));
const SuccessDashboard = lazy(() => import("./pages/SuccessDashboard"));
const ERPControlCenter = lazy(() => import("./pages/ERPControlCenter"));
const AnimatedRoutes = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
        <Routes>
          <Route path="/" element={<PageTransition><Index /></PageTransition>} />
          <Route path="/sacred-not-sinful" element={<PageTransition><SacredNotSinful /></PageTransition>} />
          <Route path="/focus-driven-coaching" element={<PageTransition><FocusDrivenCoaching /></PageTransition>} />
          <Route path="/coaching-for-coaches" element={<PageTransition><CoachingForCoaches /></PageTransition>} />
          <Route path="/sacred-greeks" element={<PageTransition><SacredGreeks /></PageTransition>} />
          <Route path="/sacredgreeks-site" element={<PageTransition><SacredGreeksEmbed /></PageTransition>} />
          <Route path="/focused-driven-compliance" element={<PageTransition><FocusedDrivenCompliance /></PageTransition>} />
          <Route path="/blog" element={<PageTransition><Blog /></PageTransition>} />
          <Route path="/blog/:slug" element={<PageTransition><BlogPost /></PageTransition>} />
          <Route path="/faqs" element={<PageTransition><FAQ /></PageTransition>} />
          <Route path="/quizzes" element={<PageTransition><Quizzes /></PageTransition>} />
          <Route path="/privacy-policy" element={<PageTransition><PrivacyPolicy /></PageTransition>} />
          <Route path="/terms-of-service" element={<PageTransition><TermsOfService /></PageTransition>} />
          <Route path="/data-deletion" element={<PageTransition><DataDeletion /></PageTransition>} />
          <Route path="/free-guide" element={<PageTransition><FreeGuide /></PageTransition>} />
          <Route path="/content-admin" element={<PageTransition><ContentAdmin /></PageTransition>} />
          <Route path="/admin/content" element={<Navigate to="/content-admin" replace />} />
          <Route path="/ai-workers" element={<PageTransition><AIWorkers /></PageTransition>} />
          <Route path="/ai-workers/:slug" element={<PageTransition><WorkerPage /></PageTransition>} />
          {/* Legacy redirects */}
          <Route path="/clarity-suite" element={<Navigate to="/ai-workers" replace />} />
          <Route path="/clarity-suite/:slug" element={<Navigate to="/ai-workers" replace />} />
          <Route path="/history" element={<PageTransition><WorkerHistory /></PageTransition>} />
          <Route path="/admin" element={<PageTransition><AdminDashboard /></PageTransition>} />
          <Route path="/image-generator" element={<PageTransition><ImageGeneratorPage /></PageTransition>} />
          <Route path="/video-generator" element={<PageTransition><VideoGeneratorPage /></PageTransition>} />
          <Route path="/media-gallery" element={<PageTransition><MediaGallery /></PageTransition>} />
          <Route path="/tts-demo" element={<PageTransition><TTSDemo /></PageTransition>} />
          <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
          <Route path="/reset-password" element={<PageTransition><ResetPassword /></PageTransition>} />
          <Route path="/invoices" element={<PageTransition><Invoices /></PageTransition>} />
          <Route path="/clients" element={<PageTransition><Clients /></PageTransition>} />
          <Route path="/payment-success" element={<PageTransition><PaymentSuccess /></PageTransition>} />
          <Route path="/payment-canceled" element={<PageTransition><PaymentCanceled /></PageTransition>} />
          <Route path="/pay" element={<PageTransition><Pay /></PageTransition>} />
          <Route path="/press" element={<PageTransition><Press /></PageTransition>} />
          <Route path="/books" element={<PageTransition><Books /></PageTransition>} />
          <Route path="/training" element={<PageTransition><Training /></PageTransition>} />
          <Route path="/focusos-app" element={<PageTransition><FocusOSEmbed /></PageTransition>} />
          <Route path="/focusos-hr" element={<PageTransition><FocusOSHREmbed /></PageTransition>} />
          <Route path="/prism-budget" element={<PageTransition><PrismBudgetEmbed /></PageTransition>} />
          <Route path="/prism-budget/dashboard" element={<PageTransition><PrismDashboard /></PageTransition>} />
          <Route path="/price-sheet" element={<PageTransition><PriceSheet /></PageTransition>} />
          <Route path="/pricing" element={<PageTransition><Pricing /></PageTransition>} />
          <Route path="/leadership-coaching" element={<PageTransition><LeadershipCoachingPillar /></PageTransition>} />
          <Route path="/compliance-training" element={<PageTransition><ComplianceTrainingPillar /></PageTransition>} />
          <Route path="/rejection-resilience" element={<PageTransition><RejectionResiliencePillar /></PageTransition>} />
          <Route path="/clarity-app" element={<PageTransition><ClarityAppEmbed /></PageTransition>} />
          <Route path="/example-articles" element={<PageTransition><ExampleArticles /></PageTransition>} />
          <Route path="/seo-dashboard" element={<PageTransition><SEODashboard /></PageTransition>} />
          <Route path="/podcast" element={<PageTransition><PodcastPromo /></PageTransition>} />
          <Route path="/roi-calculator" element={<PageTransition><ROICalculatorPage /></PageTransition>} />
          <Route path="/network" element={<PageTransition><NetworkDashboard /></PageTransition>} />
          <Route path="/network/profile" element={<PageTransition><NetworkProfile /></PageTransition>} />
          <Route path="/network/communities" element={<PageTransition><NetworkCommunities /></PageTransition>} />
          <Route path="/network/communities/:slug" element={<PageTransition><CommunityDetail /></PageTransition>} />
          <Route path="/network/courses" element={<PageTransition><LearningCenter /></PageTransition>} />
          <Route path="/network/courses/:slug" element={<PageTransition><CourseDetail /></PageTransition>} />
          <Route path="/network/events" element={<PageTransition><Events /></PageTransition>} />
          <Route path="/network/membership" element={<PageTransition><Membership /></PageTransition>} />
          <Route path="/network/referrals" element={<PageTransition><Referrals /></PageTransition>} />
          <Route path="/admin/courses" element={<PageTransition><AdminCourses /></PageTransition>} />
          <Route path="/admin/events" element={<PageTransition><AdminEvents /></PageTransition>} />
          <Route path="/join" element={<PageTransition><JoinCommunity /></PageTransition>} />
          <Route path="/results" element={<PageTransition><Results /></PageTransition>} />
          <Route path="/start-here" element={<PageTransition><StartHere /></PageTransition>} />
          <Route path="/webinar" element={<WebinarRegistration />} />
          <Route path="/admin/webinar" element={<PageTransition><AdminWebinarRegistrations /></PageTransition>} />
          <Route path="/admin/broadcasts" element={<PageTransition><BroadcastAdmin /></PageTransition>} />
          <Route path="/email/preferences" element={<EmailUnsubscribe />} />
          <Route path="/affiliate" element={<PageTransition><AffiliateSignup /></PageTransition>} />
          <Route path="/affiliate/dashboard" element={<PageTransition><AffiliateDashboard /></PageTransition>} />
          <Route path="/financial-command-center" element={<PageTransition><FinancialCommandCenter /></PageTransition>} />
          <Route path="/admin/proposals" element={<PageTransition><AdminProposals /></PageTransition>} />
          <Route path="/admin/agreements" element={<PageTransition><AdminAgreements /></PageTransition>} />
          <Route path="/admin/documents" element={<PageTransition><AdminDocuments /></PageTransition>} />
          <Route path="/admin/affiliates" element={<PageTransition><AdminAffiliatesPage /></PageTransition>} />
          <Route path="/proposal/:token" element={<PageTransition><ProposalView /></PageTransition>} />
          <Route path="/agreement/:token" element={<PageTransition><AgreementView /></PageTransition>} />
          <Route path="/promissory-note/:token" element={<PageTransition><PromissoryNoteView /></PageTransition>} />
          <Route path="/funnel/:slug" element={<PageTransition><FunnelLanding /></PageTransition>} />
          <Route path="/funnel/:slug/suite" element={<PageTransition><FunnelSuite /></PageTransition>} />
          <Route path="/funnel/:slug/offer" element={<PageTransition><FunnelOTM /></PageTransition>} />
          <Route path="/funnel/:slug/vip" element={<PageTransition><FunnelDownsell /></PageTransition>} />
          <Route path="/funnel/:slug/thank-you" element={<PageTransition><FunnelThankYou /></PageTransition>} />
          <Route path="/admin/funnels" element={<PageTransition><AdminFunnels /></PageTransition>} />
          <Route path="/ad-launch-playbook" element={<PageTransition><AdLaunchPlaybook /></PageTransition>} />
          <Route path="/products" element={<PageTransition><Products /></PageTransition>} />
          <Route path="/gifts" element={<PageTransition><Gifts /></PageTransition>} />
          <Route path="/gift-shop" element={<PageTransition><GiftShop /></PageTransition>} />
          <Route path="/clarity-suite" element={<PageTransition><ClaritySuite /></PageTransition>} />
          <Route path="/dodd-ebook" element={<PageTransition><DODDEbook /></PageTransition>} />
          <Route path="/ebook/i-cant-to-i-will" element={<PageTransition><IWillEbook /></PageTransition>} />
          <Route path="/ebook/sacred-greeks-field-guide" element={<PageTransition><SacredGreeksEbook /></PageTransition>} />
          <Route path="/ebook/coachs-first-90-days" element={<PageTransition><CoachFirst90DaysEbook /></PageTransition>} />
          <Route path="/ebook/mask-you-wear-at-work" element={<PageTransition><MaskAtWorkEbook /></PageTransition>} />
          <Route path="/ebook/proof-pastoral-guide" element={<PageTransition><ProofPastoralGuide /></PageTransition>} />
          <Route path="/teleprompter" element={<Teleprompter />} />
          <Route path="/compliance-scorecard" element={<PageTransition><ComplianceScorecard /></PageTransition>} />
          <Route path="/compliance-accelerator" element={<PageTransition><ComplianceAccelerator /></PageTransition>} />
          <Route path="/apply" element={<PageTransition><ConsultingApplication /></PageTransition>} />
          <Route path="/strategy-call" element={<PageTransition><StrategyCall /></PageTransition>} />
          <Route path="/gateway" element={<PageTransition><EcosystemGateway /></PageTransition>} />
          <Route path="/onboarding" element={<PageTransition><ClientOnboarding /></PageTransition>} />
          <Route path="/leadership-assessment" element={<PageTransition><LeadershipAssessment /></PageTransition>} />
          <Route path="/shattered-masks-assessment" element={<PageTransition><ShatteredMasksAssessment /></PageTransition>} />
          <Route path="/sacred-greeks-assessment" element={<PageTransition><SacredGreeksAssessment /></PageTransition>} />
          <Route path="/admin/marketing-map" element={<PageTransition><MarketingMap /></PageTransition>} />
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
          </Route>
          <Route path="/admin/marketing-analytics" element={<PageTransition><MarketingAnalytics /></PageTransition>} />
          <Route path="/admin/content-retargeting" element={<PageTransition><ContentRetargeting /></PageTransition>} />
          <Route path="/admin/lifecycle-campaigns" element={<PageTransition><LifecycleCampaigns /></PageTransition>} />
          <Route path="/admin/ab-testing" element={<PageTransition><ABTestingDashboard /></PageTransition>} />
          <Route path="/admin/seo-landing-pages" element={<PageTransition><SEOLandingPagesAdmin /></PageTransition>} />
          <Route path="/l/:slug" element={<PageTransition><SEOLandingPage /></PageTransition>} />
          <Route path="/admin/utm-builder" element={<PageTransition><UTMBuilder /></PageTransition>} />
          <Route path="/admin/funnel-analytics" element={<PageTransition><FunnelAnalytics /></PageTransition>} />
          <Route path="/admin/social-proof" element={<PageTransition><SocialProofWidgets /></PageTransition>} />
          <Route path="/admin/email-templates" element={<PageTransition><EmailTemplateLibrary /></PageTransition>} />
          <Route path="/admin/campaign-playbook" element={<PageTransition><CampaignPlaybook /></PageTransition>} />
          <Route path="/workflow-office-system" element={<PageTransition><WorkflowOfficeSystem /></PageTransition>} />
          <Route path="/audio-library" element={<PageTransition><AudioLibrary /></PageTransition>} />
          <Route path="/audio-library/subscribe" element={<PageTransition><AudioLibrarySubscribe /></PageTransition>} />
          <Route path="/admin/audio-library" element={<PageTransition><AudioLibraryAdmin /></PageTransition>} />
          <Route path="/rejection-advantage" element={<RejectionAdvantage />} />
          <Route path="/rejection-advantage/assessment" element={<RejectionAssessment />} />
          <Route path="/rejection-advantage/dashboard" element={<CourageDashboard />} />
          <Route path="/rejection-advantage/journal" element={<RejectionJournal />} />
          <Route path="/rejection-advantage/challenge" element={<RejectionsChallenge />} />
          <Route path="/rejection-advantage/daily" element={<DailyCourageLoop />} />
          <Route path="/rejection-advantage/masks" element={<MasksAssessment />} />
          <Route path="/rejection-advantage/simulator" element={<RejectionSimulator />} />
          <Route path="/rejection-advantage/shield" element={<ShieldCoach />} />
          <Route path="/rejection-advantage/wisdom" element={<RejectionWisdom />} />
          <Route path="/rejection-advantage/leaderboard" element={<CourageLeaderboard />} />
          <Route path="/rejection-advantage/certificate" element={<CourageCertificate />} />
          <Route path="/rejection-advantage/value-score" element={<CourageValueScore />} />
          <Route path="/rejection-advantage/scenarios" element={<RejectionScenarios />} />
          <Route path="/rejection-advantage/cold-leads" element={<ColdLeadConversionEngine />} />
          <Route path="/engage-me-suite" element={<PageTransition><EngageMeSuite /></PageTransition>} />
          <Route path="/network/communities/:slug/forum" element={<PageTransition><ForumPage /></PageTransition>} />
          <Route path="/admin/reputation" element={<PageTransition><ReputationManagement /></PageTransition>} />
          <Route path="/reviews/submit" element={<PageTransition><SubmitTestimonial /></PageTransition>} />
          <Route path="/why-coach-lyman" element={<PageTransition><WhyCoachLyman /></PageTransition>} />
          <Route path="/case-studies" element={<PageTransition><CaseStudies /></PageTransition>} />
          <Route path="/free-tools" element={<PageTransition><FreeToolsHub /></PageTransition>} />
          <Route path="/enterprise" element={<PageTransition><Enterprise /></PageTransition>} />
          <Route path="/certification" element={<PageTransition><Certification /></PageTransition>} />
          <Route path="/integrations" element={<PageTransition><Integrations /></PageTransition>} />
          <Route path="/summit" element={<PageTransition><Summit /></PageTransition>} />
          <Route path="/partners" element={<PageTransition><AffiliateShowcase /></PageTransition>} />
          <Route path="/success" element={<PageTransition><SuccessDashboard /></PageTransition>} />
          <Route path="/admin/erp" element={<PageTransition><ERPControlCenter /></PageTransition>} />
          <Route path="/coaching" element={<Navigate to="/focus-driven-coaching" replace />} />
          <Route path="/compliance" element={<Navigate to="/focused-driven-compliance" replace />} />
          <Route path="/faq" element={<Navigate to="/faqs" replace />} />
          <Route path="/focused-driven-coaching" element={<Navigate to="/focus-driven-coaching" replace />} />
          <Route path="/team" element={<Navigate to="/" replace />} />
          <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
        </Routes>
    </Suspense>
  );
};

const queryClient = new QueryClient();

const FULLSCREEN_ROUTES = ["/teleprompter", "/prism-budget", "/prism-budget/dashboard"];

const AppShell = () => {
  const location = useLocation();
  const isFullscreenRoute = FULLSCREEN_ROUTES.includes(location.pathname);

  const TrackingPixels = lazy(() => import("./components/TrackingPixels"));

  return (
    <Suspense fallback={null}>
      <SkipToContent />
      <AppLayout>
        <BackToERP />
        <main id="main-content" role="main" aria-label="Page content">
          <AnimatedRoutes />
        </main>
      </AppLayout>
      {!isFullscreenRoute && (
        <>
          <TawkToChat />
          <AIChatbot />
          <MobileBottomNav />
           <ExitIntentPopup />
          <TrackingPixels />
          <WelcomeWizardWrapper />
          <ReturningVisitorCTA />
          <FloatingReviewBadge />
        </>
      )}
    </Suspense>
  );
};

const App = () => (
  <HelmetProvider>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter future={{ v7_relativeSplatPath: true }}>
            <AppShell />
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  </HelmetProvider>
);

export default App;
