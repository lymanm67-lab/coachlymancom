import { lazy } from "react";

const PodcastOSDashboard = lazy(() => import("@/pages/podcastos/PodcastOSDashboard"));
const PodcastOSNewEpisode = lazy(() => import("@/pages/podcastos/PodcastOSNewEpisode"));
const PodcastOSBrands = lazy(() => import("@/pages/podcastos/PodcastOSBrands"));
const PodcastOSWorkspace = lazy(() => import("@/pages/podcastos/PodcastOSWorkspace"));
const PodcastOSShows = lazy(() => import("@/pages/podcastos/PodcastOSShows"));

export const podcastosRoutes = [
  { path: "/podcastos", element: <PodcastOSDashboard /> },
  { path: "/podcastos/new", element: <PodcastOSNewEpisode /> },
  { path: "/podcastos/shows", element: <PodcastOSShows /> },
  { path: "/podcastos/brands", element: <PodcastOSBrands /> },
  { path: "/podcastos/project/:id", element: <PodcastOSWorkspace /> },
];
