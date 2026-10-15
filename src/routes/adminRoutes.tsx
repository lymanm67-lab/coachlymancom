import { lazy } from "react";
import { Navigate } from "react-router-dom";
import PageTransition from "@/components/PageTransition";
import type { RouteConfig } from "./publicRoutes";

const ContentAdmin = lazy(() => import("@/pages/ContentAdmin"));
const SocialComposer = lazy(() => import("@/pages/SocialComposer"));
const AIWorkers = lazy(() => import("@/pages/AIWorkers"));
const WorkerPage = lazy(() => import("@/pages/WorkerPage"));
const PlansStreaks = lazy(() => import("@/pages/PlansStreaks"));
const WorkerHistory = lazy(() => import("@/pages/WorkerHistory"));
const AdminDashboard = lazy(() => import("@/pages/AdminDashboard"));
const ImageGeneratorPage = lazy(() => import("@/pages/ImageGeneratorPage"));
const VideoGeneratorPage = lazy(() => import("@/pages/VideoGeneratorPage"));
const MediaGallery = lazy(() => import("@/pages/MediaGallery"));
const TTSDemo = lazy(() => import("@/pages/TTSDemo"));
const LoomDemo = lazy(() => import("@/pages/LoomDemo"));
const Invoices = lazy(() => import("@/pages/Invoices"));
const Clients = lazy(() => import("@/pages/Clients"));
const SEODashboard = lazy(() => import("@/pages/SEODashboard"));
const AdminCourses = lazy(() => import("@/pages/AdminCourses"));
const AdminEvents = lazy(() => import("@/pages/AdminEvents"));
const AdminWebinarRegistrations = lazy(() => import("@/pages/AdminWebinarRegistrations"));
const BroadcastAdmin = lazy(() => import("@/pages/BroadcastAdmin"));
const EBNAgendaOpens = lazy(() => import("@/pages/admin/EBNAgendaOpens"));
const FinancialCommandCenter = lazy(() => import("@/pages/FinancialCommandCenter"));
const AdminAffiliatesPage = lazy(() => import("@/components/admin/AdminAffiliates"));
const AdminProposals = lazy(() => import("@/pages/AdminProposals"));
const ProposalView = lazy(() => import("@/pages/ProposalView"));
const AdminAgreements = lazy(() => import("@/pages/AdminAgreements"));
const AgreementView = lazy(() => import("@/pages/AgreementView"));
const AdminDocuments = lazy(() => import("@/pages/AdminDocuments"));
const PromissoryNoteView = lazy(() => import("@/pages/PromissoryNoteView"));
const AdminFunnels = lazy(() => import("@/pages/AdminFunnels"));
const MarketingMap = lazy(() => import("@/pages/MarketingMap"));
const MarketingAnalytics = lazy(() => import("@/pages/MarketingAnalytics"));
const ContentRetargeting = lazy(() => import("@/pages/ContentRetargeting"));
const LifecycleCampaigns = lazy(() => import("@/pages/LifecycleCampaigns"));
const ABTestingDashboard = lazy(() => import("@/pages/ABTestingDashboard"));
const SEOLandingPagesAdmin = lazy(() => import("@/pages/SEOLandingPagesAdmin"));
const UTMBuilder = lazy(() => import("@/pages/UTMBuilder"));
const FunnelAnalytics = lazy(() => import("@/pages/FunnelAnalytics"));
const SocialProofWidgets = lazy(() => import("@/pages/SocialProofWidgets"));
const EmailTemplateLibrary = lazy(() => import("@/pages/EmailTemplateLibrary"));
const CampaignPlaybook = lazy(() => import("@/pages/CampaignPlaybook"));
const AudioLibraryAdmin = lazy(() => import("@/pages/AudioLibraryAdmin"));
const ReputationManagement = lazy(() => import("@/pages/ReputationManagement"));
const ERPControlCenter = lazy(() => import("@/pages/ERPControlCenter"));
const PrismBudgetEmbed = lazy(() => import("@/pages/PrismBudgetEmbed"));
const PrismDashboard = lazy(() => import("@/pages/PrismDashboard"));
const Teleprompter = lazy(() => import("@/pages/Teleprompter"));
const TeleprompterRemote = lazy(() => import("@/pages/TeleprompterRemote"));
const EngagementHub = lazy(() => import("@/pages/EngagementHub"));
const EngagementSessionEdit = lazy(() => import("@/pages/EngagementSessionEdit"));
const EngagementSessionControl = lazy(() => import("@/pages/EngagementSessionControl"));
const BOPAHub = lazy(() => import("@/pages/BOPAHub"));
const BOPAOpportunities = lazy(() => import("@/pages/BOPAOpportunities"));
const BOPAPipelinePage = lazy(() => import("@/pages/BOPAPipelinePage"));
const BOPAOpportunityDetail = lazy(() => import("@/pages/BOPAOpportunityDetail"));
const BOPAReports = lazy(() => import("@/pages/BOPAReports"));
const BOPABrandingAudit = lazy(() => import("@/pages/BOPABrandingAudit"));
const AdminFlipbooks = lazy(() => import("@/pages/AdminFlipbooks"));
const AdminScheduling = lazy(() => import("@/pages/AdminScheduling"));
const RemixStudio = lazy(() => import("@/pages/RemixStudio"));
const SocialScheduler = lazy(() => import("@/pages/SocialScheduler"));
const ViralLab = lazy(() => import("@/pages/ViralLab"));
const QuickSendStudio = lazy(() => import("@/pages/QuickSendStudio"));
const QuickSendPicker = lazy(() => import("@/pages/QuickSendPicker"));
const ScreenDropPopout = lazy(() => import("@/pages/ScreenDropPopout"));
const SalesCoach = lazy(() => import("@/pages/SalesCoach"));
const AuctionPlaybook = lazy(() => import("@/pages/AuctionPlaybook"));
const SlidesLibrary = lazy(() => import("@/pages/slides/SlidesLibrary"));
const SlideEditor = lazy(() => import("@/pages/slides/SlideEditor"));
const SlidePresent = lazy(() => import("@/pages/slides/SlidePresent"));
const SlidePresenter = lazy(() => import("@/pages/slides/SlidePresenter"));
const SlidesPrint = lazy(() => import("@/pages/slides/SlidesPrint"));
const FinancingRecovery = lazy(() => import("@/pages/FinancingRecovery"));
const AdminFinancing = lazy(() => import("@/pages/AdminFinancing"));
const AdminTracks = lazy(() => import("@/pages/AdminTracks"));
const AdminICFImporter = lazy(() => import("@/pages/AdminICFImporter"));
const AISettings = lazy(() => import("@/pages/admin/AISettings"));
const OfferLaunchpadAdmin = lazy(() => import("@/pages/admin/OfferLaunchpadAdmin"));
const BrandVoiceAdmin = lazy(() => import("@/pages/admin/BrandVoiceAdmin"));
const SEOCommandCenter = lazy(() => import("@/pages/SEOCommandCenter"));
const DevPoolReporterPage = lazy(() => import("@/pages/admin/DevPoolReporterPage"));
const IWillPodcastAdmin = lazy(() => import("@/pages/IWillPodcastAdmin"));

