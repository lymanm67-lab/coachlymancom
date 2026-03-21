import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Palette, Copy, Sparkles, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { BRANDS } from "./constants";

const ASSET_TYPES = [
  "Social Media Ad", "Thumbnail (YouTube/Blog)", "Lead Magnet Cover",
  "Instagram Story/Reel", "Facebook Ad Creative", "LinkedIn Banner",
  "App Store Screenshot", "PDF Header/Footer", "Email Header Image",
  "Event Promo Graphic",
];

const AssetBriefBuilder = () => {
  const [assetType, setAssetType] = useState(ASSET_TYPES[0]);
  const [brand, setBrand] = useState<string>(BRANDS[0]);
  const [goal, setGoal] = useState("");
  const [output, setOutput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!goal.trim()) return;
    setIsLoading(true);
    setOutput("");
    try {
      const resp = await supabase.functions.invoke("engagement-ai", {
        body: {
          type: "marketing-agent",
          agentId: "kai",
          agentName: "Kai Rivers",
          agentRole: "Graphic Designer",
          agentTitle: "Visual Direction",
          prompt: `Brand: ${brand}\nAsset Type: ${assetType}\nGoal: ${goal}\n\nCreate a detailed design brief including:\n1. Visual direction and mood\n2. Detailed image generation prompt\n3. Color palette suggestions\n4. Text overlay / CTA elements\n5. Recommended dimensions\n6. Do's and Don'ts`,
        },
      });
      if (resp.error) throw resp.error;

      const reader = resp.data instanceof ReadableStream ? resp.data.getReader() : null;
      if (reader) {
        const decoder = new TextDecoder();
        let buffer = "";
        let fullText = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let idx: number;
          while ((idx = buffer.indexOf("\n")) !== -1) {
            let line = buffer.slice(0, idx);
            buffer = buffer.slice(idx + 1);
            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (!line.startsWith("data: ")) continue;
            const json = line.slice(6).trim();
            if (json === "[DONE]") break;
            try {
              const p = JSON.parse(json);
              const c = p.choices?.[0]?.delta?.content;
              if (c) { fullText += c; setOutput(fullText); }
            } catch {}
          }
        }
      } else {
        setOutput(resp.data?.text || JSON.stringify(resp.data));
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to generate brief");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Asset Brief Builder</h1>
        <p className="text-sm text-muted-foreground mt-1">Generate visual prompts and design briefs for any asset type</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Select value={brand} onValueChange={setBrand}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={assetType} onValueChange={setAssetType}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {ASSET_TYPES.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Textarea
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
        placeholder="Describe the goal, campaign context, or visual direction..."
        rows={4}
        className="resize-none"
      />

      <Button
        onClick={handleGenerate}
        disabled={isLoading || !goal.trim()}
        className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2"
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Palette className="w-4 h-4" />}
        Generate Design Brief
      </Button>

      {output && (
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <p className="text-sm font-bold text-foreground">Design Brief</p>
            <Button variant="ghost" size="sm" onClick={() => { navigator.clipboard.writeText(output); toast.success("Copied"); }}>
              <Copy className="w-3.5 h-3.5 mr-1" /> Copy
            </Button>
          </div>
          <div className="p-5 prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown>{output}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetBriefBuilder;
