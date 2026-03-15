import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CampaignDraft } from "../../types";
import { Eye, ThumbsUp, MessageCircle, Share2, Globe, ExternalLink } from "lucide-react";

interface Props {
  draft: CampaignDraft;
}

function MetaAdPreview({ draft }: Props) {
  const meta = draft.simulator.meta;
  const brandName = draft.strategy.brandName || "Your Brand";
  
  return (
    <div className="rounded-lg border bg-background overflow-hidden max-w-sm mx-auto">
      {/* Header */}
      <div className="p-3 flex items-center gap-2">
        <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
          {brandName.charAt(0)}
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold">{brandName}</p>
          <p className="text-[10px] text-muted-foreground">Sponsored · 🌐</p>
        </div>
        <span className="text-muted-foreground text-lg">···</span>
      </div>
      
      {/* Primary Text */}
      <div className="px-3 pb-2">
        <p className="text-xs leading-relaxed whitespace-pre-wrap">
          {meta.primaryText || "Your ad copy will appear here. Lead with a question or pain point to hook the reader..."}
        </p>
      </div>

      {/* Image placeholder */}
      <div className="aspect-square bg-muted flex items-center justify-center">
        <div className="text-center space-y-2 text-muted-foreground">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <Eye className="w-6 h-6 text-primary" />
          </div>
          <p className="text-[10px]">Ad Creative Preview</p>
          <p className="text-[9px]">{meta.adFormat === "video" ? "🎬 Video Ad" : meta.adFormat === "carousel" ? "📸 Carousel Ad" : "🖼️ Image Ad"}</p>
        </div>
      </div>

      {/* Link preview */}
      <div className="p-3 bg-muted/50 border-t">
        <p className="text-[9px] text-muted-foreground uppercase tracking-wide truncate">
          {meta.destinationUrl ? new URL(meta.destinationUrl.startsWith("http") ? meta.destinationUrl : "https://" + meta.destinationUrl).hostname : "yourwebsite.com"}
        </p>
        <p className="text-xs font-semibold truncate">{meta.headline || "Your Headline Here"}</p>
        <p className="text-[10px] text-muted-foreground truncate">{meta.description || "Your link description will appear here"}</p>
      </div>

      {/* CTA button */}
      <div className="px-3 pb-3">
        <div className="flex items-center justify-between">
          <div />
          <div className="px-3 py-1.5 rounded bg-primary/10 text-primary text-[10px] font-semibold">
            {meta.cta || "Learn More"}
          </div>
        </div>
      </div>

      {/* Engagement bar */}
      <div className="px-3 py-2 border-t flex items-center justify-between text-muted-foreground">
        <span className="flex items-center gap-1 text-[10px]"><ThumbsUp className="w-3 h-3" /> Like</span>
        <span className="flex items-center gap-1 text-[10px]"><MessageCircle className="w-3 h-3" /> Comment</span>
        <span className="flex items-center gap-1 text-[10px]"><Share2 className="w-3 h-3" /> Share</span>
      </div>
    </div>
  );
}

