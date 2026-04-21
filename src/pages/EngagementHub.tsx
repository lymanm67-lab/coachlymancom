import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Radio, Edit, Play, Eye, Trash2, ChevronDown, ChevronUp, Copy } from "lucide-react";
import { generateJoinCode, getAudienceUrl } from "@/lib/livePoll";
import { toast } from "sonner";
import EngagementInstructions from "@/components/engagement/EngagementInstructions";

interface Session {
  id: string;
  title: string;
  join_code: string;
  status: "draft" | "live" | "closed";
  created_at: string;
}

const EngagementHub = () => {
  useRequireAdmin();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("live_poll_sessions")
      .select("*")
      .order("created_at", { ascending: false });
    setSessions((data ?? []) as Session[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const createSession = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { toast.error("Sign in required"); return; }
    const { data, error } = await supabase
      .from("live_poll_sessions")
      .insert({ owner_id: u.user.id, title: "New Session", join_code: generateJoinCode() })
      .select()
      .single();
    if (error) return toast.error(error.message);
    navigate(`/admin/engagement/${data.id}/edit`);
  };

  const deleteSession = async (id: string) => {
    if (!confirm("Delete this session and all its polls?")) return;
    const { error } = await supabase.from("live_poll_sessions").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    load();
  };

  const updateSession = async (id: string, patch: Partial<Session>) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    const { error } = await supabase.from("live_poll_sessions").update(patch).eq("id", id);
    if (error) toast.error(error.message);
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-heading text-4xl font-bold text-foreground flex items-center gap-3">
              <Radio className="w-8 h-8 text-pink-400" />
              Engagement
            </h1>
            <p className="text-muted-foreground mt-1">Live polls, Q&amp;A, and audience interaction.</p>
          </div>
          <Button onClick={createSession} className="bg-amber-500 hover:bg-amber-600 text-black gap-2">
            <Plus className="w-4 h-4" /> New Session
          </Button>
        </div>

        <EngagementInstructions />

        {loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : sessions.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-border rounded-xl">
            <Radio className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No sessions yet. Create your first to start collecting live audience input.</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {sessions.map((s) => {
              const isOpen = expandedId === s.id;
              return (
                <div key={s.id} className="rounded-xl border border-border bg-card hover:border-amber-500/40 transition-colors">
                  <div className="flex items-center gap-3 p-4">
                    <button
                      onClick={() => setExpandedId(isOpen ? null : s.id)}
                      className="text-muted-foreground hover:text-foreground"
                      title="Quick edit"
                    >
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground truncate">{s.title}</h3>
                        <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full font-bold ${
                          s.status === "live" ? "bg-emerald-500/20 text-emerald-400" :
                          s.status === "closed" ? "bg-muted text-muted-foreground" :
                          "bg-amber-500/20 text-amber-400"
                        }`}>{s.status}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Join code: <span className="font-mono font-bold text-foreground">{s.join_code}</span>
                      </p>
                    </div>
                    <Link to={`/admin/engagement/${s.id}/edit`}>
                      <Button variant="ghost" size="sm" className="gap-1"><Edit className="w-4 h-4" /> Edit</Button>
                    </Link>
                    <Link to={`/admin/engagement/${s.id}/control`}>
                      <Button variant="ghost" size="sm" className="gap-1"><Play className="w-4 h-4" /> Run</Button>
                    </Link>
                    <Link to={`/present/${s.id}`} target="_blank">
                      <Button variant="ghost" size="sm" className="gap-1"><Eye className="w-4 h-4" /> Present</Button>
                    </Link>
                    <Button variant="ghost" size="sm" onClick={() => deleteSession(s.id)} className="text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  {isOpen && (
                    <div className="border-t border-border p-4 grid sm:grid-cols-2 gap-3 bg-background/40">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-muted-foreground">Title</label>
                        <Input
                          value={s.title}
                          onChange={(e) => updateSession(s.id, { title: e.target.value })}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-muted-foreground">Status</label>
                        <Select value={s.status} onValueChange={(v: any) => updateSession(s.id, { status: v })}>
                          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="live">Live</SelectItem>
                            <SelectItem value="closed">Closed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="sm:col-span-2 flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1"
                          onClick={() => {
                            navigator.clipboard.writeText(getAudienceUrl(s.join_code));
                            toast.success("Join link copied");
                          }}
                        >
                          <Copy className="w-3 h-3" /> Copy join link
                        </Button>
                        <span className="text-xs text-muted-foreground font-mono truncate">{getAudienceUrl(s.join_code)}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default EngagementHub;
