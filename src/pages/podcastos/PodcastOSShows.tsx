import { Helmet } from "react-helmet-async";
import StudioShell from "@/components/podcastos/StudioShell";
import PodcastOSGate from "@/pages/podcastos/PodcastOSGate";
import PodcastStudioLegacy from "@/pages/PodcastStudio";

export default function PodcastOSShows() {
  return (
    <PodcastOSGate>
      <Helmet>
        <title>Shows and RSS | PodcastOS Studio</title>
        <meta name="description" content="Manage podcast shows, published episodes, and RSS feeds inside PodcastOS Studio." />
      </Helmet>
      <StudioShell>
        <PodcastStudioLegacy />
      </StudioShell>
    </PodcastOSGate>
  );
}
