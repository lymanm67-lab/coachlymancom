import { lazy } from "react";
import type { RouteConfig } from "./publicRoutes";

const CoachOnboarding = lazy(() => import("@/pages/onboarding/CoachOnboarding"));

export const onboardingRoutes: RouteConfig[] = [
  { path: "/onboarding/coach", element: <CoachOnboarding /> },
];
