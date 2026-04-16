import { lazy } from "react";
import type { RouteConfig } from "./publicRoutes";

const RejectionAdvantage = lazy(() => import("@/pages/RejectionAdvantage"));
const RejectionAssessment = lazy(() => import("@/pages/RejectionAssessment"));
const CourageDashboard = lazy(() => import("@/pages/CourageDashboard"));
const RejectionJournal = lazy(() => import("@/pages/RejectionJournal"));
const RejectionsChallenge = lazy(() => import("@/pages/RejectionsChallenge"));
const DailyCourageLoop = lazy(() => import("@/pages/DailyCourageLoop"));
const MasksAssessment = lazy(() => import("@/pages/MasksAssessment"));
const RejectionSimulator = lazy(() => import("@/pages/RejectionSimulator"));
const ShieldCoach = lazy(() => import("@/pages/ShieldCoach"));
const RejectionWisdom = lazy(() => import("@/pages/RejectionWisdom"));
const CourageLeaderboard = lazy(() => import("@/pages/CourageLeaderboard"));
const CourageCertificate = lazy(() => import("@/pages/CourageCertificate"));
const CourageValueScore = lazy(() => import("@/pages/CourageValueScore"));
const RejectionScenarios = lazy(() => import("@/pages/RejectionScenarios"));
const ColdLeadConversionEngine = lazy(() => import("@/pages/ColdLeadConversionEngine"));

export const rejectionRoutes: RouteConfig[] = [
  { path: "/rejection-advantage", element: <RejectionAdvantage /> },
  { path: "/rejection-advantage/assessment", element: <RejectionAssessment /> },
  { path: "/rejection-advantage/dashboard", element: <CourageDashboard /> },
  { path: "/rejection-advantage/journal", element: <RejectionJournal /> },
  { path: "/rejection-advantage/challenge", element: <RejectionsChallenge /> },
  { path: "/rejection-advantage/daily", element: <DailyCourageLoop /> },
  { path: "/rejection-advantage/masks", element: <MasksAssessment /> },
  { path: "/rejection-advantage/simulator", element: <RejectionSimulator /> },
  { path: "/rejection-advantage/shield", element: <ShieldCoach /> },
  { path: "/rejection-advantage/wisdom", element: <RejectionWisdom /> },
  { path: "/rejection-advantage/leaderboard", element: <CourageLeaderboard /> },
  { path: "/rejection-advantage/certificate", element: <CourageCertificate /> },
  { path: "/rejection-advantage/value-score", element: <CourageValueScore /> },
  { path: "/rejection-advantage/scenarios", element: <RejectionScenarios /> },
  { path: "/rejection-advantage/cold-leads", element: <ColdLeadConversionEngine /> },
];
