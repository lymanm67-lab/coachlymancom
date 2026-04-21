import { useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { useBOPAData } from "@/components/bopa/useBOPA";
import { BackToERPButton } from "@/components/bopa/BackToERPButton";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { STAGES, STAGE_LABELS } from "@/components/bopa/types";

const BOPAReports = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const { opps } = useBOPAData();

  const funnel = useMemo(() => STAGES.map((s) => ({
    stage: STAGE_LABELS[s],
    count: opps.filter((o) => o.stage === s).length,
  })), [opps]);

  const totals = useMemo(() => {
    const total = opps.length;
    const pitched = opps.filter((o) => ["pitched","follow_up","booked","published","converted"].includes(o.stage)).length;
    const responded = opps.filter((o) => ["follow_up","booked","published","converted"].includes(o.stage)).length;
    const booked = opps.filter((o) => ["booked","published","converted"].includes(o.stage)).length;
    return {
      total, pitched, booked,
      responseRate: pitched ? Math.round((responded / pitched) * 100) : 0,
      bookingRate: pitched ? Math.round((booked / pitched) * 100) : 0,
    };
  }, [opps]);

  if (checking || !isAdmin) return null;

  return (
    <>
      <Helmet><title>PASS Reports</title></Helmet>
      <div className="min-h-screen bg-dark-section text-foreground p-6 md:p-10">
        <div className="max-w-6xl mx-auto space-y-6">
          <h1 className="text-2xl font-heading font-bold">PASS Reports & Insights</h1>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <Stat label="Total" value={totals.total} />
            <Stat label="Pitched" value={totals.pitched} />
            <Stat label="Booked" value={totals.booked} />
            <Stat label="Response rate" value={`${totals.responseRate}%`} />
            <Stat label="Booking rate" value={`${totals.bookingRate}%`} />
          </div>

          <section className="bg-card/30 border border-border/40 rounded-lg p-5">
            <h3 className="font-heading text-lg mb-3">Pipeline Funnel</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={funnel}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="stage" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </section>
        </div>
      </div>
      <BackToERPButton />
    </>
  );
};

const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="bg-card/30 border border-border/40 rounded-lg p-4">
    <div className="text-xs uppercase text-muted-foreground">{label}</div>
    <div className="text-2xl font-heading font-bold mt-1">{value}</div>
  </div>
);

export default BOPAReports;
