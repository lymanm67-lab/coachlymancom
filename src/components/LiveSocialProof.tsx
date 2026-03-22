import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { MapPin, Calendar, ShieldCheck, BookOpen, Users } from "lucide-react";

interface ProofEvent {
  type: "strategy_call" | "scorecard" | "subscriber" | "funnel";
  name: string;
  location: string;
  timeAgo: string;
  action: string;
}

const LOCATIONS = [
  "Ohio", "Georgia", "Texas", "Michigan", "California", "North Carolina",
  "Florida", "Illinois", "New York", "Virginia", "Pennsylvania", "Maryland",
];

function randomLocation() {
  return LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
}

function timeAgo(date: string): string {
  const mins = Math.round((Date.now() - new Date(date).getTime()) / 60000);
  if (mins < 2) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return `${days}d ago`;
}

function anonymize(name: string): string {
  if (!name) return "Someone";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return `${parts[0]} ${parts[1][0]}.`;
  return parts[0];
}

const ICON_MAP = {
  strategy_call: ShieldCheck,
  scorecard: ShieldCheck,
  subscriber: BookOpen,
  funnel: Users,
};

const ACTION_MAP = {
  strategy_call: "booked a strategy call",
  scorecard: "completed the compliance scorecard",
  subscriber: "joined the newsletter",
  funnel: "downloaded the free guide",
};

/**
 * LiveSocialProof — Fetches real activity and shows rotating toast notifications.
 * Renders nothing visible; it's a side-effect component.
 */
export default function LiveSocialProof() {
  const [events, setEvents] = useState<ProofEvent[]>([]);
  const indexRef = useRef(0);
  const shownRef = useRef(false);

  // Fetch real data on mount
  useEffect(() => {
    async function fetchActivity() {
      const [appsRes, scoresRes, subsRes] = await Promise.all([
        supabase
          .from("consulting_applications")
          .select("name, created_at")
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("compliance_scorecard_results")
          .select("name, created_at")
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("email_subscribers")
          .select("name, created_at")
          .order("created_at", { ascending: false })
          .limit(10),
      ]);

      const proofEvents: ProofEvent[] = [];

      (appsRes.data || []).forEach((a) => {
        proofEvents.push({
          type: "strategy_call",
          name: anonymize(a.name),
          location: randomLocation(),
          timeAgo: timeAgo(a.created_at),
          action: ACTION_MAP.strategy_call,
        });
      });

      (scoresRes.data || []).forEach((s) => {
        proofEvents.push({
          type: "scorecard",
          name: anonymize(s.name),
          location: randomLocation(),
          timeAgo: timeAgo(s.created_at),
          action: ACTION_MAP.scorecard,
        });
      });

      (subsRes.data || []).forEach((s) => {
        proofEvents.push({
          type: "subscriber",
          name: anonymize(s.name || "Someone"),
          location: randomLocation(),
          timeAgo: timeAgo(s.created_at),
          action: ACTION_MAP.subscriber,
        });
      });

      // Shuffle
      for (let i = proofEvents.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [proofEvents[i], proofEvents[j]] = [proofEvents[j], proofEvents[i]];
      }

      setEvents(proofEvents);
    }

    fetchActivity();
  }, []);

  // Show rotating toasts: 45-60s initial delay, max 3 over 3 minutes, then stop
  useEffect(() => {
    if (events.length === 0) return;

    const showCountRef = { current: 0 };
    const MAX_SHOWS = 3;
    const timers: ReturnType<typeof setTimeout>[] = [];

    function showNext() {
      if (showCountRef.current >= MAX_SHOWS) return;
      showCountRef.current++;

      const evt = events[indexRef.current % events.length];
      indexRef.current++;

      const Icon = ICON_MAP[evt.type];

      toast(
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-accent/15 flex items-center justify-center shrink-0 mt-0.5">
            <Icon className="w-4 h-4 text-accent" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {evt.name} from {evt.location}
            </p>
            <p className="text-xs text-muted-foreground">
              {evt.action}
            </p>
            <p className="text-[10px] text-muted-foreground/60 flex items-center gap-1 mt-0.5">
              <MapPin className="w-2.5 h-2.5" /> {evt.timeAgo}
            </p>
          </div>
        </div>,
        {
          duration: 5000,
          position: "bottom-left",
          className: "!bg-card !border-border/60 !shadow-lg",
        }
      );
    }

    // Initial delay: random 45-60 seconds
    const initialDelay = 45000 + Math.random() * 15000;
    timers.push(setTimeout(() => {
      showNext();
      // Second toast ~60s after first
      timers.push(setTimeout(() => showNext(), 60000));
      // Third toast ~60s after second
      timers.push(setTimeout(() => showNext(), 120000));
    }, initialDelay));

    // Also show on exit intent (mouseleave)
    const handleExit = (e: MouseEvent) => {
      if (e.clientY <= 5 && showCountRef.current < MAX_SHOWS) {
        showNext();
      }
    };
    document.addEventListener("mouseleave", handleExit);

    return () => {
      timers.forEach(clearTimeout);
      document.removeEventListener("mouseleave", handleExit);
    };
  }, [events]);

  return null;
}
