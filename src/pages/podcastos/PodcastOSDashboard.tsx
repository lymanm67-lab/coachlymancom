import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Mic, ArrowRight, Clock, Rss, Trash2, Loader2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import StudioShell from "@/components/podcastos/StudioShell";
import PodcastOSGate from "@/pages/podcastos/PodcastOSGate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { usePosBrands, usePosProjects } from "@/hooks/usePodcastOS";
import { usePosAcceptInvites } from "@/hooks/usePosTeam";
import { formatTime, STATUS_COPY } from "@/lib/podcastos";
import { supabase } from "@/integrations/supabase/client";


export default function PodcastOSDashboard() {
  usePosAcceptInvites();
  const { data: projects, isLoading } = usePosProjects();
  const { data: brands } = usePosBrands();

  const { data: legacyEpisodes } = useQuery({
    queryKey: ["podcastos", "legacy-episodes"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("podcast_episodes")
        .select("id, title, slug, status, duration_seconds, episode_number, created_at, audio_url")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });

  const qc = useQueryClient();
  const { toast } = useToast();
  const [deleting, setDeleting] = useState<string | null>(null);

  const removeProject = async (id: string, title: string) => {
    setDeleting(id);
    try {
      const { error } = await supabase.from("pos_projects").delete().eq("id", id);
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["pos-projects"] });
      toast({ title: "Episode deleted", description: `${title} was removed.` });
    } catch (e) {
      toast({
        title: "Could not delete episode",
        description: (e as Error).message,
        variant: "destructive",
      });
    } finally {
      setDeleting(null);
    }
  };




  return (
    <PodcastOSGate>
      <Helmet>
        <title>PodcastOS Studio | Episode workspace</title>
        <meta
          name="description"
          content="Upload an episode, transcribe it, edit by transcript, and generate show notes, chapters, and clips in one workspace."
        />
      </Helmet>
      <StudioShell>
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-heading-lg">Episodes</h1>
            <p className="text-muted-foreground">
              Upload a recording, edit it by reading the transcript, then let the AI producer write everything around it.
            </p>
          </div>
          <Button asChild>
            <Link to="/podcastos/record">Enter studio to record</Link>
          </Button>
        </div>

        <Card className="mb-8 border-primary/40">
          <CardContent className="flex flex-wrap items-center gap-4 py-4">
            <p className="text-sm">
              New to a live session? Run the mock studio soundcheck first to test your mic, camera, and screen share.
            </p>
            <Button size="sm" variant="outline" asChild className="ml-auto">
              <Link to="/podcastos/record">Run soundcheck</Link>
            </Button>
          </CardContent>
        </Card>


        {!brands?.length && (
          <Card className="mb-6 border-primary/40">
            <CardContent className="flex flex-wrap items-center gap-4 py-4">
              <p className="text-sm">
                Set up a brand profile first so every draft sounds like your show.
              </p>
              <Button size="sm" variant="outline" asChild className="ml-auto">
                <Link to="/podcastos/brands">Create brand profile</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-32" />)}
          </div>
        ) : projects?.length ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <Card key={p.id} className="transition-shadow hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base leading-snug">{p.title}</CardTitle>
                    <Badge variant={p.status === "failed" ? "destructive" : "secondary"}>
                      {STATUS_COPY[p.transcript_status] ?? p.transcript_status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {p.duration ? formatTime(p.duration) : "Unknown length"}
                    </span>
                    <span>{new Date(p.created_at).toLocaleDateString()}</span>
                  </p>
                  {p.guest_name && <p className="text-sm">Guest: {p.guest_name}</p>}
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <Link to={`/podcastos/project/${p.id}`}>
                        Open workspace <ArrowRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          disabled={deleting === p.id}
                          aria-label={`Delete ${p.title}`}
                        >
                          {deleting === p.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this episode?</AlertDialogTitle>
                          <AlertDialogDescription>
                            {p.title} will be removed along with its transcript, generated content, and exports. This
                            cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Keep episode</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            onClick={() => void removeProject(p.id, p.title)}
                          >
                            Delete episode
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>

                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <Mic className="h-10 w-10 text-primary" />
              <div>
                <p className="font-medium">No episodes yet</p>
                <p className="text-sm text-muted-foreground">Upload your first recording to get started.</p>
              </div>
              <Button asChild>
                <Link to="/podcastos/new">New episode</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {!!legacyEpisodes?.length && (
          <section className="mt-10">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-heading-sm flex items-center gap-2">
                  <Rss className="h-4 w-4 text-primary" /> Published episodes
                </h2>
                <p className="text-sm text-muted-foreground">
                  Episodes live on your podcast feed. Edit them under Shows and RSS.
                </p>
              </div>
              <Button size="sm" variant="outline" asChild>
                <Link to="/podcastos/shows">Shows and RSS</Link>
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {legacyEpisodes.map((ep) => (
                <Card key={ep.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base leading-snug">
                        {ep.episode_number ? `Ep ${ep.episode_number}. ` : ""}{ep.title}
                      </CardTitle>
                      <Badge variant={ep.status === "published" ? "default" : "secondary"}>{ep.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {ep.duration_seconds ? formatTime(ep.duration_seconds) : "Unknown length"}
                      </span>
                      <span>{new Date(ep.created_at).toLocaleDateString()}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" asChild>
                        <Link to="/podcastos/shows">
                          Manage <ArrowRight className="ml-1 h-4 w-4" />
                        </Link>
                      </Button>
                      {ep.audio_url && (
                        <Button size="sm" variant="ghost" asChild>
                          <a href={ep.audio_url} target="_blank" rel="noreferrer">Listen</a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}
      </StudioShell>
    </PodcastOSGate>
  );
}
