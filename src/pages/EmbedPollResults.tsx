import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import LivePollResults from "@/components/engagement/LivePollResults";

const EmbedPollResults = () => {
  const { pollId } = useParams<{ pollId: string }>();
  const [poll, setPoll] = useState<any>(null);

  useEffect(() => {
    if (!pollId) return;
    supabase.from("live_polls").select("*").eq("id", pollId).single().then(({ data }) => setPoll(data));
  }, [pollId]);

  if (!poll) return <div className="min-h-screen bg-[#0A1228] text-muted-foreground flex items-center justify-center">Loading…</div>;

  return (
    <div className="min-h-screen bg-[#0A1228] p-4 flex items-center justify-center">
      <div className="w-full max-w-3xl">
        <LivePollResults
          pollId={poll.id}
          question={poll.question}
          type={poll.type}
          options={poll.options ?? []}
          correctAnswer={poll.correct_answer}
        />
      </div>
    </div>
  );
};

export default EmbedPollResults;
