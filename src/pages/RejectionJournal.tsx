import { Helmet } from "react-helmet-async";
import { useState } from "react";
import { Link } from "react-router-dom";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { useRejectionJournal, useRRAUser } from "@/hooks/useRejectionAdvantage";
import { Button } from "@/components/ui/button";
import { BookOpen, Plus, Heart, Users, Briefcase, ChevronDown, LogIn } from "lucide-react";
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

export default function RejectionJournal() {
  const { userId } = useRRAUser();
  const { entries, addEntry } = useRejectionJournal();
  const [showForm, setShowForm] = useState(false);
  const [domain, setDomain] = useState("personal");
  const [form, setForm] = useState<Record<string, string>>({ situation: "", interpretation: "", emotion: "", truth: "", action_taken: "" });
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!form.situation.trim()) { toast.error("Describe the situation first"); return; }
    await addEntry.mutateAsync({ situation: form.situation, interpretation: form.interpretation, emotion: form.emotion, truth: form.truth, action_taken: form.action_taken, domain, rejection_type: "" });
    toast.success("+5 Courage Points! Rejection logged.");
    setForm({ situation: "", interpretation: "", emotion: "", truth: "", action_taken: "" });
    setShowForm(false);
  };

  return (
    <RRALayout>
      <Helmet><title>Rejection Journal — The Rejection Advantage™</title></Helmet>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">Rejection Journal</h1>
          <p className="text-white/40 text-sm">Log rejections, reframe them, and watch your growth patterns emerge.</p>
        </div>
        {userId && (
          <Button onClick={() => setShowForm(!showForm)} className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0">
            <Plus className="w-4 h-4 mr-1" /> Log Rejection
          </Button>
        )}
      </div>

      {!userId && (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-amber-400/30 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Sign in to start journaling</h2>
          <p className="text-white/40 mb-6 text-sm">Your journal entries are private and saved to your account.</p>
          <Link to="/login"><button className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold text-sm"><LogIn className="w-4 h-4 inline mr-1" /> Sign In</button></Link>
        </div>
      )}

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
                <Button onClick={handleSubmit} disabled={addEntry.isPending} className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0">
                  {addEntry.isPending ? "Saving..." : "Log Rejection (+5 pts)"}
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
            return (
              <motion.div key={entry.id} layout className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
                <button onClick={() => setExpandedEntry(expanded ? null : entry.id)} className="w-full text-left p-4 flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-lg border ${d.color} flex items-center justify-center shrink-0`}>
                    <d.icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{entry.situation}</p>
                    <p className="text-xs text-white/30 mt-0.5">{new Date(entry.created_at).toLocaleDateString()} · {d.label}</p>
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