function GoogleAdPreview({ draft }: Props) {
  const google = draft.simulator.google;
  const headlines = (google.headlines || "").split("\n").filter(Boolean);
  const descriptions = (google.descriptions || "").split("\n").filter(Boolean);

  return (
    <div className="rounded-lg border bg-background overflow-hidden max-w-md mx-auto p-4 space-y-3">
      {/* Search bar mockup */}
      <div className="flex items-center gap-2 p-2 rounded-full border bg-muted/30">
        <Globe className="w-4 h-4 text-muted-foreground" />
        <span className="text-xs text-muted-foreground flex-1">
          {(google.keywords || "").split("\n")[0] || "your keyword here"}
        </span>
      </div>

      {/* Ad result */}
      <div className="p-3 rounded-lg border border-primary/20 bg-primary/5 space-y-1.5">
        <Badge className="text-[8px] h-4 bg-primary/20 text-primary border-0">Sponsored</Badge>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Globe className="w-3 h-3" />
          {google.landingPage ? (google.landingPage.startsWith("http") ? google.landingPage : "https://" + google.landingPage) : "https://yoursite.com"}
        </div>
        <p className="text-sm font-semibold text-primary">
          {headlines.length > 0 ? headlines.slice(0, 3).join(" | ") : "Your Headline | Goes Here | Click Now"}
        </p>
        <p className="text-[11px] text-muted-foreground">
          {descriptions[0] || "Your ad description will appear here. Write compelling copy that matches search intent."}
        </p>
        {google.sitelinks && (
          <div className="flex gap-3 pt-1 flex-wrap">
            {google.sitelinks.split(",").slice(0, 4).map((s, i) => (
              <span key={i} className="text-[10px] text-primary flex items-center gap-0.5">
                <ExternalLink className="w-2.5 h-2.5" /> {s.trim()}
              </span>
            ))}
          </div>
        )}
        {google.callouts && (
          <p className="text-[9px] text-muted-foreground">
            ✓ {google.callouts.split(",").slice(0, 3).map(c => c.trim()).join(" · ✓ ")}
          </p>
        )}
      </div>

      {/* Organic result mockup */}
      <div className="p-3 space-y-1 opacity-40">
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Globe className="w-3 h-3" /> www.example.com
        </div>
        <p className="text-sm font-semibold">Organic Result Example</p>
        <p className="text-[11px] text-muted-foreground">This is what an organic search result looks like below your ad...</p>
      </div>
    </div>
  );
}

function LinkedInAdPreview({ draft }: Props) {
  const li = draft.simulator.linkedin;
  const brandName = draft.strategy.brandName || "Your Company";

  return (
    <div className="rounded-lg border bg-background overflow-hidden max-w-sm mx-auto">
      {/* Header */}
      <div className="p-3 flex items-center gap-2">
        <div className="w-10 h-10 rounded bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
          {brandName.charAt(0)}
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold">{brandName}</p>
          <p className="text-[10px] text-muted-foreground">Promoted</p>
        </div>
        <span className="text-muted-foreground text-lg">···</span>
      </div>

      {/* Intro text */}
      <div className="px-3 pb-2">
        <p className="text-xs leading-relaxed whitespace-pre-wrap">
          {li.introText || "Your introductory text goes here. Lead with an industry insight, data point, or direct question..."}
        </p>
      </div>

      {/* Image placeholder */}
      <div className="aspect-[1.91/1] bg-muted flex items-center justify-center">
        <div className="text-center space-y-2 text-muted-foreground">
          <div className="w-12 h-12 rounded bg-primary/10 flex items-center justify-center mx-auto">
            <Eye className="w-6 h-6 text-primary" />
          </div>
          <p className="text-[10px]">Ad Creative Preview</p>
        </div>
      </div>

      {/* Link preview */}
      <div className="p-3 border-t space-y-1">
        <p className="text-xs font-semibold">{li.headline || "Your Headline Here"}</p>
        <p className="text-[10px] text-muted-foreground">{li.description || "Supporting text or description"}</p>
      </div>

      {/* CTA */}
      <div className="px-3 pb-3">
        <div className="px-4 py-1.5 rounded-full border border-primary text-primary text-[10px] font-semibold text-center">
          {li.cta || "Learn More"}
        </div>
      </div>

      {/* Engagement */}
      <div className="px-3 py-2 border-t flex items-center justify-between text-muted-foreground">
        <span className="flex items-center gap-1 text-[10px]"><ThumbsUp className="w-3 h-3" /> Like</span>
        <span className="flex items-center gap-1 text-[10px]"><MessageCircle className="w-3 h-3" /> Comment</span>
        <span className="flex items-center gap-1 text-[10px]"><Share2 className="w-3 h-3" /> Repost</span>
      </div>
    </div>
  );
}

export function AdPreview({ draft }: Props) {
  const platform = draft.simulator.platform;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Eye className="w-4 h-4 text-primary" />
          Live Ad Preview
          <Badge variant="outline" className="text-[9px]">
            {platform === "meta" ? "Facebook Feed" : platform === "google" ? "Google Search" : "LinkedIn Feed"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {platform === "meta" && <MetaAdPreview draft={draft} />}
        {platform === "google" && <GoogleAdPreview draft={draft} />}
        {platform === "linkedin" && <LinkedInAdPreview draft={draft} />}
      </CardContent>
    </Card>
  );
}
