import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Plus, Radio, Edit, Play, Eye, Trash2 } from "lucide-react";
import { generateJoinCode } from "@/lib/livePoll";
import { toast } from "sonner";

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

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("live_poll_sessions")
      .select("*")
      .order("created_at", { ascending: false });
    setSessions((data ?? []) as Session[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const createSession = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      toast.error("Sign in required");
      return;
    }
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

        {loading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : sessions.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-border rounded-xl">
            <Radio className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No sessions yet. Create your first to start collecting live audience input.</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {sessions.map((s) => (
              <div key={s.id} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-amber-500/40 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{s.title}</h3>
                    <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full font-bold ${
                      s.status === "live" ? "bg-emerald-500/20 text-emerald-400" :
                      s.status === "closed" ? "bg-muted text-muted-foreground" :
                      "bg-amber-500/20 text-amber-400"
                    }`}>{s.status}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">Join code: <span className="font-mono font-bold text-foreground">{s.join_code}</span></p>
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EngagementHub;
