import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Copy, Sparkles, Loader2, FileText, MessageSquare, Mail, Mic, BookOpen, Globe, Recycle, ArrowRight } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Link } from "react-router-dom";
import { BRANDS } from "./constants";
import { DictationMicButton } from "@/components/DictationMicButton";

const CONTENT_TYPES = [
  { id: "social", label: "Social Post", icon: MessageSquare },
  { id: "blog", label: "Blog Draft", icon: FileText },
  { id: "email", label: "Email Content", icon: Mail },
  { id: "script", label: "Video Script", icon: Mic },
  { id: "leadmagnet", label: "Lead Magnet Outline", icon: BookOpen },
  { id: "landing", label: "Landing Page Copy", icon: Globe },
];

const ContentStudio = ({ initialTopic }: { initialTopic?: string } = {}) => {
  const [contentType, setContentType] = useState("social");
  const [brand, setBrand] = useState<string>(BRANDS[0]);
  const [topic, setTopic] = useState(initialTopic ?? "");
  const [output, setOutput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setIsLoading(true);
    setOutput("");
    try {
      const resp = await supabase.functions.invoke("engagement-ai", {
        body: {
          type: "marketing-agent",
          agentId: "zara",
          agentName: "Zara Quinn",
          agentRole: "Copywriter",
          agentTitle: "Content Studio",
          prompt: `Brand: ${brand}\nContent type: ${contentType}\nTopic/Brief: ${topic}\n\nWrite this content piece. Be persuasive, human, clear. No em dashes. Strong CTA.`,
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
      toast.error(err.message || "Generation failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Content Studio</h1>
        <p className="text-sm text-muted-foreground mt-1">Generate social posts, blogs, emails, scripts, and more</p>
      </div>

      {/* Remix Studio promo card */}
      <Link
        to="/admin/remix"
        className="group flex items-center justify-between gap-4 rounded-xl border border-accent/30 bg-gradient-to-r from-accent/10 via-accent/5 to-transparent p-5 hover:border-accent transition-all"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <Recycle className="w-5 h-5" />
          </div>
          <div>
            <p className="font-heading text-base font-bold text-foreground">Remix Studio</p>
            <p className="text-sm text-muted-foreground">Paste a YouTube URL, article, or text. Get posts tailored to every platform.</p>
          </div>
        </div>
        <ArrowRight className="w-5 h-5 text-accent transition-transform group-hover:translate-x-1" />
      </Link>

      {/* Content type selector */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {CONTENT_TYPES.map((ct) => {
          const Icon = ct.icon;
          return (
            <button
              key={ct.id}
              onClick={() => setContentType(ct.id)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-center ${
                contentType === ct.id
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border bg-card text-muted-foreground hover:border-accent/30"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{ct.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Select value={brand} onValueChange={setBrand}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="relative">
        <Textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Describe what you want to create, or tap the mic and say it..."
          rows={4}
          className="resize-none pr-12"
        />
        <DictationMicButton
          className="absolute right-2 bottom-2"
          onText={(t) => setTopic((prev) => (prev ? `${prev} ${t}` : t))}
          mergeText={(current, dictated) => (current ? `${current} ${dictated}` : dictated)}
          getCurrentText={() => topic}
          onReplace={(t) => setTopic(t)}
        />
      </div>

      <Button
        onClick={handleGenerate}
        disabled={isLoading || !topic.trim()}
        className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2"
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        Generate Content
      </Button>

      {output && (
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <p className="text-sm font-bold text-foreground">Generated Content</p>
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

export default ContentStudio;
