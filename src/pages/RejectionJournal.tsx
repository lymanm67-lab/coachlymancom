import { Helmet } from "react-helmet-async";
import { useState } from "react";
import { Link } from "react-router-dom";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { useRejectionJournal, useRRAUser } from "@/hooks/useRejectionAdvantage";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BookOpen, Plus, Heart, Users, Briefcase, ChevronDown, LogIn, Sparkles, Brain, Theater, AlertTriangle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const DOMAINS = [
  { value: "personal", label: "Personal", icon: Heart, color: "text-rose-400 border-rose-500/20" },
  { value: "family", label: "Family", icon: Users, color: "text-amber-400 border-amber-500/20" },
  { value: "work", label: "Work & Business", icon: Briefcase, color: "text-blue-400 border-blue-500/20" },
];

const FIST_LABELS = [
  { key: "situation", label: "Situation", placeholder: "What happened? Describe the rejection event.", prompt: "Facts — what actually occurred?" },
  { key: "interpretation", label: "Interpretation", placeholder: "How did you initially interpret it?", prompt: "What story did your mind create?" },
  { key: "emotion", label: "Emotion", placeholder: "What emotions came up?", prompt: "Name the feelings without judging them." },
  { key: "truth", label: "Truth", placeholder: "What's the objective truth?", prompt: "Separate fact from interpretation." },
  { key: "action_taken", label: "Action", placeholder: "What will you do next?", prompt: "What courageous step follows?" },
];

