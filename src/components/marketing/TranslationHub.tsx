import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Globe, Copy, Sparkles, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { BRANDS } from "./constants";

const LANGUAGES = [
  "Spanish", "French", "Portuguese", "German", "Italian",
  "Mandarin Chinese", "Japanese", "Korean", "Arabic", "Hindi",
  "Haitian Creole", "Swahili",
];

const TranslationHub = () => {
  const [sourceText, setSourceText] = useState("");
  const [targetLang, setTargetLang] = useState("Spanish");
  const [audience, setAudience] = useState("");
  const [brand, setBrand] = useState<string>(BRANDS[0]);
  const [output, setOutput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    setIsLoading(true);
    setOutput("");
    try {
      const resp = await supabase.functions.invoke("engagement-ai", {
        body: {
          type: "marketing-agent",
          agentId: "luca",
          agentName: "Luca Voss",
          agentRole: "Translator",
          agentTitle: "Localization",
          prompt: `Brand: ${brand}\nTarget Language: ${targetLang}\nAudience: ${audience || "General"}\n\nTranslate and localize this content. Preserve the intent, emotional tone, and CTA strength. Flag any phrases that needed cultural adaptation.\n\nSource text:\n${sourceText}`,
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
      toast.error(err.message || "Translation failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Translation Hub</h1>
        <p className="text-sm text-muted-foreground mt-1">Localize content while preserving brand voice and conversion</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Select value={brand} onValueChange={setBrand}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={targetLang} onValueChange={setTargetLang}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
        <input
          value={audience}
          onChange={(e) => setAudience(e.target.value)}
          placeholder="Target audience (optional)"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <Textarea
        value={sourceText}
        onChange={(e) => setSourceText(e.target.value)}
        placeholder="Paste your source content here..."
        rows={6}
        className="resize-none"
      />

      <Button
        onClick={handleTranslate}
        disabled={isLoading || !sourceText.trim()}
        className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2"
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
        Translate & Localize
      </Button>

      {output && (
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <p className="text-sm font-bold text-foreground">Translated Output ({targetLang})</p>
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

export default TranslationHub;
