import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Globe2, Loader2, Sparkles, Copy, Check, Target, Users, Megaphone,
  Palette, Type, Hash, Lightbulb, Building2, ShoppingBag, Eye
} from "lucide-react";

interface BrandProfile {
  business_name: string;
  industry: string;
  business_type: string;
  tagline?: string;
  description: string;
  target_audience: string[];
  brand_voice: {
    tone: string;
    personality_traits: string[];
    writing_style: string;
  };
  products_services: { name: string; description: string }[];
  unique_selling_points: string[];
  social_media_topics: string[];
  recommended_hashtags: string[];
  content_pillars: string[];
}

interface ScanResult {
  brand_profile: BrandProfile;
  branding: any;
  site_pages: string[];
  metadata: any;
  scanned_at: string;
}

export function BrandIntelligence() {
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleScan = async () => {
    if (!url.trim()) {
      toast.error("Enter a website URL");
      return;
    }
    let normalizedUrl = url.trim();
    if (!normalizedUrl.startsWith("http")) normalizedUrl = "https://" + normalizedUrl;

    setScanning(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("brand-scanner", {
        body: { url: normalizedUrl, action: "scan" },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResult(data);
      toast.success(`Brand intelligence extracted for ${data.brand_profile?.business_name || "site"}!`);
    } catch (err: any) {
      toast.error(err.message || "Scan failed");
    } finally {
      setScanning(false);
    }
  };

  const copyText = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
    toast.success("Copied!");
  };

  const bp = result?.brand_profile;

  return (
    <div className="space-y-6">
      {/* Scanner Input */}
      <Card className="border-2 border-accent/30 bg-gradient-to-br from-accent/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Globe2 className="w-5 h-5 text-accent" />
            Brand Intelligence Scanner
          </CardTitle>
          <CardDescription>
            Enter any website URL to scan and extract brand voice, audience, products, and content strategy
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="flex-1"
              onKeyDown={(e) => e.key === "Enter" && handleScan()}
            />
            <Button
              onClick={handleScan}
              disabled={scanning || !url.trim()}
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2 min-w-[140px]"
            >
              {scanning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Scan Website
                </>
              )}
            </Button>
          </div>
          {scanning && (
            <div className="mt-4 p-4 rounded-lg bg-accent/10 border border-accent/20">
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-accent" />
                <div>
                  <p className="text-sm font-medium">AI Scan in Progress</p>
                  <p className="text-xs text-muted-foreground">Crawling website, extracting brand data, analyzing with AI... ~30-60 seconds</p>
                </div>
              </div>
              <div className="mt-3 h-2 rounded-full bg-accent/20 overflow-hidden">
                <div className="h-full bg-accent rounded-full animate-pulse" style={{ width: "60%" }} />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      {bp && (
        <div className="space-y-4">
          {/* Brand Overview */}
          <Card className="border-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-accent/10">
                    <Building2 className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{bp.business_name}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary">{bp.industry}</Badge>
                      <Badge variant="outline">{bp.business_type}</Badge>
                    </div>
                  </div>
                </div>
                <Badge className="bg-green-500/10 text-green-600 border-green-500/30">
                  <Check className="w-3 h-3 mr-1" /> Scanned
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {bp.tagline && (
                <p className="text-sm italic text-muted-foreground">"{bp.tagline}"</p>
              )}
              <p className="text-sm">{bp.description}</p>
            </CardContent>
          </Card>

          {/* Brand Voice & Audience - side by side */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Type className="w-4 h-4 text-violet-500" /> Brand Voice
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground">Tone</p>
                  <p className="text-sm font-medium">{bp.brand_voice.tone}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Personality</p>
                  <div className="flex gap-1 flex-wrap mt-1">
                    {bp.brand_voice.personality_traits.map((t, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{t}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Writing Style</p>
                  <p className="text-sm">{bp.brand_voice.writing_style}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-500" /> Target Audience
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1.5">
                  {bp.target_audience.map((a, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <Target className="w-3 h-3 text-blue-500 shrink-0" />
                      <span>{a}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Products/Services */}
          {bp.products_services.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-emerald-500" /> Products & Services ({bp.products_services.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-2">
                  {bp.products_services.map((p, i) => (
                    <div key={i} className="p-2.5 rounded-lg bg-muted/50 border border-border/50">
                      <p className="text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{p.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* USPs */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" /> Unique Selling Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                {bp.unique_selling_points.map((u, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-amber-500 mt-0.5">✦</span>
                    <span>{u}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Content Strategy */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-rose-500" /> Content Pillars
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1.5">
                  {bp.content_pillars.map((c, i) => (
                    <Badge key={i} variant="outline" className="mr-1 mb-1">{c}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-sky-500" /> Social Media Topics ({bp.social_media_topics.length})
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => copyText(bp.social_media_topics.join("\n"), "topics")}
                  >
                    {copiedField === "topics" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {bp.social_media_topics.map((t, i) => (
                    <p key={i} className="text-xs text-muted-foreground">• {t}</p>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Hashtags */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Hash className="w-4 h-4 text-indigo-500" /> Recommended Hashtags ({bp.recommended_hashtags.length})
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => copyText(bp.recommended_hashtags.join(" "), "hashtags")}
                >
                  {copiedField === "hashtags" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {bp.recommended_hashtags.map((h, i) => (
                  <Badge key={i} variant="secondary" className="text-xs cursor-pointer hover:bg-accent/20" onClick={() => copyText(h, `h-${i}`)}>
                    {h}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Color Palette (if available from branding) */}
          {result.branding?.colors && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Palette className="w-4 h-4 text-pink-500" /> Brand Colors
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(result.branding.colors).map(([name, color]) => (
                    <div
                      key={name}
                      className="flex items-center gap-2 p-2 rounded-lg border cursor-pointer hover:bg-muted/50"
                      onClick={() => copyText(color as string, `color-${name}`)}
                    >
                      <div className="w-8 h-8 rounded-md border" style={{ backgroundColor: color as string }} />
                      <div>
                        <p className="text-xs font-medium capitalize">{name}</p>
                        <p className="text-[10px] text-muted-foreground">{color as string}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Site Pages */}
          {result.site_pages.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Eye className="w-4 h-4 text-gray-500" /> Discovered Pages ({result.site_pages.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {result.site_pages.map((page, i) => (
                    <a key={i} href={page} target="_blank" rel="noopener noreferrer" className="block text-xs text-accent hover:underline truncate">
                      {page}
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export default BrandIntelligence;
