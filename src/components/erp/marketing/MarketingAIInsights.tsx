import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const MarketingAIInsights = () => {
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const [{ count: campaigns }, { count: activeCampaigns }, { count: contacts }, { count: subscribers }, { count: posts }, { count: sends }] = await Promise.all([
        supabase.from("broadcast_campaigns").select("*", { count: "exact", head: true }),
        supabase.from("broadcast_campaigns").select("*", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("broadcast_contacts").select("*", { count: "exact", head: true }),
        supabase.from("email_subscribers").select("*", { count: "exact", head: true }),
        supabase.from("social_posts").select("*", { count: "exact", head: true }),
        supabase.from("broadcast_sends").select("*", { count: "exact", head: true }),
      ]);

      const prompt = `You are a Marketing Operations Advisor for a solo founder. Analyze:
- ${campaigns || 0} total campaigns (${activeCampaigns || 0} active)
- ${contacts || 0} broadcast contacts, ${subscribers || 0} email subscribers
- ${posts || 0} social posts created, ${sends || 0} emails sent

Give 3-4 actionable recommendations on campaign optimization, audience growth, content strategy, and engagement improvement. Be concise, use bullet points.`;

      const { data } = await supabase.functions.invoke("engagement-ai", {
        body: { prompt, max_tokens: 600 },
      });

      setInsight(data?.generatedText || "Unable to generate insights.");
    } catch {
      setInsight("Error generating insights.");
    }
    setLoading(false);
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Bot className="w-4 h-4 text-primary" /> Marketing Advisor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button size="sm" onClick={generate} disabled={loading}>
          {loading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Bot className="w-4 h-4 mr-1" />}
          Analyze Marketing
        </Button>
        {insight && (
          <div className="bg-muted/50 rounded-lg p-4 text-sm whitespace-pre-wrap">{insight}</div>
        )}
      </CardContent>
    </Card>
  );
};

export default MarketingAIInsights;
