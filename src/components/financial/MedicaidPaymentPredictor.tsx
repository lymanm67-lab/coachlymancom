import { useState } from "react";
import { Calendar, AlertTriangle, TrendingUp, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const MedicaidPaymentPredictor = () => {
  const [submissionDate, setSubmissionDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 14);
    return d.toISOString().split("T")[0];
  });
  const [avgCycleDays, setAvgCycleDays] = useState(30);
  const [claimAmount, setClaimAmount] = useState(15000);

  const submitted = new Date(submissionDate);
  const estimatedPayDate = new Date(submitted);
  estimatedPayDate.setDate(estimatedPayDate.getDate() + avgCycleDays);

  const today = new Date();
  const daysUntilPayment = Math.ceil((estimatedPayDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const daysSinceSubmission = Math.ceil((today.getTime() - submitted.getTime()) / (1000 * 60 * 60 * 24));

  // Delay probability based on cycle position
  const cycleProgress = daysSinceSubmission / avgCycleDays;
  const delayProbability = cycleProgress > 1.2 ? "High" : cycleProgress > 0.9 ? "Moderate" : "Low";
  const delayColor = delayProbability === "High" ? "text-destructive" : delayProbability === "Moderate" ? "text-amber-500" : "text-emerald-500";

  const riskLevel = daysUntilPayment < 0 ? "Overdue" : daysUntilPayment <= 7 ? "Imminent" : daysUntilPayment <= 14 ? "Upcoming" : "On Track";
  const riskColor = riskLevel === "Overdue" ? "text-destructive" : riskLevel === "Imminent" ? "text-amber-500" : "text-emerald-500";

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Estimate Medicaid payment timing based on your historical reimbursement patterns. Adjust inputs to model different scenarios.
      </p>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label className="text-xs">Claim Submission Date</Label>
          <Input type="date" value={submissionDate} onChange={e => setSubmissionDate(e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">Avg Reimbursement Cycle (days)</Label>
          <Input type="number" min={14} max={120} value={avgCycleDays} onChange={e => setAvgCycleDays(+e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">Claim Amount ($)</Label>
          <Input type="number" value={claimAmount} onChange={e => setClaimAmount(+e.target.value)} className="mt-1" />
        </div>
      </div>

      {/* Prediction Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4 text-center space-y-1">
            <Calendar className="h-5 w-5 mx-auto text-primary" />
            <p className="text-xs text-muted-foreground">Estimated Payment</p>
            <p className="text-lg font-bold font-display">
              {estimatedPayDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </p>
            <Badge variant="outline" className={riskColor}>{riskLevel}</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center space-y-1">
            <AlertTriangle className={`h-5 w-5 mx-auto ${delayColor}`} />
            <p className="text-xs text-muted-foreground">Delay Probability</p>
            <p className={`text-lg font-bold font-display ${delayColor}`}>{delayProbability}</p>
            <p className="text-xs text-muted-foreground">{daysSinceSubmission} days since submission</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center space-y-1">
            <Clock className={`h-5 w-5 mx-auto ${riskColor}`} />
            <p className="text-xs text-muted-foreground">Days Until Payment</p>
            <p className={`text-lg font-bold font-display ${riskColor}`}>
              {daysUntilPayment > 0 ? daysUntilPayment : `${Math.abs(daysUntilPayment)} overdue`}
            </p>
            <p className="text-xs text-muted-foreground">${claimAmount.toLocaleString()} expected</p>
          </CardContent>
        </Card>
      </div>

      {/* Cycle Visualization */}
      <div className="rounded-xl border bg-muted/30 p-4 space-y-3">
        <p className="text-sm font-medium">Reimbursement Cycle Progress</p>
        <div className="relative h-4 rounded-full bg-muted overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${cycleProgress > 1 ? "bg-destructive" : cycleProgress > 0.8 ? "bg-amber-500" : "bg-emerald-500"}`}
            style={{ width: `${Math.min(cycleProgress * 100, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Submitted</span>
          <span>{Math.round(cycleProgress * 100)}% of typical cycle</span>
          <span>Expected Payment</span>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Predictions are based on your entered historical averages. Actual payment timing may vary based on claim complexity, documentation completeness, and state processing schedules.
      </p>
    </div>
  );
};

export default MedicaidPaymentPredictor;
