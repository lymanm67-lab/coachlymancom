import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Eye, MousePointerClick, Mail } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ViewRow {
  id: string;
  video_id: string;
  email_hint: string | null;
  watch_seconds: number;
  watched_pct: number;
  cta_clicked: boolean;
  country: string | null;
  viewed_at: string;
  updated_at: string;
  video?: { slug: string; title: string };
}

interface Props {
  /** Filter timeline to a specific recipient email (CRM contact) */
  email?: string;
  /** Or filter to a specific video */
  videoId?: string;
  limit?: number;
}

const QuickSendActivity = ({ email, videoId, limit = 25 }: Props) => {
  const [rows, setRows] = useState<ViewRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      let q = supabase
        .from("quick_send_views")
        .select("id, video_id, email_hint, watch_seconds, watched_pct, cta_clicked, country, viewed_at, updated_at, video:quick_send_videos(slug, title)")
        .order("updated_at", { ascending: false })
        .limit(limit);
      if (email) q = q.eq("email_hint", email);
      if (videoId) q = q.eq("video_id", videoId);
      const { data } = await q;
      if (!cancelled) {
        setRows((data as any[]) ?? []);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [email, videoId, limit]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="text-sm text-muted-foreground py-6 text-center border border-dashed border-border rounded-lg">
        No Quick Send video activity yet.
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.id} className="rounded-lg border border-border bg-card p-3 flex items-start gap-3">
          <div className={`mt-1 rounded-full p-2 ${r.cta_clicked ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"}`}>
            {r.cta_clicked ? <MousePointerClick className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold truncate">
                {r.cta_clicked ? "Clicked CTA on" : "Watched"}{" "}
                <a href={`/v/${r.video?.slug}`} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                  {r.video?.title || "Quick Send video"}
                </a>
              </p>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {formatDistanceToNow(new Date(r.updated_at), { addSuffix: true })}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mt-1">
              <span>{Math.round(r.watched_pct)}% watched · {r.watch_seconds}s</span>
              {r.country && <span>· {r.country}</span>}
              {r.email_hint && (
                <span className="inline-flex items-center gap-1">
                  · <Mail className="w-3 h-3" /> {r.email_hint}
                </span>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default QuickSendActivity;
