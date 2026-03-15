import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SectionProps } from "./SectionProps";
import { Tag, Copy, Sparkles, RefreshCw, Check } from "lucide-react";
import { toast } from "sonner";

const SEPARATORS = [
  { value: "_", label: "Underscore (_)" },
  { value: "-", label: "Dash (-)" },
  { value: "|", label: "Pipe (|)" },
  { value: ".", label: "Dot (.)" },
];

const DATE_FORMATS = [
  { value: "YYYY-MM", label: "2026-03" },
  { value: "YYYYMMDD", label: "20260315" },
  { value: "MMM-YY", label: "Mar-26" },
  { value: "Q1-2026", label: "Q1-2026" },
];

const OBJECTIVES_SHORT = [
  "AWR", "TFC", "LGN", "WBR", "BCK", "SAL", "RTG", "APR",
];

const OBJECTIVES_MAP: Record<string, string> = {
  "Awareness": "AWR", "Traffic": "TFC", "Lead Generation": "LGN",
  "Webinar Registration": "WBR", "Booked Calls": "BCK", "Sales": "SAL",
  "Retargeting": "RTG", "App Promotion": "APR",
};

const PLATFORM_SHORT: Record<string, string> = {
  "Meta Ads": "META", "Google Ads": "GOOG", "LinkedIn Ads": "LKDN",
};

export function CampaignNamingSection({ draft }: SectionProps) {
  const [brand, setBrand] = useState(draft.strategy.brandName || "");
  const [platform, setPlatform] = useState(PLATFORM_SHORT[draft.strategy.platformChoice] || "META");
  const [objective, setObjective] = useState(OBJECTIVES_MAP[draft.strategy.objective] || "LGN");
  const [audience, setAudience] = useState("");
  const [offer, setOffer] = useState(draft.strategy.offerName || "");
  const [dateFormat, setDateFormat] = useState("YYYY-MM");
  const [separator, setSeparator] = useState("_");
  const [version, setVersion] = useState("v1");
  const [copied, setCopied] = useState<string | null>(null);

  const formatDate = (fmt: string) => {
    const d = new Date();
    switch (fmt) {
      case "YYYY-MM": return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      case "YYYYMMDD": return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
      case "MMM-YY": return `${d.toLocaleString("en", { month: "short" })}-${String(d.getFullYear()).slice(2)}`;
      case "Q1-2026": return `Q${Math.ceil((d.getMonth() + 1) / 3)}-${d.getFullYear()}`;
      default: return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    }
  };

  const clean = (s: string) => s.replace(/\s+/g, "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 12);

  const campaignName = useMemo(() => {
    const parts = [
      clean(brand) || "BRAND",
      platform,
      objective,
      clean(audience) || "AUD",
      clean(offer) || "OFFER",
      formatDate(dateFormat),
      version,
    ];
    return parts.join(separator);
  }, [brand, platform, objective, audience, offer, dateFormat, separator, version]);

  const adSetName = useMemo(() => {
    return [clean(brand) || "BRAND", platform, objective, clean(audience) || "AUD", formatDate(dateFormat), "AdSet01"].join(separator);
  }, [brand, platform, objective, audience, dateFormat, separator]);

  const adName = useMemo(() => {
    return [clean(brand) || "BRAND", platform, clean(offer) || "OFFER", version, "Ad01"].join(separator);
  }, [brand, platform, offer, version, separator]);

  const copyName = (name: string, label: string) => {
    navigator.clipboard.writeText(name);
    setCopied(label);
    toast.success(`${label} copied!`);
    setTimeout(() => setCopied(null), 2000);
  };

  const autofillFromDraft = () => {
    setBrand(draft.strategy.brandName || "");
    setPlatform(PLATFORM_SHORT[draft.strategy.platformChoice] || "META");
    setObjective(OBJECTIVES_MAP[draft.strategy.objective] || "LGN");
    setOffer(draft.strategy.offerName || "");
    setAudience(draft.audience.primaryAudience?.split(" ").slice(0, 2).join("") || "");
    toast.success("Auto-filled from campaign data");
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Tag className="w-5 h-5 text-primary" /> Campaign Naming System
          </CardTitle>
          <CardDescription>
            Stay organized across multiple offers and launches with structured naming conventions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Auto-fill button */}
          <Button variant="outline" size="sm" className="text-xs gap-1" onClick={autofillFromDraft}>
            <Sparkles className="w-3 h-3" /> Auto-fill from Campaign Data
          </Button>

          {/* Input fields */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Brand</Label>
              <Input value={brand} onChange={e => setBrand(e.target.value)} placeholder="CoachLyman" className="h-8 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Platform</Label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(PLATFORM_SHORT).map(([full, short]) => (
                    <SelectItem key={short} value={short} className="text-xs">{full} ({short})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Objective</Label>
              <Select value={objective} onValueChange={setObjective}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(OBJECTIVES_MAP).map(([full, short]) => (
                    <SelectItem key={short} value={short} className="text-xs">{full} ({short})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Audience</Label>
              <Input value={audience} onChange={e => setAudience(e.target.value)} placeholder="Coaches" className="h-8 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Offer</Label>
              <Input value={offer} onChange={e => setOffer(e.target.value)} placeholder="FreeGuide" className="h-8 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Version</Label>
              <Input value={version} onChange={e => setVersion(e.target.value)} placeholder="v1" className="h-8 text-xs" />
            </div>
          </div>

          {/* Format controls */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Label className="text-xs shrink-0">Separator:</Label>
              <Select value={separator} onValueChange={setSeparator}>
                <SelectTrigger className="h-7 w-32 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SEPARATORS.map(s => (
                    <SelectItem key={s.value} value={s.value} className="text-xs">{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-xs shrink-0">Date:</Label>
              <Select value={dateFormat} onValueChange={setDateFormat}>
                <SelectTrigger className="h-7 w-32 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DATE_FORMATS.map(f => (
                    <SelectItem key={f.value} value={f.value} className="text-xs">{f.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Generated names */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Generated Names</p>
            {[
              { label: "Campaign", name: campaignName, color: "border-primary/30 bg-primary/5" },
              { label: "Ad Set", name: adSetName, color: "border-accent/30 bg-accent/5" },
              { label: "Ad", name: adName, color: "border-secondary/30 bg-secondary/5" },
            ].map(item => (
              <div key={item.label} className={`flex items-center justify-between p-2.5 rounded-lg border ${item.color}`}>
                <div>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase">{item.label} Name</p>
                  <p className="text-sm font-mono font-medium mt-0.5 break-all">{item.name}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="shrink-0 h-7"
                  onClick={() => copyName(item.name, item.label)}
                >
                  {copied === item.label ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                </Button>
              </div>
            ))}
          </div>

          {/* Tips */}
          <div className="p-3 rounded-lg border-dashed border bg-muted/20">
            <p className="text-xs font-medium mb-1">💡 Naming Best Practices</p>
            <ul className="text-[11px] text-muted-foreground space-y-0.5">
              <li>• Keep names under 128 characters for platform compatibility</li>
              <li>• Use consistent separators across all campaigns</li>
              <li>• Include version numbers to track creative iterations</li>
              <li>• Date stamps help with reporting and cleanup</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
