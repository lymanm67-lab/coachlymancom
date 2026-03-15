import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SectionProps } from "./SectionProps";
import { PLACEMENTS } from "../types";
import { MapPin, CheckCircle } from "lucide-react";

export function PlacementSection({ draft }: SectionProps) {
  const platform = draft.strategy.platformChoice;
  const filtered = platform && platform !== "AI Recommend"
    ? PLACEMENTS.filter(p => p.platform === platform.replace(" Ads", ""))
    : PLACEMENTS;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><MapPin className="w-5 h-5 text-primary" /> Placement Matching</CardTitle>
        <CardDescription>Map each creative to the proper platform and placement.{platform && platform !== "AI Recommend" ? ` Filtered for ${platform}.` : ""}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {filtered.map(p => (
            <div key={p.name} className="flex items-center justify-between rounded-lg border p-3 hover:border-primary/30 transition-colors">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-4 h-4 text-muted-foreground/40" />
                <div>
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground">Copy: {p.copyLength} · Ratio: {p.ratio}</p>
                </div>
              </div>
              <Badge variant="outline" className="text-xs">{p.platform}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
