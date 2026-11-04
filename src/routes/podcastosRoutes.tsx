import { lazy } from "react";

const PodcastOSDashboard = lazy(() => import("@/pages/podcastos/PodcastOSDashboard"));
const PodcastOSNewEpisode = lazy(() => import("@/pages/podcastos/PodcastOSNewEpisode"));
const PodcastOSBrands = lazy(() => import("@/pages/podcastos/PodcastOSBrands"));
const PodcastOSWorkspace = lazy(() => import("@/pages/podcastos/PodcastOSWorkspace"));
const PodcastOSShows = lazy(() => import("@/pages/podcastos/PodcastOSShows"));
const PodcastOSAnalytics = lazy(() => import("@/pages/podcastos/PodcastOSAnalytics"));
const PodcastOSRecord = lazy(() => import("@/pages/podcastos/PodcastOSRecord"));
const PodcastOSGuests = lazy(() => import("@/pages/podcastos/PodcastOSGuests"));
const PodcastOSGuide = lazy(() => import("@/pages/podcastos/PodcastOSGuide"));
const ClipStudio = lazy(() => import("@/pages/podcastos/ClipStudio"));

export const podcastosRoutes = [
  { path: "/podcastos", element: <PodcastOSDashboard /> },
  { path: "/podcastos/new", element: <PodcastOSNewEpisode /> },
  { path: "/podcastos/record", element: <PodcastOSRecord /> },
  { path: "/podcastos/shows", element: <PodcastOSShows /> },
  { path: "/podcastos/brands", element: <PodcastOSBrands /> },
  { path: "/podcastos/analytics", element: <PodcastOSAnalytics /> },
  { path: "/podcastos/guests", element: <PodcastOSGuests /> },
  { path: "/podcastos/guide", element: <PodcastOSGuide /> },
  { path: "/podcastos/project/:id", element: <PodcastOSWorkspace /> },
  { path: "/clip-studio", element: <ClipStudio /> },
];

