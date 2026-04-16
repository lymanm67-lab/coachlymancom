import { lazy } from "react";
import PageTransition from "@/components/PageTransition";
import type { RouteConfig } from "./publicRoutes";

const FunnelLanding = lazy(() => import("@/pages/FunnelLanding"));
const FunnelOTM = lazy(() => import("@/pages/FunnelOTM"));
const FunnelSuite = lazy(() => import("@/pages/FunnelSuite"));
const FunnelDownsell = lazy(() => import("@/pages/FunnelDownsell"));
const FunnelThankYou = lazy(() => import("@/pages/FunnelThankYou"));

const P = PageTransition;

export const funnelRoutes: RouteConfig[] = [
  { path: "/funnel/:slug", element: <P><FunnelLanding /></P> },
  { path: "/funnel/:slug/suite", element: <P><FunnelSuite /></P> },
  { path: "/funnel/:slug/offer", element: <P><FunnelOTM /></P> },
  { path: "/funnel/:slug/vip", element: <P><FunnelDownsell /></P> },
  { path: "/funnel/:slug/thank-you", element: <P><FunnelThankYou /></P> },
];
