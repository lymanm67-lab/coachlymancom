import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface PollVote {
  id: string;
  poll_id: string;
  answer: any;
  created_at: string;
}

export function useLivePollVotes(pollId: string | null | undefined) {
  const [votes, setVotes] = useState<PollVote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!pollId) {
      setVotes([]);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    supabase
      .from("live_poll_votes")
      .select("id, poll_id, answer, created_at")
      .eq("poll_id", pollId)
      .then(({ data }) => {
        if (active && data) setVotes(data as PollVote[]);
        if (active) setLoading(false);
      });

    const channel = supabase
      .channel(`votes-${pollId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "live_poll_votes", filter: `poll_id=eq.${pollId}` },
        (payload) => {
          setVotes((prev) => {
            if (payload.eventType === "INSERT") return [...prev, payload.new as PollVote];
            if (payload.eventType === "UPDATE") {
              return prev.map((v) => (v.id === (payload.new as PollVote).id ? (payload.new as PollVote) : v));
            }
            if (payload.eventType === "DELETE") return prev.filter((v) => v.id !== (payload.old as PollVote).id);
            return prev;
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [pollId]);

  return { votes, loading };
}
