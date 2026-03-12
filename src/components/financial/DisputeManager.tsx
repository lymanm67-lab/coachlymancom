import { useState } from "react";
import { FileText, Clock, CheckCircle, XCircle, Send, Download, Plus, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";

interface Dispute {
  id: string;
  accountName: string;
  bureau: string;
  reason: string;
  status: "draft" | "submitted" | "investigating" | "resolved" | "denied";
  submittedDate: string | null;
  daysRemaining: number | null;
  outcome: string | null;
}

const sampleDisputes: Dispute[] = [
  {
    id: "1",
    accountName: "Capital One Auto Finance ****4821",
    bureau: "Equifax",
    reason: "Incorrect Date of First Delinquency",
    status: "investigating",
    submittedDate: "2026-02-15",
    daysRemaining: 14,
    outcome: null,
  },
  {
    id: "2",
    accountName: "Midland Credit Management ****9103",
    bureau: "TransUnion",
    reason: "Duplicate Reporting — Original Creditor & Collection Agency",
    status: "submitted",
    submittedDate: "2026-03-01",
    daysRemaining: 27,
    outcome: null,
  },
  {
    id: "3",
    accountName: "Synchrony Bank ****6755",
    bureau: "Experian",
    reason: "Charge-Off Reported as Open Account",
    status: "resolved",
    submittedDate: "2026-01-05",
    daysRemaining: null,
    outcome: "Account status corrected to Closed/Charged-Off",
  },
  {
    id: "4",
    accountName: "American Express ****2390",
    bureau: "Equifax",
    reason: "Late Payments Reported After Account Closure",
    status: "denied",
    submittedDate: "2025-12-10",
    daysRemaining: null,
    outcome: "Bureau verified information as accurate. Consider escalating with supporting documents.",
  },
];

const statusConfig = {
  draft: { label: "Draft", color: "text-slate-500", bg: "bg-slate-100" },
  submitted: { label: "Submitted", color: "text-blue-600", bg: "bg-blue-100" },
  investigating: { label: "Under Investigation", color: "text-amber-600", bg: "bg-amber-100" },
  resolved: { label: "Resolved", color: "text-emerald-600", bg: "bg-emerald-100" },
  denied: { label: "Denied", color: "text-red-600", bg: "bg-red-100" },
};

const DisputeManager = () => {
  const [showNewDispute, setShowNewDispute] = useState(false);
  const [disputes] = useState(sampleDisputes);

  const stats = {
    total: disputes.length,
    active: disputes.filter(d => ["submitted", "investigating"].includes(d.status)).length,
    resolved: disputes.filter(d => d.status === "resolved").length,
    denied: disputes.filter(d => d.status === "denied").length,
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        <div className="rounded-lg border bg-card p-3 text-center">
          <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          <p className="text-xs text-muted-foreground">Total Disputes</p>
        </div>
        <div className="rounded-lg border bg-blue-50 p-3 text-center">
          <p className="text-2xl font-bold text-blue-600">{stats.active}</p>
          <p className="text-xs text-muted-foreground">Active</p>
        </div>
        <div className="rounded-lg border bg-emerald-50 p-3 text-center">
          <p className="text-2xl font-bold text-emerald-600">{stats.resolved}</p>
          <p className="text-xs text-muted-foreground">Resolved</p>
        </div>
        <div className="rounded-lg border bg-red-50 p-3 text-center">
          <p className="text-2xl font-bold text-red-600">{stats.denied}</p>
          <p className="text-xs text-muted-foreground">Denied</p>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          Disputes prepared for eOSCAR-compatible investigation process
        </p>
        <Button size="sm" onClick={() => setShowNewDispute(!showNewDispute)}>
          <Plus className="h-4 w-4 mr-1" /> New Dispute
        </Button>
      </div>

      {/* New Dispute Form */}
      {showNewDispute && (
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle className="text-sm">Create New Dispute</CardTitle>
            <CardDescription className="text-xs">Prepare a structured dispute compatible with the credit bureau investigation process</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="text-xs">Account Name</Label>
                <Input placeholder="e.g., Capital One Auto Finance" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Account Number (last 4)</Label>
                <Input placeholder="e.g., 4821" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">Credit Bureau</Label>
                <Select>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select bureau" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equifax">Equifax</SelectItem>
                    <SelectItem value="experian">Experian</SelectItem>
                    <SelectItem value="transunion">TransUnion</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Dispute Reason</Label>
                <Select>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select reason" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dofd">Incorrect Date of First Delinquency</SelectItem>
                    <SelectItem value="duplicate">Duplicate Reporting</SelectItem>
                    <SelectItem value="status">Conflicting Account Status</SelectItem>
                    <SelectItem value="balance">Balance Inconsistency</SelectItem>
                    <SelectItem value="late-closed">Late Payments After Closure</SelectItem>
                    <SelectItem value="reaged">Re-Aged Account</SelectItem>
                    <SelectItem value="other">Other Metro2 Inconsistency</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="text-xs">Detailed Explanation</Label>
              <Textarea placeholder="Describe the Metro2 inconsistency and why it should be corrected..." className="mt-1" rows={3} />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button size="sm"><Send className="h-3 w-3 mr-1" /> Save as Draft</Button>
              <Button size="sm" variant="outline"><Download className="h-3 w-3 mr-1" /> Export as PDF</Button>
              <Button size="sm" variant="ghost" onClick={() => setShowNewDispute(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Disputes List */}
      <div className="space-y-3">
        {disputes.map(dispute => {
          const cfg = statusConfig[dispute.status];
          return (
            <Card key={dispute.id}>
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                      <p className="font-medium text-sm">{dispute.accountName}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">{dispute.reason}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="text-xs">{dispute.bureau}</Badge>
                      <Badge className={`text-xs ${cfg.bg} ${cfg.color} border-0`}>{cfg.label}</Badge>
                    </div>
                  </div>

                  <div className="text-right space-y-1 shrink-0">
                    {dispute.submittedDate && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                        <Calendar className="h-3 w-3" />
                        Filed {dispute.submittedDate}
                      </p>
                    )}
                    {dispute.daysRemaining !== null && (
                      <div className="space-y-1">
                        <p className="text-xs font-medium flex items-center gap-1 justify-end">
                          <Clock className="h-3 w-3" />
                          {dispute.daysRemaining} days remaining
                        </p>
                        <Progress value={((30 - dispute.daysRemaining) / 30) * 100} className="h-1.5 w-24 ml-auto" />
                      </div>
                    )}
                    {dispute.outcome && (
                      <p className="text-xs text-muted-foreground max-w-[220px]">
                        {dispute.status === "resolved" ? (
                          <span className="flex items-start gap-1"><CheckCircle className="h-3 w-3 mt-0.5 text-emerald-500 shrink-0" />{dispute.outcome}</span>
                        ) : (
                          <span className="flex items-start gap-1"><XCircle className="h-3 w-3 mt-0.5 text-red-500 shrink-0" />{dispute.outcome}</span>
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default DisputeManager;
