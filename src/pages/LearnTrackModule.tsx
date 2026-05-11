import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Module = { type: "audio" | "ebook" | "quiz"; title: string; ref?: string; content?: string };
type Track = {
  id: string;
  title: string;
  slug: string;
  modules: Module[];
};

const LearnTrackModule = () => {
  const { slug, index } = useParams();
  const navigate = useNavigate();
  const [track, setTrack] = useState<Track | null>(null);
  const [progressId, setProgressId] = useState<string | null>(null);
  const [completed, setCompleted] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const i = parseInt(index || "0", 10);

  useEffect(() => {
    (async () => {
      if (!slug) return;
      const { data: t } = await supabase
        .from("learning_tracks")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (!t) { setLoading(false); return; }
      setTrack(t as unknown as Track);

      const { data: session } = await supabase.auth.getSession();
      if (!session?.session) {
        navigate(`/login?redirect=/learn/${slug}/module/${i}`);
        return;
      }
      const { data: p } = await supabase
        .from("learning_track_progress")
        .select("*")
        .eq("track_id", t.id)
        .eq("user_id", session.session.user.id)
        .maybeSingle();
      if (!p) {
        navigate(`/tracks/${slug}`);
        return;
      }
      setProgressId(p.id);
      setCompleted(p.completed_module_indices || []);
      setLoading(false);
    })();
  }, [slug, i, navigate]);

  const markComplete = async () => {
    if (!progressId || !track) return;
    setMarking(true);
    const newCompleted = Array.from(new Set([...completed, i]));
    const nextIdx = Math.min(i + 1, track.modules.length - 1);
    const isLast = i === track.modules.length - 1;
    const patch: any = {
      completed_module_indices: newCompleted,
      current_module_index: isLast ? i : Math.max(nextIdx, i + 1),
      last_accessed_at: new Date().toISOString(),
    };
    if (isLast && newCompleted.length === track.modules.length) {
      patch.completed_at = new Date().toISOString();
      patch.certificate_issued_at = new Date().toISOString();
    }
    const { error } = await supabase
      .from("learning_track_progress")
      .update(patch)
      .eq("id", progressId);
    setMarking(false);
    if (error) return toast.error(error.message);
    toast.success(isLast ? "Track complete" : "Module complete");
    if (isLast) navigate(`/learn/${slug}`);
    else navigate(`/learn/${slug}/module/${i + 1}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-section flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }
  if (!track || !track.modules[i]) {
    return (
      <div className="min-h-screen bg-dark-section p-6 text-center">
        <p>Module not found.</p>
        <Button asChild variant="outline" className="mt-4"><Link to={`/learn/${slug}`}>Back</Link></Button>
      </div>
    );
  }

  const m = track.modules[i];
  const isDone = completed.includes(i);

  return (
    <div className="min-h-screen bg-dark-section">
      <div className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        <Link to={`/learn/${slug}`} className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to track
        </Link>

        <div>
          <p className="text-sm text-muted-foreground">Module {i + 1} of {track.modules.length}</p>
          <h1 className="text-3xl font-bold text-foreground mt-1">{m.title}</h1>
        </div>

        <Card className="bg-card/50">
          <CardContent className="p-6">
            {m.type === "audio" && m.ref && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Audio lesson</p>
                <audio controls className="w-full" src={m.ref} />
              </div>
            )}
            {m.type === "ebook" && m.ref && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Reading</p>
                <Button asChild variant="outline">
                  <a href={m.ref} target="_blank" rel="noreferrer">Open ebook</a>
                </Button>
              </div>
            )}
            {m.type === "quiz" && (
              <p className="text-muted-foreground">Quiz coming soon. Mark complete when you have reviewed the material.</p>
            )}
            {m.content && (
              <div className="prose prose-invert mt-4 max-w-none whitespace-pre-wrap text-foreground/90">
                {m.content}
              </div>
            )}
            {!m.ref && !m.content && (
              <p className="text-muted-foreground">No content attached yet. Mark complete when ready.</p>
            )}
          </CardContent>
        </Card>

        <div className="flex items-center justify-between gap-3">
          <Button
            variant="outline"
            disabled={i === 0}
            onClick={() => navigate(`/learn/${slug}/module/${i - 1}`)}
          >
            <ArrowLeft className="mr-1 h-4 w-4" /> Previous
          </Button>
          <Button onClick={markComplete} disabled={marking}>
            {marking ? <Loader2 className="h-4 w-4 animate-spin" /> : (
              <>
                <CheckCircle2 className="mr-1 h-4 w-4" />
                {isDone ? "Continue" : "Mark complete"}
                {i < track.modules.length - 1 && <ArrowRight className="ml-1 h-4 w-4" />}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LearnTrackModule;
