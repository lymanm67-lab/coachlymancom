import { useState, useEffect, useCallback } from "react";
import { TrendingUp, TrendingDown, Minus, Plus, Calculator, History, Save, Loader2, Trash2, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface PaydexEntry {
  id: string;
  score: number;
  source: string;
  notes: string | null;
  recorded_at: string;
  created_at: string;
}

interface VendorPayment {
  vendor: string;
  terms: number; // Net days
  daysPaid: number; // Actual days to pay
  weight: number; // Dollar weight 1-3
}

const getPaydexRating = (score: number) => {
  if (score >= 80) return { label: "Low Risk", color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" };
  if (score >= 50) return { label: "Medium Risk", color: "text-amber-600", bg: "bg-amber-50 border-amber-200" };
  return { label: "High Risk", color: "text-red-600", bg: "bg-red-50 border-red-200" };
};

const getPaydexDescription = (score: number) => {
  if (score >= 80) return "Pays on time or early — strong business credit standing";
  if (score >= 70) return "Generally pays on time — acceptable credit risk";
  if (score >= 50) return "Pays 15–30 days beyond terms — moderate risk";
  if (score >= 30) return "Pays 30–60 days beyond terms — elevated risk";
  return "Pays 60+ days beyond terms — high risk";
};

/** D&B Paydex estimation: weighted average of payment timeliness mapped to 0-100 scale */
const estimatePaydex = (payments: VendorPayment[]): number => {
  if (payments.length === 0) return 0;
  let totalWeight = 0;
  let weightedScore = 0;

  for (const p of payments) {
    const diff = p.daysPaid - p.terms; // negative = early, positive = late
    let score: number;
    if (diff <= -30) score = 100;      // 30+ days early
    else if (diff <= -21) score = 90;  // 21-30 days early
    else if (diff <= -14) score = 85;  // 14-21 days early
    else if (diff <= 0) score = 80;    // On time or up to 14 days early
    else if (diff <= 15) score = 70;   // 1-15 days late
    else if (diff <= 30) score = 50;   // 16-30 days late
    else if (diff <= 60) score = 30;   // 31-60 days late
    else if (diff <= 90) score = 20;   // 61-90 days late
    else score = 10;                   // 90+ days late

    weightedScore += score * p.weight;
    totalWeight += p.weight;
  }

  return Math.round(weightedScore / totalWeight);
};

const PaydexScoreTracker = () => {
  const [entries, setEntries] = useState<PaydexEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Manual entry form
  const [newScore, setNewScore] = useState("");
  const [newDate, setNewDate] = useState(new Date().toISOString().split("T")[0]);
  const [newNotes, setNewNotes] = useState("");

  // Calculator state
  const [vendorPayments, setVendorPayments] = useState<VendorPayment[]>([
    { vendor: "", terms: 30, daysPaid: 30, weight: 1 },
  ]);

  const fetchEntries = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }

      const { data, error } = await supabase
        .from("paydex_scores")
        .select("*")
        .eq("user_id", user.id)
        .order("recorded_at", { ascending: false })
        .limit(20);

      if (error) throw error;
      setEntries((data as PaydexEntry[]) || []);
    } catch (err) {
      console.error("Failed to load Paydex entries:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  const handleSaveScore = async (score: number, source: string, notes?: string) => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("paydex_scores").insert({
        user_id: user.id,
        score,
        source,
        notes: notes || null,
        recorded_at: newDate,
      });

      if (error) throw error;
      toast({ title: "Paydex Score Saved", description: `Score of ${score} recorded.` });
      setNewScore("");
      setNewNotes("");
      fetchEntries();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("paydex_scores").delete().eq("id", id);
      if (error) throw error;
      setEntries(prev => prev.filter(e => e.id !== id));
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const updateVendor = (idx: number, field: keyof VendorPayment, value: string | number) => {
    setVendorPayments(prev => prev.map((v, i) => i === idx ? { ...v, [field]: value } : v));
  };

  const addVendor = () => {
    setVendorPayments(prev => [...prev, { vendor: "", terms: 30, daysPaid: 30, weight: 1 }]);
  };

  const removeVendor = (idx: number) => {
    setVendorPayments(prev => prev.filter((_, i) => i !== idx));
  };

  const estimatedScore = estimatePaydex(vendorPayments);
  const latestScore = entries[0]?.score;
  const previousScore = entries[1]?.score;
  const trend = latestScore != null && previousScore != null ? latestScore - previousScore : null;
  const rating = latestScore != null ? getPaydexRating(latestScore) : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              D&B Paydex Score
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              Track your real Paydex score or estimate it from vendor payment history
            </CardDescription>
          </div>
          {latestScore != null && (
            <div className={`text-center px-4 py-2 rounded-lg border ${rating?.bg}`}>
              <p className={`text-2xl font-bold ${rating?.color}`}>{latestScore}</p>
              <p className={`text-[10px] font-medium ${rating?.color}`}>{rating?.label}</p>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="tracker" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="tracker" className="text-xs gap-1">
              <History className="h-3 w-3" /> Score Tracker
            </TabsTrigger>
            <TabsTrigger value="calculator" className="text-xs gap-1">
              <Calculator className="h-3 w-3" /> Estimator
            </TabsTrigger>
          </TabsList>

          {/* Manual Score Tracker */}
          <TabsContent value="tracker" className="space-y-4">
            {/* Current score summary */}
            {latestScore != null && (
              <div className="p-3 rounded-lg bg-muted/50 text-xs space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">Current: {latestScore}/100</span>
                  {trend !== null && (
                    <span className={`flex items-center gap-0.5 ${trend > 0 ? "text-emerald-600" : trend < 0 ? "text-red-600" : "text-muted-foreground"}`}>
                      {trend > 0 ? <TrendingUp className="h-3 w-3" /> : trend < 0 ? <TrendingDown className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                      {trend > 0 ? "+" : ""}{trend} pts
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground">{getPaydexDescription(latestScore)}</p>
              </div>
            )}

            {/* Add new score */}
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <div>
                <Label className="text-xs">Score (0-100)</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="80"
                  value={newScore}
                  onChange={(e) => setNewScore(e.target.value)}
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <Label className="text-xs">Date</Label>
                <Input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="h-8 text-sm"
                />
              </div>
              <div className="flex items-end">
                <Button
                  size="sm"
                  className="h-8"
                  disabled={!newScore || saving || Number(newScore) < 0 || Number(newScore) > 100}
                  onClick={() => handleSaveScore(Number(newScore), "manual", newNotes || undefined)}
                >
                  {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                </Button>
              </div>
            </div>

            {/* History */}
            {entries.length > 0 && (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                <p className="text-xs font-medium text-muted-foreground">History</p>
                {entries.map((entry) => {
                  const r = getPaydexRating(entry.score);
                  return (
                    <div key={entry.id} className="flex items-center justify-between p-2 rounded bg-muted/30 text-xs">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold ${r.color}`}>{entry.score}</span>
                        <span className="text-muted-foreground">{new Date(entry.recorded_at).toLocaleDateString()}</span>
                        <Badge variant="outline" className="text-[10px] h-4">{entry.source}</Badge>
                      </div>
                      <Button variant="ghost" size="sm" className="h-5 w-5 p-0" onClick={() => handleDelete(entry.id)}>
                        <Trash2 className="h-3 w-3 text-muted-foreground" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Paydex Estimator */}
          <TabsContent value="calculator" className="space-y-4">
            <div className="p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground flex items-start gap-2">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
              <span>
                Enter your vendor payment data to estimate your Paydex score. D&B calculates Paydex based on how quickly you pay relative to terms — early payments score higher.
              </span>
            </div>

            <div className="space-y-3">
              {vendorPayments.map((vp, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_80px_80px_60px_auto] gap-2 items-end">
                  <div>
                    <Label className="text-[10px]">Vendor</Label>
                    <Input
                      placeholder="e.g. Uline"
                      value={vp.vendor}
                      onChange={(e) => updateVendor(idx, "vendor", e.target.value)}
                      className="h-7 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[10px]">Terms (days)</Label>
                    <Select value={String(vp.terms)} onValueChange={(v) => updateVendor(idx, "terms", Number(v))}>
                      <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">Net 15</SelectItem>
                        <SelectItem value="30">Net 30</SelectItem>
                        <SelectItem value="45">Net 45</SelectItem>
                        <SelectItem value="60">Net 60</SelectItem>
                        <SelectItem value="90">Net 90</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Label className="text-[10px] cursor-help">Paid (days)</Label>
                        </TooltipTrigger>
                        <TooltipContent className="text-xs max-w-48">
                          Actual days from invoice date to payment date
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <Input
                      type="number"
                      min={0}
                      value={vp.daysPaid}
                      onChange={(e) => updateVendor(idx, "daysPaid", Number(e.target.value))}
                      className="h-7 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[10px]">Weight</Label>
                    <Select value={String(vp.weight)} onValueChange={(v) => updateVendor(idx, "weight", Number(v))}>
                      <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">$</SelectItem>
                        <SelectItem value="2">$$</SelectItem>
                        <SelectItem value="3">$$$</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    variant="ghost" size="sm" className="h-7 w-7 p-0"
                    onClick={() => removeVendor(idx)}
                    disabled={vendorPayments.length <= 1}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>

            <Button variant="outline" size="sm" className="w-full text-xs" onClick={addVendor}>
              <Plus className="h-3 w-3 mr-1" /> Add Vendor
            </Button>

            {/* Estimated Result */}
            {vendorPayments.length > 0 && (
              <div className={`p-4 rounded-lg border text-center ${getPaydexRating(estimatedScore).bg}`}>
                <p className="text-xs text-muted-foreground mb-1">Estimated Paydex Score</p>
                <p className={`text-3xl font-bold ${getPaydexRating(estimatedScore).color}`}>{estimatedScore}</p>
                <p className={`text-xs mt-1 ${getPaydexRating(estimatedScore).color}`}>
                  {getPaydexRating(estimatedScore).label} — {getPaydexDescription(estimatedScore)}
                </p>
                <Button
                  size="sm"
                  className="mt-3 text-xs"
                  disabled={saving}
                  onClick={() => handleSaveScore(estimatedScore, "estimated", `Estimated from ${vendorPayments.length} vendor(s)`)}
                >
                  {saving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Save className="h-3 w-3 mr-1" />}
                  Save Estimate
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default PaydexScoreTracker;
