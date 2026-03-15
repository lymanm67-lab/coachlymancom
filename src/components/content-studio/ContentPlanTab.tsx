import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Globe, CheckCircle, Loader2, FileText, Sparkles } from "lucide-react";

interface ContentPlanTabProps {
  contentPlans: any[];
  generatingPlanItem: number | null;
  onGenerateFromPlanItem: (planId: string, item: any) => void;
}

export function ContentPlanTab({ contentPlans, generatingPlanItem, onGenerateFromPlanItem }: ContentPlanTabProps) {
  if (contentPlans.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center text-muted-foreground">
          <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>No content plans yet. Enter a URL above and click "Generate 30-Day Plan" to get started.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {contentPlans.map((plan: any) => (
        <Card key={plan.id} className="border-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2"><Globe className="w-5 h-5" />{plan.site_url}</CardTitle>
                <CardDescription>{plan.status === "active" ? "Active" : "Completed"} • Created {new Date(plan.created_at).toLocaleDateString()}</CardDescription>
              </div>
              <Badge variant={plan.status === "active" ? "default" : "secondary"}>{plan.status}</Badge>
            </div>
            {plan.site_analysis && (
              <div className="mt-3 p-3 bg-muted/50 rounded-lg text-sm space-y-2">
                <p><strong>Business:</strong> {plan.site_analysis.business_type}</p>
                {plan.site_analysis.seo_opportunities?.length > 0 && (
                  <p><strong>SEO Opportunities:</strong> {plan.site_analysis.seo_opportunities.join(", ")}</p>
                )}
              </div>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {(plan.plan_items as any[])?.map((item: any) => (
                <div key={item.day} className={`flex items-center gap-3 p-3 rounded-lg border ${item.status === "published" ? "bg-accent/5 border-accent/30" : "bg-background"}`}>
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-xs font-bold text-accent shrink-0">
                    {item.day}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{item.title}</p>
                    <div className="flex gap-1 flex-wrap mt-0.5">
                      <Badge variant="outline" className="text-[10px]">{item.target_keyword}</Badge>
                      <Badge variant="secondary" className="text-[10px]">{item.content_type}</Badge>
                      {item.search_volume && <Badge variant="outline" className="text-[10px]">Vol: {item.search_volume}</Badge>}
                    </div>
                  </div>
                  {item.status === "published" ? (
                    <CheckCircle className="w-5 h-5 text-accent shrink-0" />
                  ) : (
                    <Button size="sm" variant="outline" className="shrink-0" disabled={generatingPlanItem === item.day}
                      onClick={() => onGenerateFromPlanItem(plan.id, item)}>
                      {generatingPlanItem === item.day ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3 mr-1" />}
                      Generate
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
