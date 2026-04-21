import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Star, Check } from "lucide-react";
import { getParticipantId } from "@/lib/livePoll";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const AudiencePollView = () => {
  const { joinCode } = useParams<{ joinCode: string }>();
  const [session, setSession] = useState<any>(null);
  const [activePoll, setActivePoll] = useState<any>(null);
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const participantId = useMemo(() => getParticipantId(), []);

  useEffect(() => {
    if (!joinCode) return;

    const load = async () => {
      const { data: s } = await supabase
        .from("live_poll_sessions")
        .select("*")
        .eq("join_code", joinCode.toUpperCase())
        .eq("status", "live")
        .maybeSingle();
      setSession(s);
      if (s?.active_poll_id) {
        const { data: p } = await supabase.from("live_polls").select("*").eq("id", s.active_poll_id).single();
        setActivePoll(p);
      } else {
        setActivePoll(null);
      }
    };
    load();

    const ch = supabase
      .channel(`audience-${joinCode}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "live_poll_sessions" }, () => load())
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "live_polls" }, () => load())
      .subscribe();

    return () => { supabase.removeChannel(ch); };
  }, [joinCode]);

  const submit = async (answer: any) => {
    if (!activePoll || !session) return;
    const { error } = await supabase.functions.invoke("live-poll-vote", {
      body: { join_code: session.join_code, poll_id: activePoll.id, participant_id: participantId, answer },
    });
    if (error) return toast.error(error.message);
    setSubmitted((s) => ({ ...s, [activePoll.id]: true }));
    toast.success("Submitted!");
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-[hsl(225_30%_8%)] text-white flex flex-col items-center justify-center p-6 text-center">
        <p className="text-2xl font-heading font-bold mb-2">Session not found</p>
        <p className="text-white/60">Code <span className="font-mono">{joinCode}</span> isn't live right now.</p>
      </div>
    );
  }

  if (!activePoll) {
    return (
      <div className="min-h-screen bg-[hsl(225_30%_8%)] text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="animate-pulse mb-4 w-3 h-3 rounded-full bg-amber-400" />
        <p className="text-2xl font-heading font-bold mb-1">{session.title}</p>
        <p className="text-white/60">Waiting for the presenter to start a poll…</p>
      </div>
    );
  }

  const isDone = submitted[activePoll.id];

  return (
    <div className="min-h-screen bg-[hsl(225_30%_8%)] text-white p-6">
      <div className="max-w-md mx-auto pt-8">
        <p className="text-xs uppercase tracking-wider text-amber-400 mb-2">{session.title}</p>
        <h1 className="text-2xl font-heading font-bold mb-6">{activePoll.question}</h1>

        {isDone ? (
          <div className="text-center py-12">
            <Check className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
            <p className="font-heading text-xl font-bold">Response received</p>
            <p className="text-white/60 text-sm mt-1">Waiting for the next poll…</p>
          </div>
        ) : (
          <PollInput poll={activePoll} onSubmit={submit} />
        )}
      </div>
    </div>
  );
};

const PollInput = ({ poll, onSubmit }: { poll: any; onSubmit: (a: any) => void }) => {
  const [text, setText] = useState("");
  const [rating, setRating] = useState(0);
  const [ranking, setRanking] = useState<string[]>([]);

  if (poll.type === "mc" || poll.type === "quiz") {
    return (
      <div className="space-y-2">
        {poll.options.map((opt: any) => (
          <button
            key={opt.id}
            onClick={() => onSubmit(opt.id)}
            className="w-full text-left p-4 rounded-xl bg-white/10 hover:bg-amber-500 hover:text-black transition-colors font-medium"
          >
            {opt.label}
          </button>
        ))}
      </div>
    );
  }

  if (poll.type === "wordcloud" || poll.type === "text") {
    const isWord = poll.type === "wordcloud";
    return (
      <div className="space-y-3">
        {isWord ? (
          <Input
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 30))}
            placeholder="One word…"
            className="bg-white/10 border-white/20 text-white text-lg h-14"
          />
        ) : (
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 280))}
            placeholder="Your response…"
            rows={4}
            className="bg-white/10 border-white/20 text-white"
          />
        )}
        <Button
          onClick={() => text.trim() && onSubmit(text.trim())}
          disabled={!text.trim()}
          className="w-full h-12 bg-amber-500 hover:bg-amber-600 text-black font-bold"
        >
          Submit
        </Button>
      </div>
    );
  }

  if (poll.type === "rating") {
    return (
      <div className="text-center space-y-6">
        <div className="flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setRating(n)}>
              <Star className={cn("w-12 h-12", n <= rating ? "fill-amber-400 text-amber-400" : "text-white/30")} />
            </button>
          ))}
        </div>
        <Button
          disabled={!rating}
          onClick={() => onSubmit(rating)}
          className="w-full h-12 bg-amber-500 hover:bg-amber-600 text-black font-bold"
        >
          Submit
        </Button>
      </div>
    );
  }

  if (poll.type === "ranking") {
    const remaining = poll.options.filter((o: any) => !ranking.includes(o.id));
    return (
      <div className="space-y-3">
        <p className="text-sm text-white/60">Tap in order from best to worst:</p>
        {ranking.length > 0 && (
          <ol className="space-y-2">
            {ranking.map((id, i) => {
              const o = poll.options.find((x: any) => x.id === id);
              return (
                <li key={id} className="p-3 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center gap-2">
                  <span className="font-bold text-amber-400">{i + 1}.</span> {o?.label}
                </li>
              );
            })}
          </ol>
        )}
        <div className="space-y-2">
          {remaining.map((opt: any) => (
            <button
              key={opt.id}
              onClick={() => setRanking([...ranking, opt.id])}
              className="w-full text-left p-3 rounded-lg bg-white/10 hover:bg-white/20"
            >
              {opt.label}
            </button>
          ))}
        </div>
        {ranking.length === poll.options.length && (
          <Button onClick={() => onSubmit(ranking)} className="w-full h-12 bg-amber-500 hover:bg-amber-600 text-black font-bold">
            Submit Ranking
          </Button>
        )}
      </div>
    );
  }

  return null;
};

export default AudiencePollView;
