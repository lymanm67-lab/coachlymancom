import { Navigate } from "react-router-dom";
import type { RouteConfig } from "./publicRoutes";

export const redirectRoutes: RouteConfig[] = [
  { path: "/coaching", element: <Navigate to="/focus-driven-coaching" replace /> },
  { path: "/compliance", element: <Navigate to="/focused-driven-compliance" replace /> },
  { path: "/faq", element: <Navigate to="/faqs" replace /> },
  { path: "/admin/book", element: <Navigate to="/book" replace /> },
  { path: "/focused-driven-coaching", element: <Navigate to="/focus-driven-coaching" replace /> },
  { path: "/team", element: <Navigate to="/" replace /> },
  { path: "/social-inbox", element: <Navigate to="/admin/marketing/inbox" replace /> },
];
