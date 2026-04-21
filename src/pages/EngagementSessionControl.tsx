import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Square, ExternalLink } from "lucide-react";
import LivePollResults from "@/components/engagement/LivePollResults";
import { toast } from "sonner";

const EngagementSessionControl = () => {
  useRequireAdmin();
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<any>(null);
  const [polls, setPolls] = useState<any[]>([]);

  const load = async () => {
    if (!id) return;
    const [{ data: s }, { data: p }] = await Promise.all([
      supabase.from("live_poll_sessions").select("*").eq("id", id).single(),
      supabase.from("live_polls").select("*").eq("session_id", id).order("order_index"),
    ]);
    setSession(s);
    setPolls(p ?? []);
  };

  useEffect(() => { load(); }, [id]);

  const activePoll = polls.find((p) => p.id === session?.active_poll_id);
  const activeIdx = activePoll ? polls.indexOf(activePoll) : -1;

  const setActive = async (pollId: string | null) => {
    if (!id) return;
    if (session?.status !== "live") {
      await supabase.from("live_poll_sessions").update({ status: "live", active_poll_id: pollId }).eq("id", id);
    } else {
      await supabase.from("live_poll_sessions").update({ active_poll_id: pollId }).eq("id", id);
    }
    load();
  };

  const closeSession = async () => {
    if (!id) return;
    await supabase.from("live_poll_sessions").update({ status: "closed", active_poll_id: null }).eq("id", id);
    toast.success("Session closed");
    load();
  };

  if (!session) return <div className="p-8 text-muted-foreground">Loading…</div>;

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <Link to="/admin/engagement" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-4">
          <ChevronLeft className="w-4 h-4" /> All sessions
        </Link>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-heading text-3xl font-bold">{session.title}</h1>
            <p className="text-sm text-muted-foreground">Status: <span className="font-semibold">{session.status}</span> · Code: <span className="font-mono">{session.join_code}</span></p>
          </div>
          <div className="flex gap-2">
            <Link to={`/present/${id}`} target="_blank">
              <Button variant="outline" className="gap-1"><ExternalLink className="w-4 h-4" /> Open Presenter View</Button>
            </Link>
            <Button variant="destructive" onClick={closeSession} className="gap-1"><Square className="w-4 h-4" /> End</Button>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4 p-4 rounded-xl bg-card border border-border">
          <Button
            variant="outline"
            disabled={activeIdx <= 0}
            onClick={() => setActive(polls[activeIdx - 1]?.id ?? null)}
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </Button>
          <p className="text-sm text-muted-foreground">
            {activePoll ? `Poll ${activeIdx + 1} of ${polls.length}` : "No poll active"}
          </p>
          <Button
            disabled={activeIdx >= polls.length - 1}
            onClick={() => setActive(polls[activeIdx + 1]?.id ?? polls[0]?.id ?? null)}
            className="bg-amber-500 hover:bg-amber-600 text-black"
          >
            {activeIdx === -1 ? "Start" : "Next"} <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {activePoll ? (
          <LivePollResults
            pollId={activePoll.id}
            question={activePoll.question}
            type={activePoll.type}
            options={activePoll.options}
            correctAnswer={activePoll.correct_answer}
          />
        ) : (
          <div className="text-center py-16 border border-dashed border-border rounded-xl text-muted-foreground">
            Click Start to activate the first poll. Audience will see it live at <span className="font-mono text-amber-400">/poll/{session.join_code}</span>.
          </div>
        )}

        <div className="mt-6 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Jump to poll</p>
          {polls.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setActive(p.id)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                p.id === session.active_poll_id ? "border-amber-500 bg-amber-500/10" : "border-border hover:border-amber-500/40"
              }`}
            >
              <span className="text-xs text-muted-foreground mr-2">{i + 1}.</span>
              <span className="font-medium">{p.question}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EngagementSessionControl;