const NewsletterComposer = lazy(() => import("@/pages/NewsletterComposer"));
const IWillNewsletterTemplatePage = lazy(() => import("@/pages/IWillNewsletterTemplatePage"));
const WeeklyNewsletterPreview = lazy(() => import("@/pages/WeeklyNewsletterPreview"));
const EBNNewsletterPreview = lazy(() => import("@/pages/EBNNewsletterPreview"));
const SeoGrowthOps = lazy(() => import("@/pages/admin/SeoGrowthOps"));
const SharonAnnPreview = lazy(() => import("@/pages/admin/SharonAnnPreview"));
const JamieEnfieldPreview = lazy(() => import("@/pages/admin/JamieEnfieldPreview"));
const EiteljorgResults = lazy(() => import("@/pages/admin/EiteljorgResults"));
const SigmaGiveawayAdmin = lazy(() => import("@/pages/admin/SigmaGiveawayAdmin"));
const ContentEditor = lazy(() => import("@/pages/admin/ContentEditor"));




const P = PageTransition;

export const adminRoutes: RouteConfig[] = [
  { path: "/content-admin", element: <P><ContentAdmin /></P> },
  { path: "/admin/content", element: <Navigate to="/content-admin" replace /> },
  { path: "/ai-workers", element: <P><AIWorkers /></P> },
  { path: "/ai-workers/:slug", element: <P><WorkerPage /></P> },
  { path: "/clarity-suite", element: <Navigate to="/ai-workers" replace /> },
  { path: "/clarity-suite/:slug", element: <Navigate to="/ai-workers" replace /> },
  { path: "/history", element: <P><WorkerHistory /></P> },
  { path: "/admin", element: <P><AdminDashboard /></P> },
  { path: "/image-generator", element: <P><ImageGeneratorPage /></P> },
  { path: "/video-generator", element: <P><VideoGeneratorPage /></P> },
  { path: "/media-gallery", element: <P><MediaGallery /></P> },
  { path: "/tts-demo", element: <P><TTSDemo /></P> },
  { path: "/pitchloop", element: <P><LoomDemo /></P> },
  { path: "/loom-demo", element: <Navigate to="/pitchloop" replace /> },
  { path: "/invoices", element: <P><Invoices /></P> },
  { path: "/clients", element: <P><Clients /></P> },
  { path: "/seo-dashboard", element: <P><SEODashboard /></P> },
  { path: "/admin/courses", element: <P><AdminCourses /></P> },
  { path: "/admin/events", element: <P><AdminEvents /></P> },
  { path: "/admin/webinar", element: <P><AdminWebinarRegistrations /></P> },
  { path: "/admin/broadcasts", element: <P><BroadcastAdmin /></P> },
  { path: "/financial-command-center", element: <P><FinancialCommandCenter /></P> },
  { path: "/admin/proposals", element: <P><AdminProposals /></P> },
  { path: "/admin/agreements", element: <P><AdminAgreements /></P> },
  { path: "/admin/documents", element: <P><AdminDocuments /></P> },
  { path: "/admin/affiliates", element: <P><AdminAffiliatesPage /></P> },
  { path: "/proposal/:token", element: <P><ProposalView /></P> },
  { path: "/agreement/:token", element: <P><AgreementView /></P> },
  { path: "/promissory-note/:token", element: <P><PromissoryNoteView /></P> },
  { path: "/admin/funnels", element: <P><AdminFunnels /></P> },
  { path: "/admin/marketing-map", element: <P><MarketingMap /></P> },
  { path: "/admin/marketing-analytics", element: <P><MarketingAnalytics /></P> },
  { path: "/admin/content-retargeting", element: <P><ContentRetargeting /></P> },
  { path: "/admin/lifecycle-campaigns", element: <P><LifecycleCampaigns /></P> },
  { path: "/admin/ab-testing", element: <P><ABTestingDashboard /></P> },
  { path: "/admin/seo-landing-pages", element: <P><SEOLandingPagesAdmin /></P> },
  { path: "/admin/utm-builder", element: <P><UTMBuilder /></P> },
  { path: "/admin/funnel-analytics", element: <P><FunnelAnalytics /></P> },
  { path: "/admin/social-proof", element: <P><SocialProofWidgets /></P> },
  { path: "/admin/email-templates", element: <P><EmailTemplateLibrary /></P> },
  { path: "/admin/campaign-playbook", element: <P><CampaignPlaybook /></P> },
  { path: "/admin/audio-library", element: <P><AudioLibraryAdmin /></P> },
  { path: "/admin/reputation", element: <P><ReputationManagement /></P> },
  { path: "/admin/erp", element: <P><ERPControlCenter /></P> },
  { path: "/admin/erp/:module", element: <P><ERPControlCenter /></P> },
  { path: "/prism-budget", element: <P><PrismBudgetEmbed /></P> },
  { path: "/prism-budget/dashboard", element: <P><PrismDashboard /></P> },
  { path: "/teleprompter", element: <Teleprompter /> },
  { path: "/teleprompter/remote", element: <TeleprompterRemote /> },
  { path: "/admin/engagement", element: <P><EngagementHub /></P> },
  { path: "/admin/engagement/:id/edit", element: <P><EngagementSessionEdit /></P> },
  { path: "/admin/engagement/:id/control", element: <P><EngagementSessionControl /></P> },
  { path: "/admin/pass", element: <P><BOPAHub /></P> },
  { path: "/admin/pass/opportunities", element: <P><BOPAOpportunities /></P> },
  { path: "/admin/pass/pipeline", element: <P><BOPAPipelinePage /></P> },
  { path: "/admin/pass/opportunity/:id", element: <P><BOPAOpportunityDetail /></P> },
  { path: "/admin/pass/reports", element: <P><BOPAReports /></P> },
  { path: "/admin/pass/branding-audit", element: <P><BOPABrandingAudit /></P> },
  { path: "/admin/flipbooks", element: <P><AdminFlipbooks /></P> },
  { path: "/admin/scheduling", element: <P><AdminScheduling /></P> },
  { path: "/admin/remix", element: <P><RemixStudio /></P> },
  { path: "/admin/scheduler", element: <P><SocialScheduler /></P> },
  { path: "/admin/viral-lab", element: <P><ViralLab /></P> },
  { path: "/admin/quick-send", element: <P><QuickSendStudio /></P> },
  { path: "/admin/quick-send/picker", element: <P><QuickSendPicker /></P> },
  { path: "/admin/screendrop/popout", element: <ScreenDropPopout /> },
  { path: "/admin/sales-coach", element: <P><SalesCoach /></P> },
  { path: "/admin/auction-playbook", element: <P><AuctionPlaybook /></P> },
  { path: "/admin/deck-generator", element: <Navigate to="/admin/slides" replace /> },
  { path: "/admin/slides", element: <P><SlidesLibrary /></P> },
  { path: "/admin/slides/:id", element: <SlideEditor /> },
  { path: "/admin/slides/:id/present", element: <SlidePresent /> },
  { path: "/admin/slides/:id/presenter", element: <SlidePresenter /> },
  { path: "/admin/slides/:id/print", element: <SlidesPrint /> },
  { path: "/admin/financing-recovery", element: <P><FinancingRecovery /></P> },
  { path: "/admin/financing", element: <P><AdminFinancing /></P> },
  { path: "/admin/tracks", element: <P><AdminTracks /></P> },
  { path: "/admin/icf-importer", element: <P><AdminICFImporter /></P> },
  { path: "/admin/ai-settings", element: <P><AISettings /></P> },
  { path: "/admin/dev-pool", element: <P><DevPoolReporterPage /></P> },
  { path: "/admin/offer-launchpad", element: <P><OfferLaunchpadAdmin /></P> },
  { path: "/admin/brand-voice", element: <P><BrandVoiceAdmin /></P> },
  { path: "/admin/seo-command-center", element: <P><SEOCommandCenter /></P> },
  { path: "/admin/podcast", element: <P><IWillPodcastAdmin /></P> },
  { path: "/admin/podcast-studio", element: <Navigate to="/podcastos/shows" replace /> },
  { path: "/admin/newsletter", element: <P><NewsletterComposer /></P> },
  { path: "/admin/newsletter/composer", element: <P><NewsletterComposer /></P> },
  { path: "/admin/newsletter/template", element: <P><IWillNewsletterTemplatePage /></P> },
  { path: "/admin/newsletter/weekly-preview", element: <P><WeeklyNewsletterPreview /></P> },
  { path: "/admin/newsletter/ebn-preview", element: <P><EBNNewsletterPreview /></P> },
  { path: "/admin/ebn/agenda-opens", element: <P><EBNAgendaOpens /></P> },
  { path: "/admin/content-editor", element: <P><ContentEditor /></P> },

  { path: "/admin/seo-growth", element: <P><SeoGrowthOps /></P> },

  // Legacy redirects
  { path: "/admin/bopa", element: <Navigate to="/admin/pass" replace /> },
  { path: "/admin/bopa/opportunities", element: <Navigate to="/admin/pass/opportunities" replace /> },
  { path: "/admin/bopa/pipeline", element: <Navigate to="/admin/pass/pipeline" replace /> },
  { path: "/admin/bopa/opportunity/:id", element: <Navigate to="/admin/pass/opportunities" replace /> },
  { path: "/admin/bopa/reports", element: <Navigate to="/admin/pass/reports" replace /> },
  { path: "/admin/campaigns/sharonann/preview", element: <P><SharonAnnPreview /></P> },
  { path: "/admin/campaigns/jamie/preview", element: <P><JamieEnfieldPreview /></P> },
  { path: "/admin/eiteljorg-results", element: <P><EiteljorgResults /></P> },
  { path: "/admin/sigma-giveaway", element: <P><SigmaGiveawayAdmin /></P> },
  { path: "/admin/social-composer", element: <P><SocialComposer /></P> },
];
