import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Eye, Users, MousePointerClick, Clock } from "lucide-react";
import QuickSendActivity from "./QuickSendActivity";

interface Props {
  videoId: string | null;
  videoTitle?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Stats {
  totalViews: number;
  uniqueViewers: number;
  avgWatchedPct: number;
  completions: number;
  ctaClicks: number;
  totalWatchSec: number;
}

const QuickSendVideoAnalytics = ({ videoId, videoTitle, open, onOpenChange }: Props) => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !videoId) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("quick_send_views")
        .select("viewer_token, watched_pct, watch_seconds, cta_clicked")
        .eq("video_id", videoId);
      if (cancelled) return;
      const rows = (data as any[]) ?? [];
      const totalViews = rows.length;
      const unique = new Set(rows.map((r) => r.viewer_token)).size;
      const avg = totalViews ? rows.reduce((a, r) => a + Number(r.watched_pct ?? 0), 0) / totalViews : 0;
      const comp = rows.filter((r) => Number(r.watched_pct ?? 0) >= 90).length;
      const cta = rows.filter((r) => r.cta_clicked).length;
      const totalSec = rows.reduce((a, r) => a + Number(r.watch_seconds ?? 0), 0);
      setStats({
        totalViews,
        uniqueViewers: unique,
        avgWatchedPct: avg,
        completions: comp,
        ctaClicks: cta,
        totalWatchSec: totalSec,
      });
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [open, videoId]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="truncate">Analytics · {videoTitle || "Video"}</DialogTitle>
        </DialogHeader>

        {loading || !stats ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <StatCard icon={<Eye className="w-4 h-4" />} label="Total views" value={stats.totalViews} />
              <StatCard icon={<Users className="w-4 h-4" />} label="Unique viewers" value={stats.uniqueViewers} />
              <StatCard icon={<Clock className="w-4 h-4" />} label="Avg. watched" value={`${Math.round(stats.avgWatchedPct)}%`} />
              <StatCard icon={<Eye className="w-4 h-4" />} label="Completions (90%+)" value={stats.completions} />
              <StatCard icon={<MousePointerClick className="w-4 h-4" />} label="CTA clicks" value={stats.ctaClicks} />
              <StatCard icon={<Clock className="w-4 h-4" />} label="Watch time" value={fmtSec(stats.totalWatchSec)} />
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold mt-6 mb-2">Per-viewer activity</p>
              <QuickSendActivity videoId={videoId ?? undefined} limit={50} />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

const StatCard = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) => (
  <div className="rounded-lg border border-border bg-card p-3">
    <div className="flex items-center gap-2 text-xs text-muted-foreground">{icon}<span>{label}</span></div>
    <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>
  </div>
);

const fmtSec = (s: number) => {
  if (s < 60) return `${Math.round(s)}s`;
  const m = Math.floor(s / 60);
  const r = Math.round(s % 60);
  if (m < 60) return `${m}m ${r}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
};

export default QuickSendVideoAnalytics;
