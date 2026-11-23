import { lazy } from "react";
import PageTransition from "@/components/PageTransition";
import { isEBNHubHost } from "@/lib/ebnHost";

// Eager-load critical route
import Index from "@/pages/Index";

const SacredNotSinful = lazy(() => import("@/pages/SacredNotSinful"));
const WebinarRegister = lazy(() => import("@/pages/webinar/WebinarRegister"));
const WebinarRoom = lazy(() => import("@/pages/webinar/WebinarRoom"));
const ChallengeHub = lazy(() => import("@/pages/webinar/ChallengeHub"));
const IWillChallengeLanding = lazy(() => import("@/pages/webinar/promo/IWillChallengeLanding"));
const DoddWebinarLanding = lazy(() => import("@/pages/webinar/promo/DoddWebinarLanding"));
const MembersOnly = lazy(() => import("@/components/ebn/EBNMembersOnly"));
const EBNVideo = lazy(() => import("@/pages/EBNVideo"));
const EBNPortal = lazy(() => import("@/pages/EBNPortal"));
const EBNAgendas = lazy(() => import("@/pages/ebn/EBNAgendas"));
const EBNEvents = lazy(() => import("@/pages/ebn/EBNEvents"));
const EBNPhotos = lazy(() => import("@/pages/ebn/EBNPhotos"));
const EBNVideos = lazy(() => import("@/pages/ebn/EBNVideos"));
const EBNTbar = lazy(() => import("@/pages/ebn/EBNTbar"));
const EBNBusinesses = lazy(() => import("@/pages/ebn/EBNBusinesses"));
const EBNFaq = lazy(() => import("@/pages/ebn/EBNFaq"));
const EBNScholarship = lazy(() => import("@/pages/ebn/EBNScholarship"));
const EBNHistory = lazy(() => import("@/pages/ebn/EBNHistory"));
const EBNDocuments = lazy(() => import("@/pages/ebn/EBNDocuments"));
const EBNLogin = lazy(() => import("@/pages/ebn/EBNLogin"));
const EBNSetPassword = lazy(() => import("@/pages/ebn/EBNSetPassword"));
const EBNBenefits = lazy(() => import("@/pages/ebn/EBNBenefits"));
const EBNTextReminders = lazy(() => import("@/pages/ebn/EBNTextReminders"));
const EBNMyHub = lazy(() => import("@/pages/ebn/EBNMyHub"));
const EBNVolunteer = lazy(() => import("@/pages/ebn/EBNVolunteer"));
const EBNShare = lazy(() => import("@/pages/ebn/EBNShare"));
const EBNTbarCommittee = lazy(() => import("@/pages/ebn/EBNTbarCommittee"));
const EBNHeadshot = lazy(() => import("@/pages/ebn/EBNHeadshot"));
const EBNMeetingRsvp = lazy(() => import("@/pages/ebn/EBNMeetingRsvp"));
const EBNTbarSurvey = lazy(() => import("@/pages/ebn/EBNTbarSurvey"));
const EBNJoinSplash = lazy(() => import("@/pages/ebn/EBNJoinSplash"));
const EBNStart = lazy(() => import("@/pages/ebn/EBNStart"));
const QuickSendView = lazy(() => import("@/pages/QuickSendView"));
const FocusDrivenCoaching = lazy(() => import("@/pages/FocusDrivenCoaching"));
const SacredGreeks = lazy(() => import("@/pages/SacredGreeks"));
const SacredGreeksEmbed = lazy(() => import("@/pages/SacredGreeksEmbed"));
const FocusedDrivenCompliance = lazy(() => import("@/pages/FocusedDrivenCompliance"));
const Blog = lazy(() => import("@/pages/Blog"));
const BlogPost = lazy(() => import("@/pages/BlogPost"));
const FAQ = lazy(() => import("@/pages/FAQ"));
const Quizzes = lazy(() => import("@/pages/Quizzes"));
const PrivacyPolicy = lazy(() => import("@/pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("@/pages/TermsOfService"));
const DataDeletion = lazy(() => import("@/pages/DataDeletion"));
const FreeGuide = lazy(() => import("@/pages/FreeGuide"));
const Login = lazy(() => import("@/pages/Login"));
const ResetPassword = lazy(() => import("@/pages/ResetPassword"));
const Press = lazy(() => import("@/pages/Press"));
const About = lazy(() => import("@/pages/About"));
const BookExcerpt = lazy(() => import("@/pages/BookExcerpt"));
const Books = lazy(() => import("@/pages/Books"));
const IWillPreorder = lazy(() => import("@/pages/IWillPreorder"));
const IWillWorkbook = lazy(() => import("@/pages/IWillWorkbook"));
const Training = lazy(() => import("@/pages/Training"));
const PriceSheet = lazy(() => import("@/pages/PriceSheet"));
const Pricing = lazy(() => import("@/pages/Pricing"));
const LeadershipCoachingPillar = lazy(() => import("@/pages/LeadershipCoachingPillar"));
const ComplianceTrainingPillar = lazy(() => import("@/pages/ComplianceTrainingPillar"));
const RejectionResiliencePillar = lazy(() => import("@/pages/RejectionResiliencePillar"));
const PodcastPromo = lazy(() => import("@/pages/PodcastPromo"));
const PodcastHub = lazy(() => import("@/pages/PodcastHub"));
const IWillLetter = lazy(() => import("@/pages/IWillLetter"));
const ROICalculatorPage = lazy(() => import("@/pages/ROICalculator"));
const Products = lazy(() => import("@/pages/Products"));
const Gifts = lazy(() => import("@/pages/Gifts"));
const GiftShop = lazy(() => import("@/pages/GiftShop"));
const TracksIndex = lazy(() => import("@/pages/TracksIndex"));
const TrackSalesPage = lazy(() => import("@/pages/TrackSalesPage"));
const LearnTrackDashboard = lazy(() => import("@/pages/LearnTrackDashboard"));
const LearnTrackModule = lazy(() => import("@/pages/LearnTrackModule"));
const DODDEbook = lazy(() => import("@/pages/DODDEbook"));
const IWillEbook = lazy(() => import("@/pages/IWillEbook"));
const SacredGreeksEbook = lazy(() => import("@/pages/SacredGreeksEbook"));
const CoachFirst90DaysEbook = lazy(() => import("@/pages/CoachFirst90DaysEbook"));
const MaskAtWorkEbook = lazy(() => import("@/pages/MaskAtWorkEbook"));
const FlipbookView = lazy(() => import("@/pages/FlipbookView"));
const PublicDeck = lazy(() => import("@/pages/slides/PublicDeck"));
const PublicBooking = lazy(() => import("@/pages/PublicBooking"));
const PublicBookingIndex = lazy(() => import("@/pages/PublicBookingIndex"));
const BookingManage = lazy(() => import("@/pages/BookingManage"));
const PublicSurvey = lazy(() => import("@/pages/PublicSurvey"));
const ProofPastoralGuide = lazy(() => import("@/pages/ProofPastoralGuide"));
const ComplianceScorecard = lazy(() => import("@/pages/ComplianceScorecard"));
const ComplianceAccelerator = lazy(() => import("@/pages/ComplianceAccelerator"));
const ConsultingApplication = lazy(() => import("@/pages/ConsultingApplication"));
const StrategyCall = lazy(() => import("@/pages/StrategyCall"));
const EcosystemGateway = lazy(() => import("@/pages/EcosystemGateway"));
const ClientOnboarding = lazy(() => import("@/pages/ClientOnboarding"));
const LeadershipAssessment = lazy(() => import("@/pages/LeadershipAssessment"));
const ShatteredMasksAssessment = lazy(() => import("@/pages/ShatteredMasksAssessment"));
const SacredGreeksAssessment = lazy(() => import("@/pages/SacredGreeksAssessment"));
const WorkflowOfficeSystem = lazy(() => import("@/pages/WorkflowOfficeSystem"));
const AudioLibrary = lazy(() => import("@/pages/AudioLibrary"));
const AudioLibrarySubscribe = lazy(() => import("@/pages/AudioLibrarySubscribe"));
const EngageMeSuite = lazy(() => import("@/pages/EngageMeSuite"));
const SubmitTestimonial = lazy(() => import("@/pages/SubmitTestimonial"));
const WhyCoachLyman = lazy(() => import("@/pages/WhyCoachLyman"));
const CaseStudies = lazy(() => import("@/pages/CaseStudies"));
const FreeToolsHub = lazy(() => import("@/pages/FreeToolsHub"));
const FreeResources = lazy(() => import("@/pages/FreeResources"));
const SiteDirectory = lazy(() => import("@/pages/SiteDirectory"));
const Enterprise = lazy(() => import("@/pages/Enterprise"));
const Certification = lazy(() => import("@/pages/Certification"));
const Integrations = lazy(() => import("@/pages/Integrations"));
const Summit = lazy(() => import("@/pages/Summit"));
const AffiliateShowcase = lazy(() => import("@/pages/AffiliateShowcase"));
const SuccessDashboard = lazy(() => import("@/pages/SuccessDashboard"));
const CoachingForCoaches = lazy(() => import("@/pages/CoachingForCoaches"));
const AffiliateSignup = lazy(() => import("@/pages/AffiliateSignup"));
const AffiliateDashboard = lazy(() => import("@/pages/AffiliateDashboard"));
const EmailUnsubscribe = lazy(() => import("@/pages/EmailUnsubscribe"));
const WebinarRegistration = lazy(() => import("@/pages/WebinarRegistration"));
const PaymentSuccess = lazy(() => import("@/pages/PaymentSuccess"));
const PaymentCanceled = lazy(() => import("@/pages/PaymentCanceled"));
const Pay = lazy(() => import("@/pages/Pay"));
const SEOLandingPage = lazy(() => import("@/pages/SEOLandingPage"));
const ExampleArticles = lazy(() => import("@/pages/ExampleArticles"));
const ClarityAppEmbed = lazy(() => import("@/pages/ClarityAppEmbed"));
const ClarityPersonaBuilder = lazy(() => import("@/pages/ClarityPersonaBuilder"));
const FocusOSEmbed = lazy(() => import("@/pages/FocusOSEmbed"));
const FocusOSHREmbed = lazy(() => import("@/pages/FocusOSHREmbed"));
const StartHere = lazy(() => import("@/pages/StartHere"));
const Start = lazy(() => import("@/pages/Start"));
const Results = lazy(() => import("@/pages/Results"));
const JoinCommunity = lazy(() => import("@/pages/JoinCommunity"));
const AdLaunchPlaybook = lazy(() => import("@/pages/AdLaunchPlaybook"));
const ClaritySuite = lazy(() => import("@/pages/ClaritySuite"));
const FindYourMarket = lazy(() => import("@/pages/FindYourMarket"));
const MarketReport2026 = lazy(() => import("@/pages/MarketReport2026"));
const PresenterView = lazy(() => import("@/pages/PresenterView"));
const AudiencePollView = lazy(() => import("@/pages/AudiencePollView"));
const EmbedPollResults = lazy(() => import("@/pages/EmbedPollResults"));
const ClarityScore = lazy(() => import("@/pages/ClarityScore"));
const ClarityScoreResult = lazy(() => import("@/pages/ClarityScoreResult"));
const OfferLaunchpad = lazy(() => import("@/pages/OfferLaunchpad"));
const ComponentsPreview = lazy(() => import("@/pages/ComponentsPreview"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const Credentials = lazy(() => import("@/pages/Credentials"));
const Newsletter = lazy(() => import("@/pages/Newsletter"));
const NewsletterIssue = lazy(() => import("@/pages/NewsletterIssueRouter"));
const IWillPodcastPage = lazy(() => import("@/pages/IWillPodcastPage"));
const IWillEpisodePage = lazy(() => import("@/pages/IWillEpisodePage"));
const IWillBeAGuest = lazy(() => import("@/pages/IWillBeAGuest"));
const IWillEpisodeLibrary = lazy(() => import("@/pages/IWillEpisodeLibrary"));
const AICommandCenter = lazy(() => import("@/pages/AICommandCenter"));
const IWillFramework = lazy(() => import("@/pages/IWillFramework"));
const SocialGroupApproval = lazy(() => import("@/pages/SocialGroupApproval"));



const P = PageTransition;

// On the Bobcat Hub's own web address, the home page IS the hub.
const HomeRoute = () => (isEBNHubHost() ? <MembersOnly><EBNPortal /></MembersOnly> : <Index />);

export interface RouteConfig {
  path: string;
  element: React.ReactNode;
}

export const publicRoutes: RouteConfig[] = [
  { path: "/", element: <P><HomeRoute /></P> },
  { path: "/i-will-challenge", element: <P><IWillChallengeLanding /></P> },
  { path: "/dodd-webinar", element: <P><DoddWebinarLanding /></P> },
  { path: "/webinar/room/:token", element: <P><WebinarRoom /></P> },
  { path: "/webinar/challenge/:slug", element: <P><ChallengeHub /></P> },
  { path: "/webinar/:slug", element: <P><WebinarRegister /></P> },
  { path: "/credentials", element: <P><Credentials /></P> },
  { path: "/clarity-score", element: <P><ClarityScore /></P> },
  { path: "/clarity-score/result/:token", element: <P><ClarityScoreResult /></P> },
  { path: "/launchpad", element: <P><OfferLaunchpad /></P> },
  { path: "/tracks", element: <P><TracksIndex /></P> },
  { path: "/tracks/:slug", element: <P><TrackSalesPage /></P> },
  { path: "/learn/:slug", element: <P><LearnTrackDashboard /></P> },
  { path: "/learn/:slug/module/:index", element: <P><LearnTrackModule /></P> },
  { path: "/sacred-not-sinful", element: <P><SacredNotSinful /></P> },
  { path: "/focus-driven-coaching", element: <P><FocusDrivenCoaching /></P> },
  { path: "/coaching-for-coaches", element: <P><CoachingForCoaches /></P> },
  { path: "/sacred-greeks", element: <P><SacredGreeks /></P> },
  { path: "/sacredgreeks-site", element: <P><SacredGreeksEmbed /></P> },
  { path: "/focused-driven-compliance", element: <P><FocusedDrivenCompliance /></P> },
  { path: "/blog", element: <P><Blog /></P> },
  { path: "/blog/:slug", element: <P><BlogPost /></P> },
  { path: "/newsletter", element: <P><Newsletter /></P> },
  { path: "/newsletter/:slug", element: <P><NewsletterIssue /></P> },
  { path: "/faqs", element: <P><FAQ /></P> },
  { path: "/quizzes", element: <P><Quizzes /></P> },
  { path: "/privacy-policy", element: <P><PrivacyPolicy /></P> },
  { path: "/terms-of-service", element: <P><TermsOfService /></P> },
  { path: "/data-deletion", element: <P><DataDeletion /></P> },
  { path: "/free-guide", element: <P><FreeGuide /></P> },
  { path: "/login", element: <P><Login /></P> },
  { path: "/reset-password", element: <P><ResetPassword /></P> },
  { path: "/about", element: <P><About /></P> },
  { path: "/books/focused-driven-millionaire", element: <P><BookExcerpt /></P> },
  { path: "/press", element: <P><Press /></P> },
  { path: "/books", element: <P><Books /></P> },
  { path: "/preorder-i-will", element: <P><IWillPreorder /></P> },
  { path: "/ebn/video", element: <P><MembersOnly><EBNVideo /></MembersOnly></P> },
  { path: "/ebn", element: <P><MembersOnly><EBNPortal /></MembersOnly></P> },
  { path: "/ebn/agendas", element: <P><MembersOnly><EBNAgendas /></MembersOnly></P> },
  { path: "/ebn/agendas/:id", element: <P><MembersOnly><EBNAgendas /></MembersOnly></P> },
  { path: "/ebn/events", element: <P><MembersOnly><EBNEvents /></MembersOnly></P> },
  { path: "/ebn/events/:id", element: <P><MembersOnly><EBNEvents /></MembersOnly></P> },
  { path: "/ebn/photos", element: <P><MembersOnly><EBNPhotos /></MembersOnly></P> },
  { path: "/ebn/videos", element: <P><MembersOnly><EBNVideos /></MembersOnly></P> },
  { path: "/ebn/photos/:id", element: <P><MembersOnly><EBNPhotos /></MembersOnly></P> },
  { path: "/ebn/tbar", element: <P><MembersOnly><EBNTbar /></MembersOnly></P> },
  { path: "/ebn/faq", element: <P><MembersOnly><EBNFaq /></MembersOnly></P> },
  { path: "/ebn/businesses", element: <P><MembersOnly><EBNBusinesses /></MembersOnly></P> },
  { path: "/ebn/scholarship", element: <P><MembersOnly><EBNScholarship /></MembersOnly></P> },
  { path: "/ebn/benefits", element: <P><MembersOnly><EBNBenefits /></MembersOnly></P> },
  { path: "/ebn/text-reminders", element: <P><MembersOnly><EBNTextReminders /></MembersOnly></P> },
  { path: "/ebn/history", element: <P><MembersOnly><EBNHistory /></MembersOnly></P> },
  { path: "/ebn/documents", element: <P><MembersOnly><EBNDocuments /></MembersOnly></P> },
  { path: "/ebn/login", element: <P><MembersOnly><EBNLogin /></MembersOnly></P> },
  { path: "/ebn/set-password", element: <P><MembersOnly><EBNSetPassword /></MembersOnly></P> },
  { path: "/ebn/my-hub", element: <P><MembersOnly><EBNMyHub /></MembersOnly></P> },
  { path: "/ebn/volunteer", element: <P><MembersOnly><EBNVolunteer /></MembersOnly></P> },
  { path: "/ebn/share", element: <P><MembersOnly><EBNShare /></MembersOnly></P> },
  { path: "/ebn/tbar-committee", element: <P><MembersOnly><EBNTbarCommittee /></MembersOnly></P> },
  { path: "/ebn/headshot", element: <P><MembersOnly><EBNHeadshot /></MembersOnly></P> },
  { path: "/ebn/rsvp/:token", element: <P><MembersOnly><EBNMeetingRsvp /></MembersOnly></P> },
  { path: "/ebn/tbar/survey", element: <P><MembersOnly><EBNTbarSurvey /></MembersOnly></P> },
  { path: "/ebn/join", element: <P><MembersOnly><EBNJoinSplash /></MembersOnly></P> },
  { path: "/ebn/start", element: <P><MembersOnly><EBNStart /></MembersOnly></P> },
  { path: "/workbook/i-will", element: <P><IWillWorkbook /></P> },
  { path: "/training", element: <P><Training /></P> },
  { path: "/price-sheet", element: <P><PriceSheet /></P> },
  { path: "/pricing", element: <P><Pricing /></P> },
  { path: "/leadership-coaching", element: <P><LeadershipCoachingPillar /></P> },
  { path: "/compliance-training", element: <P><ComplianceTrainingPillar /></P> },
  { path: "/rejection-resilience", element: <P><RejectionResiliencePillar /></P> },
  { path: "/clarity-app", element: <P><ClarityAppEmbed /></P> },
  { path: "/clarity-app/persona-builder", element: <P><ClarityPersonaBuilder /></P> },
  { path: "/example-articles", element: <P><ExampleArticles /></P> },
  { path: "/podcast", element: <P><PodcastHub /></P> },
  { path: "/i-will-letter", element: <P><IWillLetter /></P> },
  { path: "/i-will-framework", element: <P><IWillFramework /></P> },
  { path: "/podcast/sacred-greeks", element: <P><PodcastPromo /></P> },
  { path: "/podcast/i-cant-to-i-will", element: <P><IWillPodcastPage /></P> },
  { path: "/podcast/i-cant-to-i-will/be-a-guest", element: <P><IWillBeAGuest /></P> },
  { path: "/podcast/i-cant-to-i-will/episodes", element: <P><IWillEpisodeLibrary /></P> },
  { path: "/ai-command-center", element: <P><AICommandCenter /></P> },
  { path: "/podcast/i-cant-to-i-will/:slug", element: <P><IWillEpisodePage /></P> },
  { path: "/roi-calculator", element: <P><ROICalculatorPage /></P> },
  { path: "/products", element: <P><Products /></P> },
  { path: "/gifts", element: <P><Gifts /></P> },
  { path: "/gift-shop", element: <P><GiftShop /></P> },
  { path: "/clarity-suite", element: <P><ClaritySuite /></P> },
  { path: "/dodd-ebook", element: <P><DODDEbook /></P> },
  { path: "/ebook/i-cant-to-i-will", element: <P><IWillEbook /></P> },
  { path: "/ebook/sacred-greeks-field-guide", element: <P><SacredGreeksEbook /></P> },
  { path: "/ebook/coachs-first-90-days", element: <P><CoachFirst90DaysEbook /></P> },
  { path: "/ebook/mask-you-wear-at-work", element: <P><MaskAtWorkEbook /></P> },
  { path: "/ebook/proof-pastoral-guide", element: <P><ProofPastoralGuide /></P> },
  { path: "/compliance-scorecard", element: <P><ComplianceScorecard /></P> },
  { path: "/compliance-accelerator", element: <P><ComplianceAccelerator /></P> },
  { path: "/apply", element: <P><ConsultingApplication /></P> },
  { path: "/strategy-call", element: <P><StrategyCall /></P> },
  { path: "/gateway", element: <P><EcosystemGateway /></P> },
  { path: "/onboarding", element: <P><ClientOnboarding /></P> },
  { path: "/leadership-assessment", element: <P><LeadershipAssessment /></P> },
  { path: "/shattered-masks-assessment", element: <P><ShatteredMasksAssessment /></P> },
  { path: "/sacred-greeks-assessment", element: <P><SacredGreeksAssessment /></P> },
  { path: "/workflow-office-system", element: <P><WorkflowOfficeSystem /></P> },
  { path: "/audio-library", element: <P><AudioLibrary /></P> },
  { path: "/audio-library/subscribe", element: <P><AudioLibrarySubscribe /></P> },
  { path: "/engage-me-suite", element: <P><EngageMeSuite /></P> },
  { path: "/reviews/submit", element: <P><SubmitTestimonial /></P> },
  { path: "/why-coach-lyman", element: <P><WhyCoachLyman /></P> },
  { path: "/case-studies", element: <P><CaseStudies /></P> },
  { path: "/free-tools", element: <P><FreeToolsHub /></P> },
  { path: "/free-resources", element: <P><FreeResources /></P> },
  { path: "/enterprise", element: <P><Enterprise /></P> },
  { path: "/certification", element: <P><Certification /></P> },
  { path: "/integrations", element: <P><Integrations /></P> },
  { path: "/summit", element: <P><Summit /></P> },
  { path: "/partners", element: <P><AffiliateShowcase /></P> },
  { path: "/success", element: <P><SuccessDashboard /></P> },
  { path: "/affiliate", element: <P><AffiliateSignup /></P> },
  { path: "/affiliate/dashboard", element: <P><AffiliateDashboard /></P> },
  { path: "/webinar", element: <WebinarRegistration /> },
  { path: "/email/preferences", element: <EmailUnsubscribe /> },
  { path: "/payment-success", element: <P><PaymentSuccess /></P> },
  { path: "/payment-canceled", element: <P><PaymentCanceled /></P> },
  { path: "/pay", element: <P><Pay /></P> },
  { path: "/l/:slug", element: <P><SEOLandingPage /></P> },
  { path: "/focusos-app", element: <P><FocusOSEmbed /></P> },
  { path: "/focusos-hr", element: <P><FocusOSHREmbed /></P> },
  { path: "/start-here", element: <P><StartHere /></P> },
  { path: "/start", element: <P><Start /></P> },
  { path: "/results", element: <P><Results /></P> },
  { path: "/join", element: <P><JoinCommunity /></P> },
  { path: "/ad-launch-playbook", element: <P><AdLaunchPlaybook /></P> },
  { path: "/find-your-market", element: <P><FindYourMarket /></P> },
  { path: "/market-report-2026", element: <P><MarketReport2026 /></P> },
  { path: "/present/:sessionId", element: <PresenterView /> },
  { path: "/poll/:joinCode", element: <AudiencePollView /> },
  { path: "/embed/poll/:pollId", element: <EmbedPollResults /> },
  { path: "/flipbook/:slug", element: <P><FlipbookView /></P> },
  { path: "/d/:slug", element: <PublicDeck /> },
  { path: "/book", element: <P><PublicBookingIndex /></P> },
  { path: "/book/:slug", element: <PublicBooking /> },
  { path: "/booking/:token/manage", element: <BookingManage /> },
  { path: "/survey/:token", element: <P><PublicSurvey /></P> },
  { path: "/v/:slug", element: <QuickSendView /> },
  { path: "/directory", element: <P><SiteDirectory /></P> },
  { path: "/sitemap", element: <P><SiteDirectory /></P> },
  { path: "/components-preview", element: <P><ComponentsPreview /></P> },
  { path: "/approve/social/:token", element: <P><SocialGroupApproval /></P> },
];

export const catchAllRoute: RouteConfig = {
  path: "*",
  element: <P><NotFound /></P>,
};
