import { useState, useEffect, useCallback } from "react";
import { FileText, Clock, CheckCircle, XCircle, Send, Plus, Calendar, Loader2, Trash2, Download, ExternalLink, Sparkles, Copy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  letter_ready: { label: "Letter Ready", color: "text-indigo-600", bg: "bg-indigo-100" },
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

const bureauAddresses: Record<string, string> = {
  Equifax: "Equifax Information Services LLC\nP.O. Box 740256\nAtlanta, GA 30374-0256",
  Experian: "Experian\nP.O. Box 4500\nAllen, TX 75013",
  TransUnion: "TransUnion LLC\nConsumer Dispute Center\nP.O. Box 2000\nChester, PA 19016",
};

const bureauPortals: Record<string, { url: string; label: string }> = {
  Equifax: { url: "https://www.equifax.com/personal/disputes/", label: "Equifax Online Dispute Portal" },
  Experian: { url: "https://www.experian.com/disputes/main.html", label: "Experian Dispute Center" },
  TransUnion: { url: "https://www.transunion.com/credit-disputes/dispute-your-credit", label: "TransUnion Dispute Portal" },
};

export interface DisputePrefill {
  accountName: string;
  bureau: string;
  reason: string;
  notes: string;
}

interface DisputeManagerProps {
  pendingDisputes?: DisputePrefill[];
  onDisputesProcessed?: () => void;
}

const DisputeManager = ({ pendingDisputes, onDisputesProcessed }: DisputeManagerProps) => {
  const [showNewDispute, setShowNewDispute] = useState(false);
  const [disputes, setDisputes] = useState<DisputeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generatingLetter, setGeneratingLetter] = useState<string | null>(null);
  const [viewingLetter, setViewingLetter] = useState<DisputeRow | null>(null);
  const [activeView, setActiveView] = useState("disputes");

  // Form state
  const [accountName, setAccountName] = useState("");
  const [accountLast4, setAccountLast4] = useState("");
  const [bureau, setBureau] = useState("");
  const [reasonKey, setReasonKey] = useState("");
  const [explanation, setExplanation] = useState("");
  const [consumerName, setConsumerName] = useState("");
  const [consumerAddress, setConsumerAddress] = useState("");

  // Load saved sender info from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("dispute_sender_info");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name) setConsumerName(parsed.name);
        if (parsed.address) setConsumerAddress(parsed.address);
      }
    } catch {}
  }, []);

  const handleSaveSenderInfo = () => {
    const name = consumerName.trim().slice(0, 200);
    const address = consumerAddress.trim().slice(0, 500);
    localStorage.setItem("dispute_sender_info", JSON.stringify({ name, address }));
    toast({ title: "Sender info saved", description: "Your name and address will auto-populate on future dispute letters." });
  };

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

  // Handle pending disputes from Metro2 Scanner
  useEffect(() => {
    if (!pendingDisputes || pendingDisputes.length === 0) return;
    
    const createPendingDisputes = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      for (const pd of pendingDisputes) {
        // Find the matching dispute reason key
        const matchedKey = Object.entries(disputeReasons).find(([, label]) => 
          pd.reason.toLowerCase().includes(label.toLowerCase().split(" ")[0].toLowerCase())
        )?.[0] || "other";

        await supabase.from("credit_disputes").insert({
          user_id: user.id,
          account_name: pd.accountName,
          bureau: pd.bureau,
          dispute_reason: pd.reason,
          dispute_type: matchedKey,
          notes: pd.notes || null,
          status: "draft",
        });
      }

      fetchDisputes();
      onDisputesProcessed?.();
    };

    createPendingDisputes();
  }, [pendingDisputes, fetchDisputes, onDisputesProcessed]);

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

      toast({ title: "Dispute saved", description: "Draft dispute created — generate a letter next." });
      resetForm();
      fetchDisputes();
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateLetter = async (dispute: DisputeRow) => {
    setGeneratingLetter(dispute.id);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-dispute-letter`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            account_name: dispute.account_name,
            bureau: dispute.bureau,
            dispute_reason: dispute.dispute_reason,
            dispute_type: dispute.dispute_type,
            notes: dispute.notes,
            consumer_name: consumerName || undefined,
            consumer_address: consumerAddress || undefined,
          }),
        }
      );

      const result = await resp.json();
      if (!resp.ok) throw new Error(result.error || "Generation failed");

      // Save letter to dispute
      await supabase
        .from("credit_disputes")
        .update({ letter_content: result.letter, status: "letter_ready" } as any)
        .eq("id", dispute.id);

      toast({ title: "Letter generated", description: "CFPB/FCRA-compliant dispute letter is ready for review." });
      fetchDisputes();
    } catch (err: any) {
      toast({ title: "Generation failed", description: err.message, variant: "destructive" });
    } finally {
      setGeneratingLetter(null);
    }
  };

  const handleExportLetterPDF = (dispute: DisputeRow) => {
    if (!dispute.letter_content) return;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Dispute Letter - ${dispute.account_name}</title>
<style>body{font-family:"Times New Roman",serif;max-width:700px;margin:60px auto;color:#1a1a2e;padding:0 40px;font-size:14px;line-height:1.8}pre{white-space:pre-wrap;font-family:inherit;margin:0}</style>
</head><body><pre>${dispute.letter_content}</pre></body></html>`;
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
      setTimeout(() => win.print(), 400);
    }
  };

  const handleCopyLetter = (dispute: DisputeRow) => {
    if (!dispute.letter_content) return;
    navigator.clipboard.writeText(dispute.letter_content);
    toast({ title: "Copied!", description: "Letter copied to clipboard — paste into the bureau's online dispute form." });
  };

  const handleSubmit = async (id: string) => {
    const { error } = await supabase
      .from("credit_disputes")
      .update({ status: "submitted", submitted_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      toast({ title: "Submit failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Dispute marked as submitted", description: "30-day response clock starts now." });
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
    lettersReady: disputes.filter(d => d.status === "letter_ready").length,
    resolved: disputes.filter(d => d.status === "resolved").length,
    denied: disputes.filter(d => d.status === "denied").length,
  };

  // Disputes with approaching deadlines
  const urgentDisputes = disputes.filter(d => {
    const days = getDaysRemaining(d.submitted_at, d.status);
    return days !== null && days <= 5;
  });

  return (
    <div className="space-y-6">
      {/* Deadline Alert */}
      {urgentDisputes.length > 0 && (
        <Alert className="border-destructive/50 bg-destructive/5">
          <Clock className="h-4 w-4 text-destructive" />
          <AlertDescription className="text-sm">
            <strong>{urgentDisputes.length} dispute{urgentDisputes.length > 1 ? "s" : ""}</strong> approaching 30-day response deadline.
            Bureaus must respond within 30 days per FCRA § 1681i(a)(1)(A).
          </AlertDescription>
        </Alert>
      )}

      {/* Stats */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
        <div className="rounded-lg border bg-card p-3 text-center">
          <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          <p className="text-xs text-muted-foreground">Total</p>
        </div>
        <div className="rounded-lg border bg-indigo-50 dark:bg-indigo-950/30 p-3 text-center">
          <p className="text-2xl font-bold text-indigo-600">{stats.lettersReady}</p>
          <p className="text-xs text-muted-foreground">Letters Ready</p>
        </div>
        <div className="rounded-lg border bg-blue-50 dark:bg-blue-950/30 p-3 text-center">
          <p className="text-2xl font-bold text-blue-600">{stats.active}</p>
          <p className="text-xs text-muted-foreground">Active</p>
        </div>
        <div className="rounded-lg border bg-emerald-50 dark:bg-emerald-950/30 p-3 text-center">
          <p className="text-2xl font-bold text-emerald-600">{stats.resolved}</p>
          <p className="text-xs text-muted-foreground">Resolved</p>
        </div>
        <div className="rounded-lg border bg-red-50 dark:bg-red-950/30 p-3 text-center">
          <p className="text-2xl font-bold text-red-600">{stats.denied}</p>
          <p className="text-xs text-muted-foreground">Denied</p>
        </div>
      </div>

      <Tabs value={activeView} onValueChange={setActiveView}>
        <TabsList className="w-full justify-start">
          <TabsTrigger value="disputes" className="text-xs">Disputes</TabsTrigger>
          <TabsTrigger value="letters" className="text-xs">Saved Letters ({disputes.filter(d => d.letter_content).length})</TabsTrigger>
          <TabsTrigger value="portals" className="text-xs">Bureau Portals</TabsTrigger>
          <TabsTrigger value="settings" className="text-xs">Letter Settings</TabsTrigger>
        </TabsList>

        {/* Saved Letters Tab */}
        <TabsContent value="letters" className="mt-4 space-y-4">
          <p className="text-sm text-muted-foreground">All generated dispute letters saved to your account for easy access.</p>
          {disputes.filter(d => d.letter_content).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">No saved letters yet — generate one from the Disputes tab.</p>
          ) : (
            <div className="space-y-3">
              {disputes.filter(d => d.letter_content).map(dispute => {
                const cfg = statusConfig[dispute.status] || statusConfig.draft;
                return (
                  <Card key={dispute.id}>
                    <CardContent className="p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-indigo-500 shrink-0" />
                            <p className="font-medium text-sm">{dispute.account_name}</p>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="text-xs">{dispute.bureau}</Badge>
                            <Badge className={`text-xs ${cfg.bg} ${cfg.color} border-0`}>{cfg.label}</Badge>
                            <span className="text-[10px] text-muted-foreground">
                              Generated {new Date(dispute.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-1">{dispute.dispute_reason}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => { setViewingLetter(dispute); setActiveView("disputes"); }}>
                            <FileText className="h-3 w-3" /> View
                          </Button>
                          <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => handleCopyLetter(dispute)}>
                            <Copy className="h-3 w-3" /> Copy
                          </Button>
                          <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => handleExportLetterPDF(dispute)}>
                            <Download className="h-3 w-3" /> PDF
                          </Button>
                          {bureauPortals[dispute.bureau] && (
                            <a href={bureauPortals[dispute.bureau].url} target="_blank" rel="noopener noreferrer">
                              <Button variant="default" size="sm" className="h-7 text-xs gap-1">
                                <ExternalLink className="h-3 w-3" /> File
                              </Button>
                            </a>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Bureau Portals Tab */}
        <TabsContent value="portals" className="mt-4 space-y-4">
          <p className="text-sm text-muted-foreground">
            Submit disputes directly through each bureau's online portal. Copy your generated letter and paste it into the appropriate form.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {Object.entries(bureauPortals).map(([bureau, portal]) => (
              <Card key={bureau} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5 text-center space-y-3">
                  <p className="font-semibold text-lg">{bureau}</p>
                  <p className="text-xs text-muted-foreground">{portal.label}</p>
                  <a href={portal.url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" className="w-full gap-1.5">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Portal
                    </Button>
                  </a>
                  <p className="text-[10px] text-muted-foreground">
                    {disputes.filter(d => d.bureau === bureau && d.letter_content).length} letters ready for this bureau
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Alert className="border-primary/20">
            <FileText className="h-4 w-4 text-primary" />
            <AlertDescription className="text-xs text-muted-foreground">
              <strong>Pro Tip:</strong> For best results, submit disputes through the online portal AND send via certified mail (return receipt requested). This creates a documented paper trail and starts the legally-required 30-day investigation clock.
            </AlertDescription>
          </Alert>
        </TabsContent>

        {/* Letter Settings Tab */}
        <TabsContent value="settings" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Your Sender Information</CardTitle>
              <CardDescription className="text-xs">This information auto-populates on all generated dispute letters. Saved to your browser.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs">Full Legal Name</Label>
                <Input
                  placeholder="e.g., John A. Smith"
                  className="mt-1"
                  maxLength={200}
                  value={consumerName}
                  onChange={e => setConsumerName(e.target.value)}
                />
              </div>
              <div>
                <Label className="text-xs">Mailing Address</Label>
                <Textarea
                  placeholder={"123 Main St\nDayton, OH 45402"}
                  className="mt-1"
                  rows={3}
                  maxLength={500}
                  value={consumerAddress}
                  onChange={e => setConsumerAddress(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={handleSaveSenderInfo}>
                  <CheckCircle className="h-3 w-3 mr-1" /> Save Sender Info
                </Button>
                <p className="text-[10px] text-muted-foreground">Stored locally — never shared.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Credit Bureau Mailing Addresses</CardTitle>
              <CardDescription className="text-xs">These addresses are auto-populated on generated dispute letters based on the selected bureau.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-3">
                {Object.entries(bureauAddresses).map(([name, addr]: [string, string]) => (
                  <div key={name} className="rounded-lg border p-3 space-y-1">
                    <p className="text-xs font-semibold">{name}</p>
                    <p className="text-[11px] text-muted-foreground whitespace-pre-line">{addr}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Main Disputes Tab */}
        <TabsContent value="disputes" className="mt-4 space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">
              CFPB/FCRA-compliant dispute preparation with auto-generated letters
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
                <CardDescription className="text-xs">Prepare a structured dispute — we'll generate a CFPB/FCRA-compliant letter automatically</CardDescription>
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

          {/* Letter Viewer Modal */}
          {viewingLetter && viewingLetter.letter_content && (
            <Card className="border-indigo-300 dark:border-indigo-700">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <FileText className="h-4 w-4 text-indigo-500" />
                    Dispute Letter — {viewingLetter.account_name}
                  </CardTitle>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => handleCopyLetter(viewingLetter)}>
                      <Copy className="h-3 w-3" /> Copy
                    </Button>
                    <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => handleExportLetterPDF(viewingLetter)}>
                      <Download className="h-3 w-3" /> Print/PDF
                    </Button>
                    {bureauPortals[viewingLetter.bureau] && (
                      <a href={bureauPortals[viewingLetter.bureau].url} target="_blank" rel="noopener noreferrer">
                        <Button variant="default" size="sm" className="h-7 text-xs gap-1">
                          <ExternalLink className="h-3 w-3" /> File at {viewingLetter.bureau}
                        </Button>
                      </a>
                    )}
                    <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setViewingLetter(null)}>Close</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-muted/50 rounded-lg p-4 whitespace-pre-wrap font-mono leading-relaxed max-h-96 overflow-y-auto">
                  {viewingLetter.letter_content}
                </pre>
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
                const isGenerating = generatingLetter === dispute.id;
                const isUrgent = daysRemaining !== null && daysRemaining <= 5;
                return (
                  <Card key={dispute.id} className={isUrgent ? "border-destructive/50" : ""}>
                    <CardContent className="p-4">
                      <div className="flex flex-col sm:flex-row sm:items-start gap-3 justify-between">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                            <p className="font-medium text-sm">{dispute.account_name}</p>
                          </div>
                          <p className="text-xs text-muted-foreground">{dispute.dispute_reason}</p>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="text-xs">{dispute.bureau}</Badge>
                            <Badge className={`text-xs ${cfg.bg} ${cfg.color} border-0`}>{cfg.label}</Badge>
                            {dispute.letter_content && (
                              <Badge variant="outline" className="text-xs text-indigo-600 border-indigo-300">
                                <FileText className="h-2.5 w-2.5 mr-1" /> Letter Ready
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="text-right space-y-1.5 shrink-0">
                          {dispute.submitted_at && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                              <Calendar className="h-3 w-3" />
                              Filed {new Date(dispute.submitted_at).toLocaleDateString()}
                            </p>
                          )}
                          {daysRemaining !== null && (
                            <div className="space-y-1">
                              <p className={`text-xs font-medium flex items-center gap-1 justify-end ${isUrgent ? "text-destructive" : ""}`}>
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
                                <span className="flex items-start gap-1"><XCircle className="h-3 w-3 mt-0.5 text-destructive shrink-0" />{dispute.outcome}</span>
                              )}
                            </p>
                          )}
                          <div className="flex items-center gap-1 justify-end mt-1 flex-wrap">
                            {/* Generate Letter */}
                            {!dispute.letter_content && (
                              <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => handleGenerateLetter(dispute)} disabled={isGenerating}>
                                {isGenerating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                                Generate Letter
                              </Button>
                            )}
                            {/* View Letter */}
                            {dispute.letter_content && (
                              <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => setViewingLetter(dispute)}>
                                <FileText className="h-3 w-3" /> View Letter
                              </Button>
                            )}
                            {/* Submit */}
                            {(dispute.status === "draft" || dispute.status === "letter_ready") && (
                              <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => handleSubmit(dispute.id)}>
                                <Send className="h-3 w-3" /> Mark Submitted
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
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DisputeManager;
