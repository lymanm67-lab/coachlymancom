import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useSearchParams } from "react-router-dom";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Plus, Upload, Search } from "lucide-react";
import { BOPAGigFinder } from "@/components/bopa/BOPAGigFinder";
import { useBOPAData } from "@/components/bopa/useBOPA";
import { BOPAOpportunityForm } from "@/components/bopa/BOPAOpportunityForm";
import { BOPAOpportunityTable } from "@/components/bopa/BOPAOpportunityTable";
import { BOPAFilters, applyFilters, defaultFilters, type BOPAFilterState } from "@/components/bopa/BOPAFilters";
import { BOPAImportWizard } from "@/components/bopa/BOPAImportWizard";
import { BackToERPButton } from "@/components/bopa/BackToERPButton";

const BOPAOpportunities = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const { opps, scores, lanes, userId, refresh } = useBOPAData();
  const [open, setOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [gigOpen, setGigOpen] = useState(false);
  const [filters, setFilters] = useState<BOPAFilterState>(defaultFilters);
  const [params, setParams] = useSearchParams();

  useEffect(() => {
    if (params.get("find") === "1") setGigOpen(true);
  }, [params]);

  const closeGig = () => {
    setGigOpen(false);
    if (params.get("find")) {
      params.delete("find");
      setParams(params, { replace: true });
    }
  };

  const filtered = useMemo(() => applyFilters(opps, scores, filters), [opps, scores, filters]);

  if (checking || !isAdmin) return null;

  return (
    <>
      <Helmet><title>PASS Opportunities</title></Helmet>
      <div className="min-h-screen bg-dark-section text-foreground p-6 md:p-10">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-heading font-bold">PASS Audience Opportunities</h1>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setGigOpen(true)}><Search className="w-4 h-4 mr-1.5" /> Find Speaking Gigs</Button>
              <Button variant="outline" onClick={() => setImportOpen(true)}><Upload className="w-4 h-4 mr-1.5" /> Import</Button>
              <Button onClick={() => setOpen(true)}><Plus className="w-4 h-4 mr-1.5" /> Add</Button>
            </div>
          </div>
          <BOPAFilters value={filters} onChange={setFilters} lanes={lanes} />
          <BOPAOpportunityTable opps={filtered} scores={scores} lanes={lanes} />
        </div>
      </div>
      {userId && <BOPAOpportunityForm open={open} onClose={() => setOpen(false)} onSaved={refresh} userId={userId} lanes={lanes} />}
      {userId && <BOPAImportWizard open={importOpen} onClose={() => setImportOpen(false)} userId={userId} lanes={lanes} onImported={refresh} />}
      {userId && <BOPAGigFinder open={gigOpen} onClose={closeGig} userId={userId} onAdded={refresh} />}
      <BackToERPButton />
    </>
  );
};

export default BOPAOpportunities;
