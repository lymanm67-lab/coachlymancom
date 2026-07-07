import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Mail, ArrowRight, BarChart3, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BC {
  id: string;
  name: string;
  subject: string | null;
  status: string;
  campaign_type: string | null;
  created_at: string;
  scheduled_at: string | null;
  sent_at: string | null;
  total_sent: number | null;
  total_opens: number | null;
  total_clicks: number | null;
  total_failed: number | null;
}

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sending: "bg-blue-500/20 text-blue-600",
  sent: "bg-emerald-500/20 text-emerald-600",
  scheduled: "bg-amber-500/20 text-amber-600",
  paused: "bg-orange-500/20 text-orange-600",
  failed: "bg-red-500/20 text-red-600",
};

const BroadcastCampaignsTab = () => {
  const [rows, setRows] = useState<BC[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("broadcast_campaigns")
        .select("id,name,subject,status,campaign_type,created_at,scheduled_at,sent_at,total_sent,total_opens,total_clicks,total_failed")
        .order("created_at", { ascending: false })
        .limit(50);
      setRows((data as BC[]) || []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="p-6 lg:p-8 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold">Email Broadcasts</h2>
          <p className="text-xs text-muted-foreground">Sends, opens, clicks, bounces per campaign</p>
        </div>
        <Link to="/admin/broadcasts">
          <Button variant="outline" size="sm" className="gap-2">
            <BarChart3 className="w-4 h-4" /> Full Broadcast Dashboard
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
      ) : rows.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-border rounded-xl text-sm text-muted-foreground">
          No broadcast campaigns yet.
        </div>
      ) : (
        <div className="grid gap-2">
          {rows.map((c) => {
            const sent = c.total_sent ?? 0;
            const opens = c.total_opens ?? 0;
            const clicks = c.total_clicks ?? 0;
            const openRate = sent > 0 ? Math.round((opens / sent) * 100) : 0;
            const clickRate = sent > 0 ? Math.round((clicks / sent) * 100) : 0;
            return (
              <Link
                key={c.id}
                to={`/admin/broadcasts?campaign=${c.id}`}
                className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-accent/30 transition-all group"
              >
                <Mail className="w-5 h-5 text-muted-foreground/60 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-heading text-sm font-bold truncate">{c.name}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${statusColors[c.status] || "bg-muted text-muted-foreground"}`}>{c.status}</span>
                    {c.campaign_type && <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{c.campaign_type}</span>}
                  </div>
                  {c.subject && <p className="text-xs text-muted-foreground truncate mt-0.5">{c.subject}</p>}
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {c.sent_at ? `Sent ${new Date(c.sent_at).toLocaleString()}` :
                     c.scheduled_at ? `Scheduled ${new Date(c.scheduled_at).toLocaleString()}` :
                     `Created ${new Date(c.created_at).toLocaleDateString()}`}
                  </p>
                </div>
                <div className="text-right shrink-0 text-xs space-y-0.5 hidden sm:block">
                  <div><span className="font-semibold">{sent}</span> <span className="text-muted-foreground">sent</span></div>
                  <div><span className="font-semibold">{opens}</span> <span className="text-muted-foreground">opens ({openRate}%)</span></div>
                  <div><span className="font-semibold">{clicks}</span> <span className="text-muted-foreground">clicks ({clickRate}%)</span></div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-accent transition-colors" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BroadcastCampaignsTab;
