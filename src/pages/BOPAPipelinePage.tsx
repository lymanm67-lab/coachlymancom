import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { useBOPAData } from "@/components/bopa/useBOPA";
import { BOPAPipeline } from "@/components/bopa/BOPAPipeline";
import { BackToERPButton } from "@/components/bopa/BackToERPButton";

const BOPAPipelinePage = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const { opps, scores, refresh } = useBOPAData();
  if (checking || !isAdmin) return null;

  return (
    <>
      <Helmet><title>PASS Pipeline</title></Helmet>
      <div className="min-h-screen bg-dark-section text-foreground p-6 md:p-10">
        <div className="max-w-[1600px] mx-auto space-y-4">
          <h1 className="text-2xl font-heading font-bold">PASS Pipeline</h1>
          <p className="text-sm text-muted-foreground">Drag cards between columns to update stage. Move audiences from research to selected to pitched to converted.</p>
          <BOPAPipeline opps={opps} scores={scores} onChange={refresh} />
        </div>
      </div>
      <BackToERPButton />
    </>
  );
};

export default BOPAPipelinePage;
