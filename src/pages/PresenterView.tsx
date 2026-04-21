import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import LivePollResults from "@/components/engagement/LivePollResults";
import { QRCodeCanvas } from "qrcode.react";
import { getAudienceUrl } from "@/lib/livePoll";

const PresenterView = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [session, setSession] = useState<any>(null);
  const [polls, setPolls] = useState<any[]>([]);

  useEffect(() => {
    if (!sessionId) return;
    const load = async () => {
      const [{ data: s }, { data: p }] = await Promise.all([
        supabase.from("live_poll_sessions").select("*").eq("id", sessionId).single(),
        supabase.from("live_polls").select("*").eq("session_id", sessionId).order("order_index"),
      ]);
      setSession(s);
      setPolls(p ?? []);
    };
    load();

    const ch = supabase
      .channel(`session-${sessionId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "live_poll_sessions", filter: `id=eq.${sessionId}` },
        (payload) => setSession(payload.new))
      .subscribe();

    return () => { supabase.removeChannel(ch); };
  }, [sessionId]);

  if (!session) return <div className="min-h-screen bg-[hsl(225_30%_8%)] text-white flex items-center justify-center">Loading…</div>;

  const activePoll = polls.find((p) => p.id === session.active_poll_id);
  const audienceUrl = getAudienceUrl(session.join_code);

  return (
    <div className="min-h-screen bg-[hsl(225_30%_8%)] text-white p-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-start justify-between mb-12">
          <div>
            <h1 className="font-heading text-5xl font-bold mb-2">{session.title}</h1>
            <p className="text-white/60">Live audience polling</p>
          </div>
          <div className="bg-white p-4 rounded-2xl text-center">
            <QRCodeCanvas value={audienceUrl} size={160} />
            <p className="font-mono text-3xl font-bold text-black mt-2">{session.join_code}</p>
            <p className="text-xs text-black/60 mt-1">{audienceUrl.replace(/^https?:\/\//, "")}</p>
          </div>
        </div>

        {activePoll ? (
          <div className="bg-white/5 rounded-2xl p-8 backdrop-blur">
            <LivePollResults
              pollId={activePoll.id}
              question={activePoll.question}
              type={activePoll.type}
              options={activePoll.options}
              correctAnswer={activePoll.correct_answer}
            />
          </div>
        ) : (
          <div className="text-center py-32">
            <p className="text-3xl font-heading font-bold mb-3">Scan to join</p>
            <p className="text-white/60 text-lg">The presenter will start polls shortly.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PresenterView;
