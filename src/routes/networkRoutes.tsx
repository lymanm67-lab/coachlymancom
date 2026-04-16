import { lazy } from "react";
import PageTransition from "@/components/PageTransition";
import type { RouteConfig } from "./publicRoutes";

const NetworkDashboard = lazy(() => import("@/pages/NetworkDashboard"));
const NetworkProfile = lazy(() => import("@/pages/NetworkProfile"));
const NetworkCommunities = lazy(() => import("@/pages/NetworkCommunities"));
const CommunityDetail = lazy(() => import("@/pages/CommunityDetail"));
const LearningCenter = lazy(() => import("@/pages/LearningCenter"));
const CourseDetail = lazy(() => import("@/pages/CourseDetail"));
const Events = lazy(() => import("@/pages/Events"));
const Membership = lazy(() => import("@/pages/Membership"));
const Referrals = lazy(() => import("@/pages/Referrals"));
const ForumPage = lazy(() => import("@/pages/ForumPage"));

const P = PageTransition;

export const networkRoutes: RouteConfig[] = [
  { path: "/network", element: <P><NetworkDashboard /></P> },
  { path: "/network/profile", element: <P><NetworkProfile /></P> },
  { path: "/network/communities", element: <P><NetworkCommunities /></P> },
  { path: "/network/communities/:slug", element: <P><CommunityDetail /></P> },
  { path: "/network/communities/:slug/forum", element: <P><ForumPage /></P> },
  { path: "/network/courses", element: <P><LearningCenter /></P> },
  { path: "/network/courses/:slug", element: <P><CourseDetail /></P> },
  { path: "/network/events", element: <P><Events /></P> },
  { path: "/network/membership", element: <P><Membership /></P> },
  { path: "/network/referrals", element: <P><Referrals /></P> },
];
