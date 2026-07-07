import { useEffect, useState } from "react";
import { useCampaigns } from "../marketing/hooks";
import { Link } from "react-router-dom";
import { Plus, ArrowRight, Loader2, Rocket, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface Broadcast {
  id: string;
  name: string;
  subject: string | null;
  status: string;
  campaign_type: string | null;
  created_at: string;
  sent_at: string | null;
  scheduled_at: string | null;
  total_sent: number | null;
  total_opens: number | null;
  total_clicks: number | null;
}

const bcStatus: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sending: "bg-blue-500/20 text-blue-600",
  sent: "bg-emerald-500/20 text-emerald-600",
  scheduled: "bg-amber-500/20 text-amber-600",
  paused: "bg-orange-500/20 text-orange-600",
  failed: "bg-red-500/20 text-red-600",
};

const CampaignsList = () => {
  const { data: campaigns, isLoading } = useCampaigns();
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [bcLoading, setBcLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("broadcast_campaigns")
        .select("id,name,subject,status,campaign_type,created_at,sent_at,scheduled_at,total_sent,total_opens,total_clicks")
        .order("created_at", { ascending: false })
        .limit(50);
      setBroadcasts((data as Broadcast[]) || []);
      setBcLoading(false);
    })();
  }, []);

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Campaigns</h1>
          <p className="text-sm text-muted-foreground mt-1">All marketing campaigns and their status</p>
        </div>
        <Link to="/admin/marketing/campaigns/new">
          <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2">
            <Plus className="w-4 h-4" /> New Campaign
          </Button>
        </Link>
      </div>

      {/* Email Broadcasts */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
            <Mail className="w-4 h-4 text-blue-500" /> Email Broadcasts
          </h2>
          <Link to="/admin/broadcasts" className="text-xs text-accent hover:underline font-medium">Open dashboard →</Link>
        </div>
        {bcLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
        ) : broadcasts.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-border rounded-xl text-xs text-muted-foreground">No broadcasts yet.</div>
        ) : (
          <div className="grid gap-2">
            {broadcasts.map((c) => {
              const sent = c.total_sent ?? 0;
              const opens = c.total_opens ?? 0;
              const clicks = c.total_clicks ?? 0;
              const openRate = sent > 0 ? Math.round((opens / sent) * 100) : 0;
              return (
                <Link key={c.id} to={`/admin/broadcasts?campaign=${c.id}`} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-accent/30 transition-all group">
                  <Mail className="w-4 h-4 text-blue-500/70 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-heading text-sm font-bold truncate">{c.name}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${bcStatus[c.status] || "bg-muted text-muted-foreground"}`}>{c.status}</span>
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
                    <div><span className="font-semibold">{clicks}</span> <span className="text-muted-foreground">clicks</span></div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-accent transition-colors" />
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Marketing Campaigns (planning) */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
            <Rocket className="w-4 h-4 text-rose-500" /> Marketing Campaigns
          </h2>
        </div>
        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
        ) : !campaigns?.length ? (
          <div className="text-center py-8 border border-dashed border-border rounded-xl text-xs text-muted-foreground">
            No campaigns yet. Create your first one!
          </div>
        ) : (
          <div className="grid gap-2">
            {campaigns.map((c) => (
              <Link key={c.id} to={`/admin/marketing/campaigns/${c.id}`} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-accent/30 transition-all group">
                <div className="flex-1 min-w-0">
                  <p className="font-heading text-sm font-bold text-foreground">{c.campaign_name}</p>
                  <p className="text-xs text-muted-foreground">{c.brand} · {c.offer_type || "No offer type"} · Step {c.current_step}/8</p>
                </div>
                <span className="text-xs font-medium text-muted-foreground capitalize px-2 py-1 rounded-full bg-muted">{c.status.replace("_", " ")}</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-accent transition-colors" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default CampaignsList;
