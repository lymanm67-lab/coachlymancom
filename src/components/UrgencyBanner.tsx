import { useState, useEffect } from "react";
import { Clock, Users, Flame } from "lucide-react";

interface UrgencyBannerProps {
  /** Target date for countdown. If omitted, shows a rolling 72h timer */
  targetDate?: Date;
  /** Limited spots messaging */
  spotsLeft?: number;
  totalSpots?: number;
  /** Compact inline mode */
  inline?: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");

const UrgencyBanner = ({
  targetDate,
  spotsLeft = 7,
  totalSpots = 25,
  inline = false,
}: UrgencyBannerProps) => {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    const target = targetDate || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const tick = () => {
      const diff = Math.max(0, target.getTime() - Date.now());
      setTimeLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  const spotsPercent = Math.round(((totalSpots - spotsLeft) / totalSpots) * 100);

  if (inline) {
    return (
      <div className="flex flex-wrap items-center gap-3 text-sm font-body">
        <span className="inline-flex items-center gap-1.5 text-destructive font-semibold">
          <Flame className="w-4 h-4" />
          {spotsLeft} spots left
        </span>
        <span className="text-muted-foreground">·</span>
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <Clock className="w-3.5 h-3.5" />
          {timeLeft.d > 0 && `${timeLeft.d}d `}{pad(timeLeft.h)}:{pad(timeLeft.m)}:{pad(timeLeft.s)}
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-destructive/25 bg-card/95 backdrop-blur-sm p-3 sm:p-4 space-y-2.5 sm:space-y-3">
      {/* Countdown */}
      <div className="flex items-start sm:items-center gap-2.5 sm:gap-3">
        <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-destructive shrink-0" />
        <div>
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-destructive font-body">Offer ends in</p>
          <p className="font-heading text-xl sm:text-2xl font-bold text-foreground tabular-nums leading-none mt-1">
            {timeLeft.d > 0 && <span>{timeLeft.d}<span className="text-xs sm:text-sm text-muted-foreground">d </span></span>}
            {pad(timeLeft.h)}<span className="text-xs sm:text-sm text-muted-foreground">h </span>
            {pad(timeLeft.m)}<span className="text-xs sm:text-sm text-muted-foreground">m </span>
            {pad(timeLeft.s)}<span className="text-xs sm:text-sm text-muted-foreground">s</span>
          </p>
        </div>
      </div>

      {/* Spots bar */}
      <div className="space-y-1.5 pt-0.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm font-body">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <Users className="w-4 h-4 text-destructive" />
            Only {spotsLeft} of {totalSpots} spots remaining
          </span>
          <span className="text-xs sm:text-sm text-muted-foreground">{spotsPercent}% claimed</span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-destructive to-destructive/70 transition-all duration-500"
            style={{ width: `${spotsPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default UrgencyBanner;
