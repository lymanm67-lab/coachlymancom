import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Plus, Radar, Target, Send, TrendingUp, BarChart3, KanbanSquare, Table2, Compass, Sparkles, ShieldCheck } from "lucide-react";
import { useBOPAData } from "@/components/bopa/useBOPA";
import { BOPAOpportunityForm } from "@/components/bopa/BOPAOpportunityForm";
import { BOPAScoreBadge } from "@/components/bopa/BOPAScoreBadge";
import { BackToERPButton } from "@/components/bopa/BackToERPButton";

const BOPAHub = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const { loading, opps, scores, lanes, userId, refresh } = useBOPAData();
  const [formOpen, setFormOpen] = useState(false);

  const stats = useMemo(() => {
    const selected = opps.filter((o) => ["selected","ready_to_pitch","pitched","follow_up","booked","published","converted"].includes(o.stage)).length;
    const pitched = opps.filter((o) => ["pitched","follow_up","booked","published","converted"].includes(o.stage)).length;
    const booked = opps.filter((o) => ["booked","published","converted"].includes(o.stage)).length;
    const converted = opps.filter((o) => o.stage === "converted").length;
    return { total: opps.length, selected, pitched, booked, converted };
  }, [opps]);

  const top = useMemo(() => [...opps].sort((a,b) => (scores[b.id]?.total ?? 0) - (scores[a.id]?.total ?? 0)).slice(0,5), [opps, scores]);

  if (checking || !isAdmin) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <>
      <Helmet><title>PASS | Preferred Audience Selection System</title></Helmet>
      <div className="min-h-screen bg-dark-section text-foreground p-6 md:p-10">
        <div className="max-w-7xl mx-auto space-y-6">
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-primary text-sm font-semibold mb-1"><Compass className="w-4 h-4" /> PASS</div>
              <h1 className="text-3xl md:text-4xl font-heading font-bold">PASS — Preferred Audience Selection System</h1>
              <p className="text-muted-foreground text-sm mt-1">Stop chasing visibility everywhere. Choose the rooms, hosts, and partnerships most likely to move the needle.</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button asChild><Link to="/admin/pass/opportunities?find=1"><Radar className="w-4 h-4 mr-1.5" /> Find Speaking Gigs</Link></Button>
              <Button variant="outline" asChild><Link to="/admin/pass/opportunities"><Table2 className="w-4 h-4 mr-1.5" /> Opportunities</Link></Button>
              <Button variant="outline" asChild><Link to="/admin/pass/pipeline"><KanbanSquare className="w-4 h-4 mr-1.5" /> Pipeline</Link></Button>
              <Button variant="outline" asChild><Link to="/admin/pass/reports"><BarChart3 className="w-4 h-4 mr-1.5" /> Reports</Link></Button>
              <Button variant="outline" asChild><Link to="/admin/pass/branding-audit"><ShieldCheck className="w-4 h-4 mr-1.5" /> Brand Audit</Link></Button>
              <Button onClick={() => setFormOpen(true)}><Plus className="w-4 h-4 mr-1.5" /> Add</Button>
            </div>
          </header>

          <section className="bg-gradient-to-br from-primary/10 via-card/40 to-card/20 border border-primary/20 rounded-xl p-5 md:p-6">
            <div className="flex items-start gap-3">
              <div className="hidden md:flex w-10 h-10 rounded-lg bg-primary/15 items-center justify-center shrink-0"><Sparkles className="w-5 h-5 text-primary" /></div>
              <div className="space-y-3">
                <div>
                  <h2 className="font-heading text-lg md:text-xl font-bold">What is PASS?</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    PASS, Preferred Audience Selection System, is a strategic growth framework for choosing the right audiences to pursue instead of chasing visibility everywhere. It helps you find where your ideal clients already gather, evaluate which audiences are most valuable, and create a repeatable system for turning borrowed visibility into leads, trust, and revenue.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Why PASS matters</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    The wrong audience wastes time. The right audience creates momentum. PASS helps you focus on the rooms, platforms, hosts, and partnerships most likely to move the needle.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <Stat label="Opportunities" value={stats.total} icon={Target} />
            <Stat label="Selected" value={stats.selected} icon={Compass} />
            <Stat label="Pitched" value={stats.pitched} icon={Send} />
            <Stat label="Booked" value={stats.booked} icon={TrendingUp} />
            <Stat label="Converted" value={stats.converted} icon={Radar} />
          </div>

          <section className="bg-card/30 border border-border/40 rounded-lg p-5">
            <h2 className="font-heading text-lg mb-3">Top Opportunities by PASS Score</h2>
            {loading ? <p className="text-muted-foreground text-sm">Loading...</p> : top.length === 0 ? (
              <p className="text-muted-foreground text-sm">No opportunities yet. Click <strong>Add</strong> to create your first one.</p>
            ) : (
              <ul className="divide-y divide-border/30">
                {top.map((o) => (
                  <li key={o.id} className="py-2 flex items-center justify-between">
                    <Link to={`/admin/pass/opportunity/${o.id}`} className="text-sm hover:text-primary font-medium">{o.name}</Link>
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
