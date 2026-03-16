import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Clock, AlertTriangle, Globe2, Share2, TrendingUp } from "lucide-react";

interface Props {
  posts: any[];
}

const PLATFORMS = ["Medium", "LinkedIn", "Mastodon", "Twitter/X", "Facebook"];

export function SyndicationStatusDashboard({ posts }: Props) {
  const stats = useMemo(() => {
    const published = posts.filter(p => p.status === "published");
    const total = published.length;

    const platformCounts: Record<string, number> = {};
    let fullyDistributed = 0;
    let partial = 0;
    let none = 0;

    published.forEach(p => {
      const platforms = (p.syndicated_to as string[]) || [];
      if (platforms.length >= 3) fullyDistributed++;
      else if (platforms.length > 0) partial++;
      else none++;

      platforms.forEach(pl => {
        platformCounts[pl] = (platformCounts[pl] || 0) + 1;
      });
    });

    const syndicationRate = total > 0 ? Math.round(((fullyDistributed + partial) / total) * 100) : 0;

    return { total, fullyDistributed, partial, none, platformCounts, syndicationRate };
  }, [posts]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-heading flex items-center gap-2">
          <Share2 className="w-5 h-5 text-accent" />
          Syndication Status
        </CardTitle>
        <CardDescription>Distribution coverage across platforms</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall rate */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium">Distribution Rate</span>
            <span className="text-sm font-bold text-accent">{stats.syndicationRate}%</span>
          </div>
          <Progress value={stats.syndicationRate} className="h-2" />
        </div>

        {/* Status breakdown */}
        <div className="grid grid-cols-3 gap-2">
          <div className="text-center p-2.5 rounded-lg bg-green-500/10 border border-green-500/20">
            <CheckCircle className="w-4 h-4 text-green-600 mx-auto mb-1" />
            <p className="text-lg font-bold text-green-700">{stats.fullyDistributed}</p>
            <p className="text-xs text-green-600/80">Fully Distributed</p>
          </div>
          <div className="text-center p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <Clock className="w-4 h-4 text-amber-600 mx-auto mb-1" />
            <p className="text-lg font-bold text-amber-700">{stats.partial}</p>
            <p className="text-xs text-amber-600/80">Partial</p>
          </div>
          <div className="text-center p-2.5 rounded-lg bg-red-500/10 border border-red-500/20">
            <AlertTriangle className="w-4 h-4 text-red-600 mx-auto mb-1" />
            <p className="text-lg font-bold text-red-700">{stats.none}</p>
            <p className="text-xs text-red-600/80">Not Distributed</p>
          </div>
        </div>

        {/* Platform breakdown */}
        <div className="space-y-2">
          <p className="text-sm font-medium flex items-center gap-1.5">
            <Globe2 className="w-3.5 h-3.5" /> Platform Coverage
          </p>
          {PLATFORMS.map(platform => {
            const count = stats.platformCounts[platform] || 0;
            const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
            return (
              <div key={platform} className="flex items-center gap-3">
                <span className="text-xs w-20 truncate text-muted-foreground">{platform}</span>
                <div className="flex-1">
                  <Progress value={pct} className="h-1.5" />
                </div>
                <span className="text-xs font-mono w-12 text-right text-muted-foreground">
                  {count}/{stats.total}
                </span>
              </div>
            );
          })}
        </div>

        {/* Quick insights */}
        {stats.none > 0 && (
          <div className="p-2.5 rounded-lg bg-muted/40 border border-muted-foreground/10 flex items-start gap-2">
            <TrendingUp className="w-4 h-4 text-accent mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">{stats.none} posts</strong> haven't been distributed yet.
              Syndicating to 3+ platforms increases reach by ~40%.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
