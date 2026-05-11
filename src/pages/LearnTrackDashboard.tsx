import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Lock, CheckCircle2, PlayCircle, Award, Loader2, BookOpen, Headphones, HelpCircle } from "lucide-react";
import { toast } from "sonner";

type Module = { type: "audio" | "ebook" | "quiz"; title: string; ref?: string };
type Track = {
  id: string;
  title: string;
  slug: string;
  pillar: string;
  modules: Module[];
  certificate_template: string | null;
};
type Progress = {
  id: string;
  current_module_index: number;
  completed_module_indices: number[];
  completed_at: string | null;
};

const moduleIcon = (type: string) => {
  if (type === "audio") return <Headphones className="h-4 w-4" />;
  if (type === "ebook") return <BookOpen className="h-4 w-4" />;
  return <HelpCircle className="h-4 w-4" />;
};

const LearnTrackDashboard = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [track, setTrack] = useState<Track | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!slug) return;
      const { data: trackData } = await supabase
        .from("learning_tracks")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (!trackData) {
        setLoading(false);
        return;
      }
      setTrack(trackData as unknown as Track);

      const { data: session } = await supabase.auth.getSession();
      if (!session?.session) {
        navigate(`/login?redirect=/learn/${slug}`);
        return;
      }

      let { data: prog } = await supabase
        .from("learning_track_progress")
        .select("*")
        .eq("track_id", trackData.id)
        .eq("user_id", session.session.user.id)
        .maybeSingle();

      if (!prog) {
        // auto-enroll if track is free
        if ((trackData as any).price_cents === 0) {
          const { data: created } = await supabase
            .from("learning_track_progress")
            .insert({ user_id: session.session.user.id, track_id: trackData.id })
            .select("*")
            .single();
          prog = created;
        } else {
          toast.error("You are not enrolled in this track");
          navigate(`/tracks/${slug}`);
          return;
        }
      }
      setProgress(prog as Progress);
      setLoading(false);
    })();
  }, [slug, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-section flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }
  if (!track || !progress) return null;

  const completed = new Set(progress.completed_module_indices);
  const pct = Math.round((completed.size / Math.max(1, track.modules.length)) * 100);
  const isComplete = completed.size === track.modules.length;

  return (
    <div className="min-h-screen bg-dark-section">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div>
          <Link to="/tracks" className="text-sm text-muted-foreground hover:text-foreground">
            ← All tracks
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mt-2">{track.title}</h1>
          <Badge variant="outline" className="mt-2 capitalize">{track.pillar}</Badge>
        </div>

        <Card className="bg-card/50">
          <CardContent className="p-6 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Your progress</span>
              <span className="text-sm font-bold">{pct}%</span>
            </div>
            <Progress value={pct} />
            <p className="text-sm text-muted-foreground">
              {completed.size} of {track.modules.length} modules complete
            </p>
            {!isComplete && (
              <Button
                onClick={() =>
                  navigate(`/learn/${slug}/module/${progress.current_module_index}`)
                }
                size="lg"
                className="w-full sm:w-auto"
              >
                <PlayCircle className="mr-2 h-5 w-5" />
                Continue: Module {progress.current_module_index + 1}
              </Button>
            )}
            {isComplete && track.certificate_template && (
              <Card className="bg-gradient-to-br from-primary/15 to-accent/15 border-primary/40">
                <CardContent className="p-4 flex items-center gap-3">
                  <Award className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-bold text-foreground">You earned the certificate</p>
                    <p className="text-sm text-muted-foreground">Track complete. Share your achievement on LinkedIn.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        <div className="space-y-2">
          {track.modules.map((m, i) => {
            const done = completed.has(i);
            const locked = i > progress.current_module_index && !done;
            return (
              <Card
                key={i}
                className={`bg-card/50 ${locked ? "opacity-50" : "hover:bg-card/80 cursor-pointer"} transition-all`}
                onClick={() => !locked && navigate(`/learn/${slug}/module/${i}`)}
              >
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {moduleIcon(m.type)}
                      <span className="font-medium text-foreground">{m.title}</span>
                    </div>
                    <Badge variant="outline" className="text-xs capitalize mt-1">{m.type}</Badge>
                  </div>
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  ) : locked ? (
                    <Lock className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <PlayCircle className="h-5 w-5 text-primary" />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LearnTrackDashboard;
