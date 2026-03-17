import { useState, useEffect } from "react";
import { Clock, Flame, Users, AlertTriangle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface FunnelScarcityTimerProps {
  /** Minutes for the countdown (stored in sessionStorage for persistence) */
  minutes?: number;
  /** Limited spots messaging */
  spotsLeft?: number;
  totalSpots?: number;
  /** Text displayed alongside timer */
  message?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

const FunnelScarcityTimer = ({
  minutes = 30,
  spotsLeft = 5,
  totalSpots = 20,
  message = "Special pricing expires soon",
}: FunnelScarcityTimerProps) => {
  const storageKey = `funnel_scarcity_expiry_${window.location.pathname}`;
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const stored = sessionStorage.getItem(storageKey);
    if (stored) {
      const remaining = Math.max(0, Math.floor((parseInt(stored) - Date.now()) / 1000));
      // If expired, reset with fresh timer
      if (remaining <= 0) {
        const expiry = Date.now() + minutes * 60 * 1000;
        sessionStorage.setItem(storageKey, String(expiry));
        return minutes * 60;
      }
      return remaining;
    }
    const expiry = Date.now() + minutes * 60 * 1000;
    sessionStorage.setItem(storageKey, String(expiry));
    return minutes * 60;
  });

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) { clearInterval(timer); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const m = Math.floor(secondsLeft / 60);
  const s = secondsLeft % 60;
  const pct = Math.max(0, (secondsLeft / (minutes * 60)) * 100);
  const spotsPct = (spotsLeft / totalSpots) * 100;
  const isUrgent = secondsLeft < 300; // under 5 min

  if (secondsLeft <= 0) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-center">
        <p className="text-sm font-semibold text-destructive flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4" /> This offer has expired
        </p>
      </div>
    );
  }

  return (
    <div className={`rounded-xl border p-4 space-y-3 transition-colors ${
      isUrgent ? "border-destructive/40 bg-destructive/5 animate-pulse" : "border-amber-500/30 bg-amber-500/5"
    }`}>
      {/* Timer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className={`w-4 h-4 ${isUrgent ? "text-destructive" : "text-amber-600"}`} />
          <span className="text-xs font-semibold text-foreground">{message}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Flame className={`w-4 h-4 ${isUrgent ? "text-destructive" : "text-amber-500"}`} />
          <span className={`font-mono text-lg font-bold ${isUrgent ? "text-destructive" : "text-foreground"}`}>
            {pad(m)}:{pad(s)}
          </span>
        </div>
      </div>
      <Progress value={pct} className="h-1.5" />

      {/* Spots */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            <strong className={spotsLeft <= 3 ? "text-destructive" : "text-foreground"}>{spotsLeft}</strong> of {totalSpots} spots remaining
          </span>
        </div>
        <div className="w-20">
          <Progress value={spotsPct} className="h-1" />
        </div>
      </div>
    </div>
  );
};

export default FunnelScarcityTimer;
