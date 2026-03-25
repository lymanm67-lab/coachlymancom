import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  DollarSign,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  Landmark,
} from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";

const PromissoryPortfolioDashboard = () => {
  const { data: notes } = useQuery({
    queryKey: ["promissory-notes-portfolio"],
    queryFn: async () => {
      const { data } = await supabase
        .from("promissory_notes")
        .select("*, clients(name, company)")
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const { data: allPayments } = useQuery({
    queryKey: ["promissory-payments-all"],
    queryFn: async () => {
      const { data } = await supabase
        .from("promissory_payments")
        .select("*")
        .order("due_date");
      return data || [];
    },
  });

  if (!notes || !allPayments) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // KPI Calculations
  const activeNotes = notes.filter((n: any) => ["signed", "active", "sent", "viewed"].includes(n.status));
  const totalPrincipal = activeNotes.reduce((s: number, n: any) => s + n.principal_cents, 0);
  const totalPaid = allPayments
    .filter((p: any) => p.status === "paid")
    .reduce((s: number, p: any) => s + (p.paid_amount_cents || p.total_cents), 0);
  const totalOutstanding = allPayments
    .filter((p: any) => p.status !== "paid")
    .reduce((s: number, p: any) => s + p.total_cents, 0);

  const overduePayments = allPayments.filter(
    (p: any) => p.status !== "paid" && isPast(new Date(p.due_date))
  );
  const overdueAmount = overduePayments.reduce((s: number, p: any) => s + p.total_cents, 0);

  const upcomingPayments = allPayments
    .filter((p: any) => {
      if (p.status === "paid") return false;
      const days = differenceInDays(new Date(p.due_date), new Date());
      return days >= 0 && days <= 30;
    })
    .sort((a: any, b: any) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());

  const collectionRate = totalPrincipal > 0 ? Math.round((totalPaid / (totalPaid + totalOutstanding)) * 100) : 0;

  // Aging buckets
  const aging = { current: 0, days30: 0, days60: 0, days90: 0, days90plus: 0 };
  overduePayments.forEach((p: any) => {
    const daysLate = differenceInDays(new Date(), new Date(p.due_date));
    if (daysLate <= 0) aging.current += p.total_cents;
    else if (daysLate <= 30) aging.days30 += p.total_cents;
    else if (daysLate <= 60) aging.days60 += p.total_cents;
    else if (daysLate <= 90) aging.days90 += p.total_cents;
    else aging.days90plus += p.total_cents;
  });

  const fmt = (cents: number) =>
    "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Landmark className="w-3.5 h-3.5" /> Active Notes
            </div>
            <p className="text-2xl font-bold">{activeNotes.length}</p>
            <p className="text-xs text-muted-foreground">{notes.length} total</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <DollarSign className="w-3.5 h-3.5" /> Total Principal
            </div>
            <p className="text-2xl font-bold">{fmt(totalPrincipal)}</p>
            <p className="text-xs text-muted-foreground">across active notes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <TrendingUp className="w-3.5 h-3.5" /> Collected
            </div>
            <p className="text-2xl font-bold text-emerald-400">{fmt(totalPaid)}</p>
            <p className="text-xs text-muted-foreground">{collectionRate}% collection rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Overdue
            </div>
            <p className="text-2xl font-bold text-destructive">{fmt(overdueAmount)}</p>
            <p className="text-xs text-muted-foreground">{overduePayments.length} payments</p>
          </CardContent>
        </Card>
      </div>

      {/* Collection Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-accent" /> Collection Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={collectionRate} className="h-3 mb-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Collected: {fmt(totalPaid)}</span>
            <span>Outstanding: {fmt(totalOutstanding)}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Delinquency Aging */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Delinquency Aging
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Current", value: aging.current, color: "bg-emerald-500" },
              { label: "1–30 Days", value: aging.days30, color: "bg-amber-400" },
              { label: "31–60 Days", value: aging.days60, color: "bg-orange-500" },
              { label: "61–90 Days", value: aging.days90, color: "bg-red-500" },
              { label: "90+ Days", value: aging.days90plus, color: "bg-destructive" },
            ].map((bucket) => (
              <div key={bucket.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${bucket.color}`} />
                  <span className="text-sm">{bucket.label}</span>
                </div>
                <span className="text-sm font-medium">{fmt(bucket.value)}</span>
              </div>
            ))}
            {overdueAmount === 0 && (
              <p className="text-sm text-muted-foreground text-center py-2">No delinquent payments 🎉</p>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Payments */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" /> Upcoming (30 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingPayments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No payments due in the next 30 days</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {upcomingPayments.slice(0, 10).map((p: any) => {
                  const noteData = notes.find((n: any) => n.id === p.note_id);
                  const daysUntil = differenceInDays(new Date(p.due_date), new Date());
                  return (
                    <div key={p.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/30 text-sm">
                      <div>
                        <p className="font-medium truncate max-w-[180px]">{noteData?.title || "Note"}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(p.due_date), "MMM d, yyyy")}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{fmt(p.total_cents)}</p>
                        <Badge variant="secondary" className={daysUntil <= 7 ? "bg-amber-500/20 text-amber-400" : "bg-blue-500/20 text-blue-400"}>
                          {daysUntil === 0 ? "Today" : `${daysUntil}d`}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Note-level Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" /> Note Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="pb-2 text-left font-medium">Note</th>
                  <th className="pb-2 text-left font-medium">Borrower</th>
                  <th className="pb-2 text-right font-medium">Principal</th>
                  <th className="pb-2 text-right font-medium">Paid</th>
                  <th className="pb-2 text-right font-medium">Overdue</th>
                  <th className="pb-2 text-center font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {notes.map((n: any) => {
                  const notePayments = allPayments.filter((p: any) => p.note_id === n.id);
                  const notePaid = notePayments.filter((p: any) => p.status === "paid").reduce((s: number, p: any) => s + (p.paid_amount_cents || p.total_cents), 0);
                  const noteOverdue = notePayments.filter((p: any) => p.status !== "paid" && isPast(new Date(p.due_date))).reduce((s: number, p: any) => s + p.total_cents, 0);
                  const statusColors: Record<string, string> = {
                    draft: "bg-muted text-muted-foreground",
                    sent: "bg-blue-500/20 text-blue-400",
                    viewed: "bg-amber-500/20 text-amber-400",
                    signed: "bg-emerald-500/20 text-emerald-400",
                    active: "bg-emerald-500/20 text-emerald-400",
                    paid_off: "bg-accent/20 text-accent",
                    defaulted: "bg-destructive/20 text-destructive",
                  };
                  return (
                    <tr key={n.id} className="border-b border-border/50">
                      <td className="py-2 font-medium truncate max-w-[150px]">{n.title}</td>
                      <td className="py-2 text-muted-foreground">{(n.clients as any)?.company || (n.clients as any)?.name || "—"}</td>
                      <td className="py-2 text-right">{fmt(n.principal_cents)}</td>
                      <td className="py-2 text-right text-emerald-400">{fmt(notePaid)}</td>
                      <td className="py-2 text-right text-destructive">{noteOverdue > 0 ? fmt(noteOverdue) : "—"}</td>
                      <td className="py-2 text-center">
                        <Badge variant="secondary" className={statusColors[n.status] || ""}>{n.status}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PromissoryPortfolioDashboard;
