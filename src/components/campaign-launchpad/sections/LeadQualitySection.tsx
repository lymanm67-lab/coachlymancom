import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SectionProps } from "./SectionProps";
import { Users, Plus, Trash2, TrendingUp, DollarSign, Phone, UserX, UserCheck, Sparkles, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface LeadEntry {
  id: string;
  source: string;
  name: string;
  email: string;
  qualification: "qualified" | "unqualified" | "pending";
  bookedCall: boolean;
  noShow: boolean;
  applicationSubmitted: boolean;
  outcome: "open" | "closed_won" | "closed_lost" | "nurturing";
  revenueValueCents: number;
  notes: string;
  objections: string;
}

const SOURCES = [
  "Meta Ads", "Google Ads", "LinkedIn Ads", "Organic Search", "Referral",
  "Webinar", "Lead Magnet", "Direct", "Email Campaign", "Social Media",
];

function createEmptyLead(): LeadEntry {
  return {
    id: crypto.randomUUID(), source: "", name: "", email: "",
    qualification: "pending", bookedCall: false, noShow: false,
    applicationSubmitted: false, outcome: "open", revenueValueCents: 0,
    notes: "", objections: "",
  };
}

export function LeadQualitySection({ draft }: SectionProps) {
  const [leads, setLeads] = useState<LeadEntry[]>(() => {
    const stored = localStorage.getItem(`leads-${draft.id}`);
    return stored ? JSON.parse(stored) : [];
  });
  const [aiRecommendations, setAiRecommendations] = useState("");
  const [analyzingAI, setAnalyzingAI] = useState(false);

  const save = (updated: LeadEntry[]) => {
    setLeads(updated);
    localStorage.setItem(`leads-${draft.id}`, JSON.stringify(updated));
  };

  const addLead = () => save([...leads, createEmptyLead()]);
  const removeLead = (id: string) => save(leads.filter(l => l.id !== id));
  const updateLead = (id: string, field: keyof LeadEntry, value: any) => {
    save(leads.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  const stats = useMemo(() => {
    const total = leads.length;
    const qualified = leads.filter(l => l.qualification === "qualified").length;
    const booked = leads.filter(l => l.bookedCall).length;
    const noShows = leads.filter(l => l.noShow).length;
    const won = leads.filter(l => l.outcome === "closed_won").length;
    const lost = leads.filter(l => l.outcome === "closed_lost").length;
    const totalRevenue = leads.reduce((sum, l) => sum + l.revenueValueCents, 0);
    const topSource = leads.length > 0
      ? Object.entries(leads.reduce((acc, l) => ({ ...acc, [l.source]: (acc[l.source] || 0) + 1 }), {} as Record<string, number>))
          .sort(([, a], [, b]) => b - a)[0]?.[0] || "N/A"
      : "N/A";
    return { total, qualified, booked, noShows, won, lost, totalRevenue, topSource };
  }, [leads]);

  const analyzeWithAI = async () => {
    if (leads.length < 2) {
      toast.error("Add at least 2 leads for AI analysis");
      return;
    }
    setAnalyzingAI(true);
    try {
      const leadSummary = leads.map(l => ({
        source: l.source, qualification: l.qualification,
        bookedCall: l.bookedCall, noShow: l.noShow,
        outcome: l.outcome, revenue: l.revenueValueCents / 100,
        objections: l.objections,
      }));

      const prompt = `Analyze this lead quality data and provide actionable recommendations for an entrepreneur running ad campaigns.

LEADS DATA: ${JSON.stringify(leadSummary)}

CAMPAIGN: ${draft.strategy.campaignName || "Untitled"}
PLATFORM: ${draft.strategy.platformChoice || "Meta Ads"}
OFFER: ${draft.messaging.offerTitle || "Not specified"}

Provide recommendations in these categories:
1. TARGETING: How to improve lead quality through better targeting
2. OFFERS: How to attract more qualified leads
3. MESSAGING: How to set better expectations
4. FOLLOW-UP: How to reduce no-shows and improve conversion
5. SALES: How to handle common objections better

Keep it practical and specific for a solo entrepreneur or small team. Use bullet points.`;

      const { data, error } = await supabase.functions.invoke("lovable-ai", {
        body: { prompt, model: "google/gemini-2.5-flash" },
      });
      if (error) throw error;
      setAiRecommendations(data?.text || data?.content || "No recommendations generated.");
      toast.success("AI analysis complete");
    } catch (err) {
      toast.error("Analysis failed: " + (err as Error).message);
    } finally {
      setAnalyzingAI(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="w-5 h-5 text-primary" /> Lead Quality & Sales Feedback
          </CardTitle>
          <CardDescription>
            Track conversion quality to help AI recommend better targeting, offers, and messaging.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Quick Stats */}
          {leads.length > 0 && (
            <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
              {[
                { label: "Total", value: stats.total, icon: Users },
                { label: "Qualified", value: stats.qualified, icon: UserCheck },
                { label: "Booked", value: stats.booked, icon: Phone },
                { label: "No-Shows", value: stats.noShows, icon: UserX },
                { label: "Won", value: stats.won, icon: TrendingUp },
                { label: "Lost", value: stats.lost, icon: UserX },
                { label: "Revenue", value: `$${(stats.totalRevenue / 100).toLocaleString()}`, icon: DollarSign },
                { label: "Top Source", value: stats.topSource, icon: TrendingUp },
              ].map(s => (
                <div key={s.label} className="text-center p-2 rounded border bg-muted/20">
                  <p className="text-lg font-bold">{s.value}</p>
                  <p className="text-[9px] text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Lead entries */}
          {leads.map((lead, idx) => (
            <Card key={lead.id} className="border">
              <CardContent className="pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-muted-foreground">LEAD #{idx + 1}</span>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => removeLead(lead.id)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label className="text-[10px]">Name</Label>
                    <Input value={lead.name} onChange={e => updateLead(lead.id, "name", e.target.value)} className="h-7 text-xs" placeholder="Lead name" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px]">Source</Label>
                    <Select value={lead.source} onValueChange={v => updateLead(lead.id, "source", v)}>
                      <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="Select..." /></SelectTrigger>
                      <SelectContent>
                        {SOURCES.map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px]">Qualification</Label>
                    <Select value={lead.qualification} onValueChange={v => updateLead(lead.id, "qualification", v)}>
                      <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending" className="text-xs">⏳ Pending</SelectItem>
                        <SelectItem value="qualified" className="text-xs">✅ Qualified</SelectItem>
                        <SelectItem value="unqualified" className="text-xs">❌ Unqualified</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-wrap text-xs">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={lead.bookedCall} onChange={e => updateLead(lead.id, "bookedCall", e.target.checked)} className="rounded" />
                    📞 Booked Call
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={lead.noShow} onChange={e => updateLead(lead.id, "noShow", e.target.checked)} className="rounded" />
                    👻 No-Show
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={lead.applicationSubmitted} onChange={e => updateLead(lead.id, "applicationSubmitted", e.target.checked)} className="rounded" />
                    📝 Applied
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-[10px]">Outcome</Label>
                    <Select value={lead.outcome} onValueChange={v => updateLead(lead.id, "outcome", v)}>
                      <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open" className="text-xs">🔵 Open</SelectItem>
                        <SelectItem value="closed_won" className="text-xs">🟢 Closed Won</SelectItem>
                        <SelectItem value="closed_lost" className="text-xs">🔴 Closed Lost</SelectItem>
                        <SelectItem value="nurturing" className="text-xs">🟡 Nurturing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px]">Revenue ($)</Label>
                    <Input
                      type="number"
                      value={lead.revenueValueCents / 100 || ""}
                      onChange={e => updateLead(lead.id, "revenueValueCents", Math.round(parseFloat(e.target.value || "0") * 100))}
                      className="h-7 text-xs"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-[10px]">Objections / Notes</Label>
                  <Input value={lead.objections} onChange={e => updateLead(lead.id, "objections", e.target.value)} className="h-7 text-xs" placeholder="Too expensive, not ready, need approval..." />
                </div>
              </CardContent>
            </Card>
          ))}

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={addLead} className="flex-1 text-xs gap-1">
              <Plus className="w-3 h-3" /> Add Lead
            </Button>
            <Button variant="default" size="sm" onClick={analyzeWithAI} disabled={analyzingAI || leads.length < 2} className="flex-1 text-xs gap-1">
              {analyzingAI ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
              AI Analyze Feedback
            </Button>
          </div>

          {/* AI Recommendations */}
          {aiRecommendations && (
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold">AI Recommendations</span>
                </div>
                <div className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {aiRecommendations}
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
