import { Navigate } from "react-router-dom";
import type { RouteConfig } from "./publicRoutes";

export const redirectRoutes: RouteConfig[] = [
  { path: "/coaching", element: <Navigate to="/focus-driven-coaching" replace /> },
  { path: "/compliance", element: <Navigate to="/focused-driven-compliance" replace /> },
  { path: "/dodd", element: <Navigate to="/focused-driven-compliance" replace /> },
  { path: "/faq", element: <Navigate to="/faqs" replace /> },
  { path: "/admin/book", element: <Navigate to="/book" replace /> },
  { path: "/booking", element: <Navigate to="/book" replace /> },
  { path: "/book-clarity-call", element: <Navigate to="/book" replace /> },
  { path: "/focused-driven-coaching", element: <Navigate to="/focus-driven-coaching" replace /> },
  { path: "/team", element: <Navigate to="/" replace /> },
  { path: "/social-inbox", element: <Navigate to="/admin/marketing/inbox" replace /> },
  { path: "/sigma", element: <Navigate to="/admin/erp" replace /> },
  { path: "/sigma-nashville-giveaway", element: <Navigate to="/admin/erp" replace /> },
  { path: "/admin/campaigns/sharonann/preview", element: <Navigate to="/admin/erp" replace /> },
  // SEO landing-page friendly URLs -> served by /l/:slug template
  { path: "/executive-coaching-for-agency-owners", element: <Navigate to="/l/executive-coaching-for-agency-owners" replace /> },
  { path: "/six-sigma-business-coach", element: <Navigate to="/l/six-sigma-business-coach" replace /> },
  { path: "/dodd-compliance-consultant", element: <Navigate to="/l/dodd-compliance-consultant" replace /> },
  { path: "/executive-coach-for-small-business-owners", element: <Navigate to="/l/executive-coach-for-small-business-owners" replace /> },
  { path: "/leadership-coach-for-ceos", element: <Navigate to="/l/leadership-coach-for-ceos" replace /> },
  // Moved from public/admin route files
  { path: "/workbook", element: <Navigate to="/workbook/i-will" replace /> },
  { path: "/preorder", element: <Navigate to="/preorder-i-will" replace /> },
  { path: "/admin/content", element: <Navigate to="/content-admin" replace /> },
  { path: "/clarity-suite", element: <Navigate to="/ai-workers" replace /> },
  { path: "/clarity-suite/:slug", element: <Navigate to="/ai-workers" replace /> },
  { path: "/loom-demo", element: <Navigate to="/pitchloop" replace /> },
  { path: "/admin/deck-generator", element: <Navigate to="/admin/slides" replace /> },
  { path: "/admin/podcast-studio", element: <Navigate to="/podcastos/shows" replace /> },
  { path: "/admin/bopa", element: <Navigate to="/admin/pass" replace /> },
  { path: "/admin/bopa/opportunities", element: <Navigate to="/admin/pass/opportunities" replace /> },
  { path: "/admin/bopa/pipeline", element: <Navigate to="/admin/pass/pipeline" replace /> },
  { path: "/admin/bopa/opportunity/:id", element: <Navigate to="/admin/pass/opportunities" replace /> },
  { path: "/admin/bopa/reports", element: <Navigate to="/admin/pass/reports" replace /> },
  { path: "/admin", element: <Navigate to="/admin/erp" replace /> },
  { path: "/admin/podcast", element: <Navigate to="/podcastos/guests" replace /> },
  // EBN affiliate directory retired: the hub is an independent site with no EBN links
  { path: "/ebn/affiliates", element: <Navigate to="/ebn" replace /> },
  // Short link straight to the T-BAR survey results
  { path: "/ebn/president-letter", element: <Navigate to="/ebn/tbar#president-letter" replace /> },
  { path: "/ebn/tbar/results", element: <Navigate to="/ebn/tbar#survey-results" replace /> },
];
