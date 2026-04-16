import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Megaphone, Users, Mail, Send, CalendarDays, Radio } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const MarketingOverview = () => {
  const [stats, setStats] = useState({ campaigns: 0, activeCampaigns: 0, contacts: 0, subscribers: 0, posts: 0, broadcasts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [{ count: campaigns }, { count: activeCampaigns }, { count: contacts }, { count: subscribers }, { count: posts }, { count: broadcasts }] = await Promise.all([
        supabase.from("broadcast_campaigns").select("*", { count: "exact", head: true }),
        supabase.from("broadcast_campaigns").select("*", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("broadcast_contacts").select("*", { count: "exact", head: true }),
        supabase.from("email_subscribers").select("*", { count: "exact", head: true }),
        supabase.from("social_posts").select("*", { count: "exact", head: true }),
        supabase.from("broadcast_sends").select("*", { count: "exact", head: true }),
      ]);

      setStats({
        campaigns: campaigns || 0,
        activeCampaigns: activeCampaigns || 0,
        contacts: contacts || 0,
        subscribers: subscribers || 0,
        posts: posts || 0,
        broadcasts: broadcasts || 0,
      });
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="text-center py-12 text-muted-foreground text-sm">Loading...</div>;

  const kpis = [
    { label: "Total Campaigns", value: stats.campaigns, icon: Megaphone, color: "text-primary" },
    { label: "Active Campaigns", value: stats.activeCampaigns, icon: Radio, color: "text-emerald-400" },
    { label: "Broadcast Contacts", value: stats.contacts, icon: Users, color: "text-blue-400" },
    { label: "Email Subscribers", value: stats.subscribers, icon: Mail, color: "text-amber-400" },
    { label: "Social Posts", value: stats.posts, icon: CalendarDays, color: "text-violet-400" },
    { label: "Emails Sent", value: stats.broadcasts, icon: Send, color: "text-cyan-400" },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {kpis.map(k => (
        <Card key={k.label}>
          <CardContent className="pt-4 pb-3 flex items-center gap-3">
            <k.icon className={`w-8 h-8 ${k.color} shrink-0`} />
            <div>
              <p className="text-xs text-muted-foreground">{k.label}</p>
              <p className="text-2xl font-bold font-heading">{k.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default MarketingOverview;
