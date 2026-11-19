// Single source of truth for pages that render without site menus/widgets.
import { isEBNHubHost } from "./ebnHost";

export const FULLSCREEN_ROUTES = [
  "/teleprompter",
  "/teleprompter/remote",
  "/prism-budget",
  "/prism-budget/dashboard",
  "/ebn/video",
  "/ebn",
  "/admin/screendrop/popout",
];

export const FULLSCREEN_PREFIXES = [
  "/poll/",
  "/present/",
  "/embed/poll/",
  "/portal",
  "/onboarding",
  "/podcastos",
  "/ebn/",
  "/rejection-advantage",
  "/webinar/room/",
];

export const isFullscreenPath = (pathname: string) =>
  FULLSCREEN_ROUTES.includes(pathname) ||
  FULLSCREEN_PREFIXES.some((p) => pathname.startsWith(p)) ||
  // On the Bobcat Hub's own address the home page is the hub, so it renders
  // without Coach Lyman menus, chat bubbles or the ERP button.
  (pathname === "/" && isEBNHubHost());
