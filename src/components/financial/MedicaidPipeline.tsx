import { useState } from "react";
import { DollarSign, Clock, CheckCircle, XCircle, AlertTriangle, TrendingUp, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Claim {
  id: string;
  clientName: string;
  serviceDate: string;
  amount: number;
  status: "submitted" | "pending" | "approved" | "denied";
  expectedPayDate: string | null;
  delayRisk: "low" | "medium" | "high";
}

const sampleClaims: Claim[] = [
  { id: "1", clientName: "Client A — Residential Hab", serviceDate: "2026-02-01", amount: 4850, status: "approved", expectedPayDate: "2026-03-15", delayRisk: "low" },
  { id: "2", clientName: "Client B — Day Program", serviceDate: "2026-02-01", amount: 3200, status: "approved", expectedPayDate: "2026-03-18", delayRisk: "low" },
  { id: "3", clientName: "Client C — Residential Hab", serviceDate: "2026-02-15", amount: 5100, status: "pending", expectedPayDate: "2026-03-28", delayRisk: "medium" },
  { id: "4", clientName: "Client D — Vocational Hab", serviceDate: "2026-02-15", amount: 2400, status: "pending", expectedPayDate: "2026-04-02", delayRisk: "medium" },
  { id: "5", clientName: "Client E — Residential Hab", serviceDate: "2026-03-01", amount: 4600, status: "submitted", expectedPayDate: null, delayRisk: "high" },
  { id: "6", clientName: "Client F — Day Program", serviceDate: "2026-03-01", amount: 2900, status: "submitted", expectedPayDate: null, delayRisk: "high" },
  { id: "7", clientName: "Client G — Residential Hab", serviceDate: "2026-01-15", amount: 4200, status: "denied", expectedPayDate: null, delayRisk: "high" },
];

const statusIcon = {
  submitted: <Clock className="h-4 w-4 text-blue-500" />,
  pending: <AlertTriangle className="h-4 w-4 text-amber-500" />,
  approved: <CheckCircle className="h-4 w-4 text-emerald-500" />,
  denied: <XCircle className="h-4 w-4 text-red-500" />,
};

const statusColor = {
  submitted: "bg-blue-100 text-blue-700",
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  denied: "bg-red-100 text-red-700",
};

const riskColor = {
  low: "text-emerald-600",
  medium: "text-amber-600",
  high: "text-red-600",
};

const MedicaidPipeline = () => {
  const [claims] = useState(sampleClaims);

  const submitted = claims.filter(c => c.status === "submitted");
  const pending = claims.filter(c => c.status === "pending");
  const approved = claims.filter(c => c.status === "approved");
  const denied = claims.filter(c => c.status === "denied");

  const totalReceivable = claims.filter(c => c.status !== "denied").reduce((sum, c) => sum + c.amount, 0);
  const approvedTotal = approved.reduce((sum, c) => sum + c.amount, 0);
  const pendingTotal = [...submitted, ...pending].reduce((sum, c) => sum + c.amount, 0);
  const denialRate = claims.length > 0 ? ((denied.length / claims.length) * 100).toFixed(0) : "0";

  // Simulated average cycle
  const avgCycleDays = 38;

  return (
    <div className="space-y-6">
      {/* Pipeline Summary */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-5">
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-xs text-muted-foreground">Total Pipeline</p>
          <p className="text-2xl font-bold text-foreground">${totalReceivable.toLocaleString()}</p>
        </div>
        <div className="rounded-lg border bg-emerald-50 p-4 text-center">
          <p className="text-xs text-muted-foreground">Approved</p>
          <p className="text-2xl font-bold text-emerald-600">${approvedTotal.toLocaleString()}</p>
        </div>
        <div className="rounded-lg border bg-amber-50 p-4 text-center">
          <p className="text-xs text-muted-foreground">Pending/Submitted</p>
          <p className="text-2xl font-bold text-amber-600">${pendingTotal.toLocaleString()}</p>
        </div>
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-xs text-muted-foreground">Avg Cycle</p>
          <p className="text-2xl font-bold text-foreground">{avgCycleDays} days</p>
        </div>
        <div className="rounded-lg border bg-red-50 p-4 text-center">
          <p className="text-xs text-muted-foreground">Denial Rate</p>
          <p className="text-2xl font-bold text-red-600">{denialRate}%</p>
        </div>
      </div>

      {/* Pipeline Visual */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Receivable Pipeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-1 h-6 rounded-full overflow-hidden">
            {approvedTotal > 0 && (
              <div className="bg-emerald-500 transition-all" style={{ width: `${(approvedTotal / totalReceivable) * 100}%` }} />
            )}
            {pendingTotal > 0 && (
              <div className="bg-amber-400 transition-all" style={{ width: `${(pendingTotal / totalReceivable) * 100}%` }} />
            )}
          </div>
          <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Approved</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> Pending</span>
          </div>
        </CardContent>
      </Card>

      {/* Payment Predictor */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Medicaid Payment Predictor
          </CardTitle>
          <CardDescription className="text-xs">Estimated payment timing based on historical Medicaid cycles</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {claims.filter(c => c.status !== "denied").map(claim => (
              <div key={claim.id} className="flex items-center justify-between py-2 border-b last:border-0 text-sm">
                <div className="flex items-center gap-2">
                  {statusIcon[claim.status]}
                  <span className="font-medium">{claim.clientName}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono">${claim.amount.toLocaleString()}</span>
                  {claim.expectedPayDate ? (
                    <span className="text-xs text-muted-foreground">Est. {claim.expectedPayDate}</span>
                  ) : (
                    <span className="text-xs text-muted-foreground">Awaiting processing</span>
                  )}
                  <span className={`text-xs font-medium ${riskColor[claim.delayRisk]}`}>
                    {claim.delayRisk === "low" ? "On Track" : claim.delayRisk === "medium" ? "May Delay" : "At Risk"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Claims Table */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">All Claims</CardTitle>
            <Button size="sm" variant="outline"><Plus className="h-3 w-3 mr-1" /> Add Claim</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="pb-2 pr-4">Client / Service</th>
                  <th className="pb-2 pr-4">Date</th>
                  <th className="pb-2 pr-4">Amount</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2">Risk</th>
                </tr>
              </thead>
              <tbody>
                {claims.map(claim => (
                  <tr key={claim.id} className="border-b last:border-0">
                    <td className="py-2 pr-4 font-medium">{claim.clientName}</td>
                    <td className="py-2 pr-4 text-muted-foreground">{claim.serviceDate}</td>
                    <td className="py-2 pr-4 font-mono">${claim.amount.toLocaleString()}</td>
                    <td className="py-2 pr-4">
                      <Badge className={`text-xs border-0 ${statusColor[claim.status]}`}>{claim.status}</Badge>
                    </td>
                    <td className={`py-2 font-medium capitalize ${riskColor[claim.delayRisk]}`}>{claim.delayRisk}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MedicaidPipeline;