const CANT_LABELS: Record<string, { letter: string; label: string; color: string }> = {
  C: { letter: "C", label: "Cost", color: "text-red-400 bg-red-500/10 border-red-500/20" },
  A: { letter: "A", label: "Authority", color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
  N: { letter: "N", label: "Need", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20" },
  T: { letter: "T", label: "Trust", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
};

const MASK_LABELS: Record<string, { emoji: string; title: string }> = {
  performer: { emoji: "🎭", title: "Performer" },
  pleaser: { emoji: "🤝", title: "Pleaser" },
  controller: { emoji: "🎯", title: "Controller" },
  avoider: { emoji: "🚪", title: "Avoider" },
  joker: { emoji: "😂", title: "Joker" },
  perfectionist: { emoji: "✨", title: "Perfectionist" },
};

export default function RejectionJournal() {
  const { userId } = useRRAUser();
  const { entries, addEntry } = useRejectionJournal();
  const [showForm, setShowForm] = useState(false);
  const [domain, setDomain] = useState("personal");
  const [form, setForm] = useState<Record<string, string>>({ situation: "", interpretation: "", emotion: "", truth: "", action_taken: "" });
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
  const [aiInsight, setAiInsight] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.situation.trim()) { toast.error("Describe the situation first"); return; }
    
    // Save the entry first
    await addEntry.mutateAsync({ 
      situation: form.situation, interpretation: form.interpretation, emotion: form.emotion, 
      truth: form.truth, action_taken: form.action_taken, domain, rejection_type: "" 
    });
    toast.success("+5 Courage Points! Rejection logged.");

    // Then get AI reframe
    setAiLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("rejection-reframe", {
        body: { situation: form.situation, interpretation: form.interpretation, emotion: form.emotion, truth: form.truth, action_taken: form.action_taken, domain },
      });
      if (!error && data && !data.error) {
        setAiInsight(data);
        // Update the latest entry with framework tags (best effort)
        const { data: latest } = await supabase
          .from("rejection_journal")
          .select("id")
          .eq("user_id", userId!)
          .order("created_at", { ascending: false })
          .limit(1)
          .single();
        if (latest) {
          await supabase.from("rejection_journal").update({
            cant_letter: data.cant_letter,
            fist_stage: data.fist_stage,
            mask_type: data.mask_type,
            ai_reframe: data.reframe,
          }).eq("id", latest.id);
        }
      }
    } catch (e) {
      console.error("AI reframe error:", e);
    } finally {
      setAiLoading(false);
    }

    setForm({ situation: "", interpretation: "", emotion: "", truth: "", action_taken: "" });
    setShowForm(false);
  };

  return (
    <RRALayout>
      <Helmet><title>Rejection Journal — The Rejection Advantage™</title></Helmet>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">Rejection Journal</h1>
          <p className="text-white/40 text-sm">Log rejections, get AI-powered reframes using CAN'T · F.I.S.T. · Masks frameworks.</p>
        </div>
        {userId && (
          <Button onClick={() => { setShowForm(!showForm); setAiInsight(null); }} className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0">
            <Plus className="w-4 h-4 mr-1" /> Log Rejection
          </Button>
        )}
      </div>

      {!userId && (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-amber-400/30 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Sign in to start journaling</h2>
          <p className="text-white/40 mb-6 text-sm">Your journal entries are private and saved to your account.</p>
          <Link to="/login?redirect=/rejection-advantage/journal"><button className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold text-sm"><LogIn className="w-4 h-4 inline mr-1" /> Sign In</button></Link>
        </div>
      )}

      {/* AI Insight Panel */}
      <AnimatePresence>
        {(aiLoading || aiInsight) && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-8">
            <div className="p-6 rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-orange-500/5">
              {aiLoading ? (
                <div className="flex items-center gap-3 text-amber-400">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-sm font-medium">Analyzing your rejection through CAN'T · F.I.S.T. · Masks frameworks...</span>
                </div>
              ) : aiInsight && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <h3 className="font-bold text-amber-400">AI Framework Analysis</h3>
                  </div>

                  {/* Framework Tags */}
                  <div className="flex flex-wrap gap-2">
                    {aiInsight.cant_letter && CANT_LABELS[aiInsight.cant_letter] && (
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${CANT_LABELS[aiInsight.cant_letter].color}`}>
                        <Brain className="w-3 h-3" />
                        CAN'T: {CANT_LABELS[aiInsight.cant_letter].letter} — {CANT_LABELS[aiInsight.cant_letter].label}
                      </span>
                    )}
                    {aiInsight.fist_stage && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-orange-500/20 bg-orange-500/10 text-orange-400 text-xs font-semibold">
                        <AlertTriangle className="w-3 h-3" />
                        F.I.S.T: {aiInsight.fist_stage.charAt(0).toUpperCase() + aiInsight.fist_stage.slice(1)}
                      </span>
                    )}
                    {aiInsight.mask_type && MASK_LABELS[aiInsight.mask_type] && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-400 text-xs font-semibold">
                        <Theater className="w-3 h-3" />
                        Mask: {MASK_LABELS[aiInsight.mask_type].emoji} {MASK_LABELS[aiInsight.mask_type].title}
                      </span>
                    )}
                  </div>

                  {/* Explanations */}
                  <div className="grid md:grid-cols-3 gap-3 text-xs">
                    {aiInsight.cant_explanation && (
                      <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                        <p className="text-white/30 uppercase tracking-wider mb-1">CAN'T Pattern</p>
                        <p className="text-white/60">{aiInsight.cant_explanation}</p>
                      </div>
                    )}
                    {aiInsight.fist_explanation && (
                      <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                        <p className="text-white/30 uppercase tracking-wider mb-1">F.I.S.T. Stage</p>
                        <p className="text-white/60">{aiInsight.fist_explanation}</p>
                      </div>
                    )}
                    {aiInsight.mask_explanation && (
                      <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                        <p className="text-white/30 uppercase tracking-wider mb-1">Mask Identified</p>
                        <p className="text-white/60">{aiInsight.mask_explanation}</p>
                      </div>
                    )}
                  </div>

                  {/* Reframe */}
                  {aiInsight.reframe && (
                    <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                      <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider mb-1">From I CAN'T → I WILL</p>
                      <p className="text-white/80 text-sm leading-relaxed">{aiInsight.reframe}</p>
                    </div>
                  )}

                  <button onClick={() => setAiInsight(null)} className="text-xs text-white/20 hover:text-white/40 transition-colors">Dismiss</button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Entry Form */}
      <AnimatePresence>
        {showForm && userId && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-8">
            <div className="p-6 rounded-2xl border border-amber-500/20 bg-amber-500/5">
              <h3 className="font-bold text-lg mb-4">New Rejection Entry</h3>

              {/* Domain selector */}
              <div className="flex gap-2 mb-6">
                {DOMAINS.map(d => (
                  <button key={d.value} onClick={() => setDomain(d.value)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                    domain === d.value ? `${d.color} bg-white/5` : "border-white/10 text-white/30"
                  }`}>
                    <d.icon className="w-3 h-3" /> {d.label}
                  </button>
                ))}
              </div>

              {/* F.I.S.T fields */}
              <div className="space-y-4">
                {FIST_LABELS.map(f => (
                  <div key={f.key}>
                    <label className="text-sm font-medium text-white/60 mb-1 block">
                      {f.label} <span className="text-white/20 font-normal ml-1">— {f.prompt}</span>
                    </label>
                    <textarea
                      value={form[f.key] || ""}
                      onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                      placeholder={f.placeholder}
                      rows={2}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/15 focus:outline-none focus:border-amber-500/30 text-sm resize-none"
                    />
                  </div>
                ))}
              </div>

              <div className="flex gap-3 mt-6">
                <Button onClick={handleSubmit} disabled={addEntry.isPending || aiLoading} className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0">
                  {addEntry.isPending ? "Saving..." : aiLoading ? "Analyzing..." : "Log & Analyze (+5 pts)"}
                </Button>
                <Button variant="ghost" onClick={() => setShowForm(false)} className="text-white/40">Cancel</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Entries List */}
      {userId && entries.length > 0 && (
        <div className="space-y-3">
          {entries.map(entry => {
            const d = DOMAINS.find(dm => dm.value === entry.domain) || DOMAINS[0];
            const expanded = expandedEntry === entry.id;
            const entryAny = entry as any;
            return (
              <motion.div key={entry.id} layout className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
                <button onClick={() => setExpandedEntry(expanded ? null : entry.id)} className="w-full text-left p-4 flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-lg border ${d.color} flex items-center justify-center shrink-0`}>
                    <d.icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{entry.situation}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-xs text-white/30">{new Date(entry.created_at).toLocaleDateString()} · {d.label}</p>
                      {/* Framework tags inline */}
                      {entryAny.cant_letter && CANT_LABELS[entryAny.cant_letter] && (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border ${CANT_LABELS[entryAny.cant_letter].color}`}>{entryAny.cant_letter}</span>
                      )}
                      {entryAny.mask_type && MASK_LABELS[entryAny.mask_type] && (
                        <span className="text-[10px]">{MASK_LABELS[entryAny.mask_type].emoji}</span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-amber-400/60">+{entry.courage_points} pts</span>
                  <ChevronDown className={`w-4 h-4 text-white/20 transition-transform ${expanded ? "rotate-180" : ""}`} />
                </button>
                {expanded && (
                  <div className="px-4 pb-4 pt-0 space-y-2 border-t border-white/5 mt-0 pt-3">
                    {entry.interpretation && <div><p className="text-xs text-white/30 uppercase tracking-wider mb-0.5">Interpretation</p><p className="text-sm text-white/60">{entry.interpretation}</p></div>}
                    {entry.emotion && <div><p className="text-xs text-white/30 uppercase tracking-wider mb-0.5">Emotion</p><p className="text-sm text-white/60">{entry.emotion}</p></div>}
                    {entry.truth && <div><p className="text-xs text-white/30 uppercase tracking-wider mb-0.5">Truth</p><p className="text-sm text-white/60">{entry.truth}</p></div>}
                    {entry.action_taken && <div><p className="text-xs text-white/30 uppercase tracking-wider mb-0.5">Action</p><p className="text-sm text-white/60">{entry.action_taken}</p></div>}
                    
                    {/* AI Reframe if present */}
                    {entryAny.ai_reframe && (
                      <div className="mt-3 p-3 rounded-xl bg-gradient-to-r from-amber-500/5 to-orange-500/5 border border-amber-500/15">
                        <div className="flex items-center gap-2 mb-1">
                          {entryAny.cant_letter && CANT_LABELS[entryAny.cant_letter] && (
                            <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${CANT_LABELS[entryAny.cant_letter].color}`}>CAN'T: {entryAny.cant_letter}</span>
                          )}
                          {entryAny.fist_stage && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded border border-orange-500/20 bg-orange-500/10 text-orange-400 font-semibold">F.I.S.T: {entryAny.fist_stage}</span>
                          )}
                          {entryAny.mask_type && MASK_LABELS[entryAny.mask_type] && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded border border-violet-500/20 bg-violet-500/10 text-violet-400 font-semibold">
                              {MASK_LABELS[entryAny.mask_type].emoji} {MASK_LABELS[entryAny.mask_type].title}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-white/60 leading-relaxed mt-1">{entryAny.ai_reframe}</p>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {userId && entries.length === 0 && !showForm && (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-white/10 mx-auto mb-4" />
          <p className="text-white/30">No entries yet. Log your first rejection to start building resilience.</p>
        </div>
      )}
    </RRALayout>
  );
}
