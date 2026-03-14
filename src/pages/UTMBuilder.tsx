import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Copy, Link2, Plus, Trash2, Loader2, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

interface UTMLink {
  id: string;
  url: string;
  source: string;
  medium: string;
  campaign: string;
  content: string;
  term: string;
  createdAt: Date;
}

const PRESET_SOURCES = ["facebook", "instagram", "linkedin", "google", "twitter", "email", "youtube", "tiktok", "podcast"];
const PRESET_MEDIUMS = ["social", "cpc", "email", "referral", "organic", "paid", "video", "display"];

const UTMBuilder = () => {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { checking, isAdmin } = useRequireAdmin();

  const [baseUrl, setBaseUrl] = useState("https://coachlyman.com");
  const [source, setSource] = useState("");
  const [medium, setMedium] = useState("");
  const [campaign, setCampaign] = useState("");
  const [content, setContent] = useState("");
  const [term, setTerm] = useState("");
  const [savedLinks, setSavedLinks] = useState<UTMLink[]>([]);

  const buildUrl = () => {
    if (!baseUrl || !source || !medium || !campaign) return "";
    const url = new URL(baseUrl);
    url.searchParams.set("utm_source", source);
    url.searchParams.set("utm_medium", medium);
    url.searchParams.set("utm_campaign", campaign);
    if (content) url.searchParams.set("utm_content", content);
    if (term) url.searchParams.set("utm_term", term);
    return url.toString();
  };

  const generatedUrl = buildUrl();

  const copyUrl = () => {
    if (!generatedUrl) return;
    navigator.clipboard.writeText(generatedUrl);
    toast({ title: "Copied!", description: "UTM link copied to clipboard." });
  };

  const saveLink = () => {
    if (!generatedUrl) return;
    setSavedLinks(prev => [{
      id: crypto.randomUUID(),
      url: generatedUrl,
      source, medium, campaign, content, term,
      createdAt: new Date(),
    }, ...prev]);
    toast({ title: "Link saved!" });
  };

  const removeLink = (id: string) => {
    setSavedLinks(prev => prev.filter(l => l.id !== id));
  };

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>UTM Link Builder | Admin</title></Helmet>
      {isMobile && <Header />}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Link2 className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">UTM Link Builder</h1>
            <p className="text-muted-foreground">Generate tracked campaign URLs with auto-tagged UTM parameters</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Builder */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Build Your Link</CardTitle>
              <CardDescription>All fields except Content & Term are required</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Base URL</Label>
                <Input value={baseUrl} onChange={e => setBaseUrl(e.target.value)} placeholder="https://coachlyman.com/funnel/..." />
              </div>
              <div>
                <Label>Source *</Label>
                <Select value={source} onValueChange={setSource}>
                  <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                  <SelectContent>
                    {PRESET_SOURCES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Medium *</Label>
                <Select value={medium} onValueChange={setMedium}>
                  <SelectTrigger><SelectValue placeholder="Select medium" /></SelectTrigger>
                  <SelectContent>
                    {PRESET_MEDIUMS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Campaign *</Label>
                <Input value={campaign} onChange={e => setCampaign(e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder="spring-2026-launch" />
              </div>
              <div>
                <Label>Content <span className="text-muted-foreground text-xs">(optional)</span></Label>
                <Input value={content} onChange={e => setContent(e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder="hero-cta" />
              </div>
              <div>
                <Label>Term <span className="text-muted-foreground text-xs">(optional)</span></Label>
                <Input value={term} onChange={e => setTerm(e.target.value.toLowerCase().replace(/\s+/g, "+"))} placeholder="compliance+coaching" />
              </div>

              <div className="flex gap-2 pt-2">
                <Button onClick={copyUrl} disabled={!generatedUrl} className="flex-1">
                  <Copy className="w-4 h-4 mr-2" /> Copy Link
                </Button>
                <Button variant="outline" onClick={saveLink} disabled={!generatedUrl}>
                  <Plus className="w-4 h-4 mr-2" /> Save
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Generated URL</CardTitle>
              </CardHeader>
              <CardContent>
                {generatedUrl ? (
                  <div className="bg-muted rounded-lg p-3 break-all text-sm font-mono">
                    {generatedUrl}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">Fill in source, medium, and campaign to generate a URL.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Parameter Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">utm_source</span><Badge variant="secondary">{source || "—"}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">utm_medium</span><Badge variant="secondary">{medium || "—"}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">utm_campaign</span><Badge variant="secondary">{campaign || "—"}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">utm_content</span><Badge variant="outline">{content || "—"}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">utm_term</span><Badge variant="outline">{term || "—"}</Badge></div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Saved Links */}
        {savedLinks.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="text-lg">Saved Links ({savedLinks.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {savedLinks.map(link => (
                <div key={link.id} className="flex items-center gap-2 p-3 rounded-lg border bg-card">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary" className="text-xs">{link.source}</Badge>
                      <Badge variant="outline" className="text-xs">{link.medium}</Badge>
                      <Badge className="text-xs">{link.campaign}</Badge>
                    </div>
                    <p className="text-xs font-mono text-muted-foreground truncate">{link.url}</p>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => { navigator.clipboard.writeText(link.url); toast({ title: "Copied!" }); }}>
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" asChild>
                    <a href={link.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-4 h-4" /></a>
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => removeLink(link.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default UTMBuilder;
