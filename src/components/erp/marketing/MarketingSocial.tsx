import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Clock, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const MarketingSocial = () => {
  const navigate = useNavigate();
  const [counts, setCounts] = useState({ scheduled: 0, draft: 0, sent: 0, failed: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("social_posts")
        .select("status")
        .limit(500);
      const stats = { scheduled: 0, draft: 0, sent: 0, failed: 0 };
      (data ?? []).forEach((p: { status: string }) => {
        if (p.status === "scheduled") stats.scheduled++;
        else if (p.status === "draft") stats.draft++;
        else if (p.status === "published") stats.sent++;
        else if (p.status === "failed") stats.failed++;
      });
      setCounts(stats);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="space-y-4">
      <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-heading text-lg font-bold">Social Scheduler</h3>
            <p className="text-sm text-muted-foreground">Schedule and publish to Facebook, Instagram, and LinkedIn.</p>
          </div>
          <Button onClick={() => navigate("/admin/scheduler")} className="gap-2">
            Open Scheduler <ArrowRight className="w-4 h-4" />
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-4 pb-3 flex items-center gap-3">
            <Clock className="w-6 h-6 text-blue-400 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Scheduled</p>
              <p className="text-xl font-bold font-heading">{loading ? "—" : counts.scheduled}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 flex items-center gap-3">
            <CalendarDays className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Drafts</p>
              <p className="text-xl font-bold font-heading">{loading ? "—" : counts.draft}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-green-400 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Published</p>
              <p className="text-xl font-bold font-heading">{loading ? "—" : counts.sent}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-red-400 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Failed</p>
              <p className="text-xl font-bold font-heading">{loading ? "—" : counts.failed}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2 pt-2">
        <Badge variant="outline" className="px-3 py-1">Facebook Page</Badge>
        <Badge variant="outline" className="px-3 py-1">Instagram</Badge>
        <Badge variant="outline" className="px-3 py-1">LinkedIn</Badge>
        <Badge variant="secondary" className="px-3 py-1">X / Twitter — coming soon</Badge>
        <Badge variant="secondary" className="px-3 py-1">TikTok — coming soon</Badge>
      </div>
    </div>
  );
};

export default MarketingSocial;
