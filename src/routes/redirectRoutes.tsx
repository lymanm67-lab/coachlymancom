import { Navigate } from "react-router-dom";
import type { RouteConfig } from "./publicRoutes";

export const redirectRoutes: RouteConfig[] = [
  { path: "/coaching", element: <Navigate to="/focus-driven-coaching" replace /> },
  { path: "/compliance", element: <Navigate to="/focused-driven-compliance" replace /> },
  { path: "/dodd", element: <Navigate to="/focused-driven-compliance" replace /> },
  { path: "/faq", element: <Navigate to="/faqs" replace /> },
  { path: "/admin/book", element: <Navigate to="/book" replace /> },
  { path: "/focused-driven-coaching", element: <Navigate to="/focus-driven-coaching" replace /> },
  { path: "/team", element: <Navigate to="/" replace /> },
  { path: "/social-inbox", element: <Navigate to="/admin/marketing/inbox" replace /> },
  { path: "/sigma", element: <Navigate to="/sigma-nashville-giveaway" replace /> },
  // SEO landing-page friendly URLs -> served by /l/:slug template
  { path: "/executive-coaching-for-agency-owners", element: <Navigate to="/l/executive-coaching-for-agency-owners" replace /> },
  { path: "/six-sigma-business-coach", element: <Navigate to="/l/six-sigma-business-coach" replace /> },
  { path: "/dodd-compliance-consultant", element: <Navigate to="/l/dodd-compliance-consultant" replace /> },
  { path: "/executive-coach-for-small-business-owners", element: <Navigate to="/l/executive-coach-for-small-business-owners" replace /> },
  { path: "/leadership-coach-for-ceos", element: <Navigate to="/l/leadership-coach-for-ceos" replace /> },
];
