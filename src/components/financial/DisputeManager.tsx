import { useState, useEffect, useCallback } from "react";
import { FileText, Clock, CheckCircle, XCircle, Send, Plus, Calendar, Loader2, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface DisputeRow {
  id: string;
  account_name: string;
  bureau: string;
  dispute_reason: string;
  dispute_type: string;
  status: string;
  submitted_at: string | null;
  resolved_at: string | null;
  outcome: string | null;
  notes: string | null;
  letter_content: string | null;
  created_at: string;
}

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  draft: { label: "Draft", color: "text-slate-500", bg: "bg-slate-100" },
  submitted: { label: "Submitted", color: "text-blue-600", bg: "bg-blue-100" },
  investigating: { label: "Under Investigation", color: "text-amber-600", bg: "bg-amber-100" },
  resolved: { label: "Resolved", color: "text-emerald-600", bg: "bg-emerald-100" },
  denied: { label: "Denied", color: "text-red-600", bg: "bg-red-100" },
};

const disputeReasons: Record<string, string> = {
  dofd: "Incorrect Date of First Delinquency",
  duplicate: "Duplicate Reporting",
  status: "Conflicting Account Status",
  balance: "Balance Inconsistency",
  "late-closed": "Late Payments After Closure",
  reaged: "Re-Aged Account",
  other: "Other Metro2 Inconsistency",
};

const DisputeManager = () => {
  const [showNewDispute, setShowNewDispute] = useState(false);
  const [disputes, setDisputes] = useState<DisputeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [accountName, setAccountName] = useState("");
  const [accountLast4, setAccountLast4] = useState("");
  const [bureau, setBureau] = useState("");
  const [reasonKey, setReasonKey] = useState("");
  const [explanation, setExplanation] = useState("");

  const fetchDisputes = useCallback(async () => {
    const { data, error } = await supabase
      .from("credit_disputes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching disputes:", error);
    } else {
      setDisputes(data ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchDisputes(); }, [fetchDisputes]);

  const resetForm = () => {
    setAccountName("");
    setAccountLast4("");
    setBureau("");
    setReasonKey("");
    setExplanation("");
    setShowNewDispute(false);
  };

  const handleSave = async () => {
    if (!accountName || !bureau || !reasonKey) {
      toast({ title: "Missing fields", description: "Account name, bureau, and reason are required.", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const fullAccountName = accountLast4 ? `${accountName} ****${accountLast4}` : accountName;

      const { error } = await supabase.from("credit_disputes").insert({
        user_id: user.id,
        account_name: fullAccountName,
        bureau: bureau.charAt(0).toUpperCase() + bureau.slice(1),
        dispute_reason: disputeReasons[reasonKey] || reasonKey,
        dispute_type: reasonKey,
        notes: explanation || null,
        status: "draft",
      });

      if (error) throw error;

      toast({ title: "Dispute saved", description: "Draft dispute created successfully." });
      resetForm();
      fetchDisputes();
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (id: string) => {
    const { error } = await supabase
      .from("credit_disputes")
      .update({ status: "submitted", submitted_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      toast({ title: "Submit failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Dispute submitted" });
      fetchDisputes();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this dispute? This cannot be undone.")) return;

    const { error } = await supabase.from("credit_disputes").delete().eq("id", id);
    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    } else {
      setDisputes(prev => prev.filter(d => d.id !== id));
      toast({ title: "Dispute deleted" });
    }
  };

  const getDaysRemaining = (submittedAt: string | null, status: string) => {
    if (!submittedAt || !["submitted", "investigating"].includes(status)) return null;
    const submitted = new Date(submittedAt);
    const deadline = new Date(submitted.getTime() + 30 * 24 * 60 * 60 * 1000);
    const remaining = Math.max(0, Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
    return remaining;
  };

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
                <Input placeholder="e.g., Capital One Auto Finance" className="mt-1" value={accountName} onChange={e => setAccountName(e.target.value)} />
              </div>
              <div>
                <Label className="text-xs">Account Number (last 4)</Label>
                <Input placeholder="e.g., 4821" className="mt-1" maxLength={4} value={accountLast4} onChange={e => setAccountLast4(e.target.value.replace(/\D/g, ""))} />
              </div>
              <div>
                <Label className="text-xs">Credit Bureau</Label>
                <Select value={bureau} onValueChange={setBureau}>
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
                <Select value={reasonKey} onValueChange={setReasonKey}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select reason" /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(disputeReasons).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="text-xs">Detailed Explanation</Label>
              <Textarea placeholder="Describe the Metro2 inconsistency and why it should be corrected..." className="mt-1" rows={3} value={explanation} onChange={e => setExplanation(e.target.value)} />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button size="sm" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Send className="h-3 w-3 mr-1" />}
                Save as Draft
              </Button>
              <Button size="sm" variant="ghost" onClick={resetForm}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Disputes List */}
      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : disputes.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-10">No disputes yet — create your first one above</p>
      ) : (
        <div className="space-y-3">
          {disputes.map(dispute => {
            const cfg = statusConfig[dispute.status] || statusConfig.draft;
            const daysRemaining = getDaysRemaining(dispute.submitted_at, dispute.status);
            return (
              <Card key={dispute.id}>
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                        <p className="font-medium text-sm">{dispute.account_name}</p>
                      </div>
                      <p className="text-xs text-muted-foreground">{dispute.dispute_reason}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className="text-xs">{dispute.bureau}</Badge>
                        <Badge className={`text-xs ${cfg.bg} ${cfg.color} border-0`}>{cfg.label}</Badge>
                      </div>
                    </div>

                    <div className="text-right space-y-1 shrink-0">
                      {dispute.submitted_at && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                          <Calendar className="h-3 w-3" />
                          Filed {new Date(dispute.submitted_at).toLocaleDateString()}
                        </p>
                      )}
                      {daysRemaining !== null && (
                        <div className="space-y-1">
                          <p className="text-xs font-medium flex items-center gap-1 justify-end">
                            <Clock className="h-3 w-3" />
                            {daysRemaining} days remaining
                          </p>
                          <Progress value={((30 - daysRemaining) / 30) * 100} className="h-1.5 w-24 ml-auto" />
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
                      <div className="flex items-center gap-1 justify-end mt-1">
                        {dispute.status === "draft" && (
                          <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => handleSubmit(dispute.id)}>
                            <Send className="h-3 w-3 mr-1" /> Submit
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(dispute.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DisputeManager;
