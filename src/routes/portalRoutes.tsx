import { lazy } from "react";
import { RouteConfig } from "./publicRoutes";

const PortalLayout = lazy(() => import("@/pages/portal/PortalLayout"));
const PortalHome = lazy(() => import("@/pages/portal/PortalHome"));
const PortalSessions = lazy(() => import("@/pages/portal/PortalSessions"));
const PortalDocuments = lazy(() => import("@/pages/portal/PortalDocuments"));
const PortalLearning = lazy(() => import("@/pages/portal/PortalLearning"));
const PortalNotes = lazy(() => import("@/pages/portal/PortalNotes"));
const PortalAccount = lazy(() => import("@/pages/portal/PortalAccount"));

// Note: Portal uses nested routing via Outlet, but our root router is flat.
// We render PortalLayout at the parent, and child paths render the layout themselves.
// Simpler: emit a single Route with children pattern is not supported here, so we
// register a wrapper element per path.
import { Routes, Route } from "react-router-dom";

const PortalRouter = () => (
  <Routes>
    <Route element={<PortalLayout />}>
      <Route index element={<PortalHome />} />
      <Route path="sessions" element={<PortalSessions />} />
      <Route path="documents" element={<PortalDocuments />} />
      <Route path="learning" element={<PortalLearning />} />
      <Route path="notes" element={<PortalNotes />} />
      <Route path="account" element={<PortalAccount />} />
    </Route>
  </Routes>
);

export const portalRoutes: RouteConfig[] = [
  { path: "/portal/*", element: <PortalRouter /> },
];
