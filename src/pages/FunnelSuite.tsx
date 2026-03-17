import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useFunnel } from "@/hooks/useFunnel";
import FunnelStepIndicator from "@/components/funnel/FunnelStepIndicator";
import FunnelTestMode from "@/components/funnel/FunnelTestMode";
import EngageMeSuite from "./EngageMeSuite";

const FunnelSuite = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const testSuffix = searchParams.get("test") === "1" ? "?test=1" : "";
  const { data: funnel, isLoading } = useFunnel(slug);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!funnel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground font-body">Funnel not found.</p>
      </div>
    );
  }

  return (
    <>
      <FunnelTestMode slug={slug || ""} currentStep="suite" />
      <Helmet>
        <title>EnGAGE Me Suite — {funnel.name} | Dr. Lyman Montgomery</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <FunnelStepIndicator currentStep="suite" includeSuite />

      <EngageMeSuite
        unlocked
        onContinue={() => navigate(`/funnel/${slug}/offer${testSuffix}`)}
      />
    </>
  );
};

export default FunnelSuite;
