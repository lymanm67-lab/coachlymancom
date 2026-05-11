import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GraduationCap, Clock, ArrowRight } from "lucide-react";

type Track = {
  id: string;
  title: string;
  slug: string;
  pillar: string;
  description: string | null;
  hero_image_url: string | null;
  price_cents: number;
  modules: any[];
  duration_minutes: number | null;
  level: string | null;
};

const pillarColor = (p: string) => {
  switch (p) {
    case "faith": return "bg-amber-500/15 text-amber-400 border-amber-500/40";
    case "compliance": return "bg-teal-500/15 text-teal-400 border-teal-500/40";
    case "capital": return "bg-emerald-500/15 text-emerald-400 border-emerald-500/40";
    default: return "bg-yellow-500/15 text-yellow-400 border-yellow-500/40"; // coaching = gold
  }
};

const TracksIndex = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("learning_tracks")
      .select("*")
      .eq("published", true)
      .order("display_order", { ascending: true })
      .then(({ data }) => {
        setTracks((data as Track[]) || []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-dark-section">
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1 text-sm text-primary mb-4">
            <GraduationCap className="h-4 w-4" /> Learning Tracks
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Master a framework. Get certified. Grow your business.
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Structured tracks built on proven coaching IP. Audio lessons, interactive ebooks,
            quizzes, and a shareable certificate at the end of every track.
          </p>
        </div>

        {loading ? (
          <p className="text-center text-muted-foreground">Loading tracks...</p>
        ) : tracks.length === 0 ? (
          <Card className="bg-card/50 border-dashed">
            <CardContent className="p-12 text-center">
              <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No tracks published yet. Check back soon.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tracks.map((t) => (
              <Card key={t.id} className="bg-card/50 hover:bg-card/80 transition-all hover:shadow-elegant overflow-hidden group">
                {t.hero_image_url && (
                  <div className="aspect-video overflow-hidden bg-muted">
                    <img src={t.hero_image_url} alt={t.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                )}
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className={pillarColor(t.pillar)}>
                      {t.pillar}
                    </Badge>
                    <span className="text-sm font-bold text-foreground">
                      ${(t.price_cents / 100).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-foreground">{t.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-3">{t.description}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{Array.isArray(t.modules) ? t.modules.length : 0} modules</span>
                    {t.duration_minutes && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {Math.round(t.duration_minutes / 60)}h
                      </span>
                    )}
                    {t.level && <span className="capitalize">{t.level}</span>}
                  </div>
                  <Button asChild className="w-full mt-2">
                    <Link to={`/tracks/${t.slug}`}>
                      View Track <ArrowRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TracksIndex;
