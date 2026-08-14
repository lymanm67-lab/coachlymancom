import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { BarChart3, Clock, FileAudio, Mic, Sparkles } from "lucide-react";
import StudioShell from "@/components/podcastos/StudioShell";
import PodcastOSGate from "@/pages/podcastos/PodcastOSGate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { CONTENT_KINDS, formatTime, STATUS_COPY } from "@/lib/podcastos";

interface StudioStats {
  projects: number;
  byStatus: Record<string, number>;
  totalSeconds: number;
  keptSeconds: number;
  segments: number;
  removedSegments: number;
  speakers: number;
  exports: number;
  contentByKind: Record<string, number>;
  publishedEpisodes: number;
  recent: { id: string; title: string; created_at: string; transcript_status: string; duration: number | null }[];
}

function useStudioStats() {
  return useQuery({
    queryKey: ["pos-analytics"],
    queryFn: async (): Promise<StudioStats> => {
      const [projects, segments, speakers, exports, content, episodes] = await Promise.all([
        supabase.from("pos_projects").select("id,title,created_at,transcript_status,duration").order("created_at", { ascending: false }),
        supabase.from("pos_transcript_segments").select("start_time,end_time,removed"),
        supabase.from("pos_speakers").select("id"),
        supabase.from("pos_exports").select("id"),
        supabase.from("pos_generated_content").select("content_type"),
        supabase.from("podcast_episodes").select("id").eq("status", "published"),
      ]);

      const rows = projects.data ?? [];
      const byStatus: Record<string, number> = {};
      for (const r of rows) byStatus[r.transcript_status] = (byStatus[r.transcript_status] ?? 0) + 1;

      let segSeconds = 0;
      let keptSeconds = 0;
      let removed = 0;
      for (const s of segments.data ?? []) {
        const len = Number(s.end_time) - Number(s.start_time);
        segSeconds += len;
        if (s.removed) removed += 1;
        else keptSeconds += len;
      }

      const contentByKind: Record<string, number> = {};
      for (const c of content.data ?? []) contentByKind[c.content_type] = (contentByKind[c.content_type] ?? 0) + 1;

      const totalSeconds = rows.reduce((n, r) => n + Number(r.duration ?? 0), 0) || segSeconds;

      return {
        projects: rows.length,
        byStatus,
        totalSeconds,
        keptSeconds,
        segments: (segments.data ?? []).length,
        removedSegments: removed,
        speakers: (speakers.data ?? []).length,
        exports: (exports.data ?? []).length,
        contentByKind,
        publishedEpisodes: (episodes.data ?? []).length,
        recent: rows.slice(0, 8),
      };
    },
  });
}

function Stat({ icon: Icon, label, value, hint }: { icon: typeof Mic; label: string; value: string; hint?: string }) {
  return (
    <Card>
      <CardContent className="py-5">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Icon className="h-4 w-4 text-primary" />
          {label}
        </div>
        <p className="mt-2 font-heading text-heading">{value}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
}

export default function PodcastOSAnalytics() {
  const { data, isLoading } = useStudioStats();

  return (
    <PodcastOSGate>
      <Helmet>
        <title>Studio analytics | PodcastOS Studio</title>
        <meta name="description" content="Production stats for your podcast studio: episodes, transcript minutes, content packs, and exports." />
      </Helmet>
      <StudioShell>
        <h1 className="mb-6 flex items-center gap-2 font-heading text-heading-lg">
          <BarChart3 className="h-6 w-6 text-primary" />
          Studio analytics
        </h1>

        {isLoading || !data ? (
          <Skeleton className="h-64" />
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat icon={Mic} label="Episodes in studio" value={String(data.projects)} hint={`${data.publishedEpisodes} published to the feed`} />
              <Stat icon={Clock} label="Recording time" value={formatTime(data.totalSeconds)} hint={`${formatTime(data.keptSeconds)} kept after edits`} />
              <Stat icon={Sparkles} label="Content pieces generated" value={String(Object.values(data.contentByKind).reduce((a, b) => a + b, 0))} />
              <Stat icon={FileAudio} label="Renders and exports" value={String(data.exports)} />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Transcript work</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Transcript lines</span><span>{data.segments}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Lines removed by editing</span><span>{data.removedSegments}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Speakers detected</span><span>{data.speakers}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Time cut</span><span>{formatTime(Math.max(0, data.totalSeconds - data.keptSeconds))}</span></div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Producer output by type</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {CONTENT_KINDS.map((k) => (
                    <Badge key={k.kind} variant={data.contentByKind[k.kind] ? "secondary" : "outline"}>
                      {k.label}: {data.contentByKind[k.kind] ?? 0}
                    </Badge>
                  ))}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Recent episodes</CardTitle>
              </CardHeader>
              <CardContent className="divide-y">
                {data.recent.length === 0 && <p className="py-4 text-sm text-muted-foreground">No episodes yet.</p>}
                {data.recent.map((r) => (
                  <Link
                    key={r.id}
                    to={`/podcastos/project/${r.id}`}
                    className="flex items-center justify-between gap-3 py-3 text-sm hover:text-primary"
                  >
                    <span className="min-w-0 truncate">{r.title}</span>
                    <span className="flex shrink-0 items-center gap-3 text-muted-foreground">
                      {r.duration ? formatTime(r.duration) : ""}
                      <Badge variant="outline">{STATUS_COPY[r.transcript_status] ?? r.transcript_status}</Badge>
                    </span>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>
        )}
      </StudioShell>
    </PodcastOSGate>
  );
}
