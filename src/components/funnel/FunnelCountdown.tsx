import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

interface FunnelCountdownProps {
  minutes: number;
  onExpire?: () => void;
}

const FunnelCountdown = ({ minutes, onExpire }: FunnelCountdownProps) => {
  const storageKey = `funnel_otm_expiry_${window.location.pathname}`;
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const stored = sessionStorage.getItem(storageKey);
    if (stored) {
      const diff = Math.floor((parseInt(stored) - Date.now()) / 1000);
      // If expired, reset with fresh timer
      if (diff <= 0) {
        const expiry = Date.now() + minutes * 60 * 1000;
        sessionStorage.setItem(storageKey, expiry.toString());
        return minutes * 60;
      }
      return diff;
    }
    const expiry = Date.now() + minutes * 60 * 1000;
    sessionStorage.setItem(storageKey, expiry.toString());
    return minutes * 60;
  });

  useEffect(() => {
    if (secondsLeft <= 0) {
      onExpire?.();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onExpire?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, onExpire]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  if (secondsLeft <= 0) return null;

  return (
    <div className="flex items-center justify-center gap-3 bg-destructive/10 border border-destructive/30 rounded-lg px-6 py-3">
      <Clock className="w-5 h-5 text-destructive animate-pulse" />
      <span className="text-sm font-body text-muted-foreground">This offer expires in</span>
      <div className="flex gap-1">
        <span className="font-heading text-2xl font-bold text-destructive tabular-nums">
          {String(mins).padStart(2, "0")}
        </span>
        <span className="font-heading text-2xl font-bold text-destructive animate-pulse">:</span>
        <span className="font-heading text-2xl font-bold text-destructive tabular-nums">
          {String(secs).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
};

export default FunnelCountdown;
