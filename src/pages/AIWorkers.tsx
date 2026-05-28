import { useEffect, useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Compass, ClipboardList, ShieldOff, Target, PenTool, Loader2, MousePointerClick, Sparkles, ArrowRight, PlayCircle, Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

const iconMap: Record<string, any> = {
  compass: Compass,
  "clipboard-list": ClipboardList,
  "shield-off": ShieldOff,
  target: Target,
  "pen-tool": PenTool,
};

const colorMap: Record<string, string> = {
  "clarity-pathfinder": "from-blue-500/20 to-blue-600/10 border-blue-500/30",
  "session-prep": "from-emerald-500/20 to-emerald-600/10 border-emerald-500/30",
  "mask-breaker": "from-amber-500/20 to-amber-600/10 border-amber-500/30",
  "discipline-builder": "from-purple-500/20 to-purple-600/10 border-purple-500/30",
  "content-studio": "from-rose-500/20 to-rose-600/10 border-rose-500/30",
};

interface Worker {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
}

const AIWorkers = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();

  useEffect(() => {
    const fetchWorkers = async () => {
      const { data } = await supabase.from("workers").select("*").eq("active", true);
      if (data) setWorkers(data);
      setLoading(false);
    };
    fetchWorkers();
  }, []);

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Clarity Suite | CoachLyman</title>
        <meta name="description" content="AI-powered coaching tools to help you gain clarity, build discipline, and lead with integrity." />
        <link rel="canonical" href="https://www.coachlyman.com/ai-workers" />
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-3">Clarity Suite</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Your personal coaching team — clear answers, steady guidance, concrete next steps.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {workers.map((worker) => {
              const IconComp = iconMap[worker.icon] || Compass;
              const colors = colorMap[worker.slug] || "from-gray-500/20 to-gray-600/10 border-gray-500/30";
              return (
                <Link key={worker.id} to={`/clarity-suite/${worker.slug}`}>
                  <Card className={`group cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg bg-gradient-to-br ${colors} border`}>
                    <CardHeader className="space-y-3">
                      <div className="w-12 h-12 rounded-xl bg-background/80 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <IconComp className="w-6 h-6 text-foreground" />
                      </div>
                      <CardTitle className="text-xl">{worker.name}</CardTitle>
                      <CardDescription className="text-sm leading-relaxed">
                        {worker.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIWorkers;
