import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const DocumentsAIInsights = () => {
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const [{ data: docs }, { data: agreements }] = await Promise.all([
        supabase.from("compliance_documents").select("title, document_type, status, expiration_date"),
        supabase.from("agreements").select("title, status, valid_until, signed_at"),
      ]);

      const today = new Date().toISOString().split("T")[0];
      const expiring = (docs || []).filter(d => d.expiration_date && d.expiration_date <= new Date(Date.now() + 60 * 86400000).toISOString().split("T")[0] && d.expiration_date >= today);
      const expired = (docs || []).filter(d => d.expiration_date && d.expiration_date < today);
      const unsigned = (agreements || []).filter(a => a.status !== "signed");

      const prompt = `You are a Compliance & Documents Advisor for a solo founder. Analyze:
- ${(docs || []).length} compliance documents (${expiring.length} expiring in 60 days, ${expired.length} expired)
- ${(agreements || []).length} agreements (${unsigned.length} unsigned)
- Expiring: ${JSON.stringify(expiring.slice(0, 10))}
- Unsigned agreements: ${JSON.stringify(unsigned.slice(0, 10))}

Give 3-4 actionable recommendations on renewals, compliance risks, and agreement follow-ups. Be concise, use bullet points.`;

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
          <Bot className="w-4 h-4 text-primary" /> Compliance Advisor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button size="sm" onClick={generate} disabled={loading}>
          {loading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Bot className="w-4 h-4 mr-1" />}
          Analyze Compliance
        </Button>
        {insight && (
          <div className="bg-muted/50 rounded-lg p-4 text-sm whitespace-pre-wrap">{insight}</div>
        )}
      </CardContent>
    </Card>
  );
};

export default DocumentsAIInsights;
