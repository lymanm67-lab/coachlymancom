import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Plus, Radar, Target, Send, TrendingUp, BarChart3, KanbanSquare, Table2 } from "lucide-react";
import { useBOPAData } from "@/components/bopa/useBOPA";
import { BOPAOpportunityForm } from "@/components/bopa/BOPAOpportunityForm";
import { BOPAScoreBadge } from "@/components/bopa/BOPAScoreBadge";
import { BackToERPButton } from "@/components/bopa/BackToERPButton";

const BOPAHub = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const { loading, opps, scores, lanes, userId, refresh } = useBOPAData();
  const [formOpen, setFormOpen] = useState(false);

  const stats = useMemo(() => {
    const pitched = opps.filter((o) => ["pitched","follow_up","booked","published","converted"].includes(o.stage)).length;
    const booked = opps.filter((o) => ["booked","published","converted"].includes(o.stage)).length;
    const converted = opps.filter((o) => o.stage === "converted").length;
    return { total: opps.length, pitched, booked, converted };
  }, [opps]);

  const top = useMemo(() => [...opps].sort((a,b) => (scores[b.id]?.total ?? 0) - (scores[a.id]?.total ?? 0)).slice(0,5), [opps, scores]);

  if (checking || !isAdmin) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <>
      <Helmet><title>BOPA Finder | Business OS</title></Helmet>
      <div className="min-h-screen bg-dark-section text-foreground p-6 md:p-10">
        <div className="max-w-7xl mx-auto space-y-6">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-primary text-sm font-semibold mb-1"><Radar className="w-4 h-4" /> BOPA FINDER</div>
              <h1 className="text-3xl md:text-4xl font-heading font-bold">Borrow Other People's Audience</h1>
              <p className="text-muted-foreground text-sm mt-1">Discover, score, and convert audience-borrowing opportunities into booked appearances and clients.</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild><Link to="/admin/bopa/opportunities"><Table2 className="w-4 h-4 mr-1.5" /> Opportunities</Link></Button>
              <Button variant="outline" asChild><Link to="/admin/bopa/pipeline"><KanbanSquare className="w-4 h-4 mr-1.5" /> Pipeline</Link></Button>
              <Button variant="outline" asChild><Link to="/admin/bopa/reports"><BarChart3 className="w-4 h-4 mr-1.5" /> Reports</Link></Button>
              <Button onClick={() => setFormOpen(true)}><Plus className="w-4 h-4 mr-1.5" /> Add</Button>
            </div>
          </header>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Stat label="Opportunities" value={stats.total} icon={Target} />
            <Stat label="Pitched" value={stats.pitched} icon={Send} />
            <Stat label="Booked" value={stats.booked} icon={TrendingUp} />
            <Stat label="Converted" value={stats.converted} icon={Radar} />
          </div>

          <section className="bg-card/30 border border-border/40 rounded-lg p-5">
            <h2 className="font-heading text-lg mb-3">Top Opportunities by Score</h2>
            {loading ? <p className="text-muted-foreground text-sm">Loading...</p> : top.length === 0 ? (
              <p className="text-muted-foreground text-sm">No opportunities yet. Click <strong>Add</strong> to create your first one.</p>
            ) : (
              <ul className="divide-y divide-border/30">
                {top.map((o) => (
                  <li key={o.id} className="py-2 flex items-center justify-between">
                    <Link to={`/admin/bopa/opportunity/${o.id}`} className="text-sm hover:text-primary font-medium">{o.name}</Link>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground capitalize">{o.platform_type.replace(/_/g," ")}</span>
                      <BOPAScoreBadge total={scores[o.id]?.total ?? 0} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {userId && <BOPAOpportunityForm open={formOpen} onClose={() => setFormOpen(false)} onSaved={refresh} userId={userId} lanes={lanes} />}
      <BackToERPButton />
    </>
  );
};

const Stat = ({ label, value, icon: Icon }: { label: string; value: number; icon: any }) => (
  <div className="bg-card/30 border border-border/40 rounded-lg p-4">
    <div className="flex items-center justify-between">
      <span className="text-xs uppercase text-muted-foreground tracking-wide">{label}</span>
      <Icon className="w-4 h-4 text-primary" />
    </div>
    <div className="text-3xl font-heading font-bold mt-1">{value}</div>
  </div>
);

export default BOPAHub;
