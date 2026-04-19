import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Sparkles, Globe, Send, ExternalLink, Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAIRouter, AI_PROVIDERS } from "@/hooks/useAIRouter";
import ReactMarkdown from "react-markdown";
import { QuerySuggestionsDropdown } from "@/components/marketing/research/QuerySuggestionsDropdown";

const ResearchPanel = ({
  title,
  icon: Icon,
  accent,
  provider,
  defaultModel,
  models,
  showRecency = false,
  prompt,
}: {
  title: string;
  icon: typeof Sparkles;
  accent: string;
  provider: "openai" | "perplexity";
  defaultModel: string;
  models: { id: string; label: string }[];
  showRecency?: boolean;
  prompt: string;
}) => {
  const [model, setModel] = useState(defaultModel);
  const [recency, setRecency] = useState<"day" | "week" | "month" | "year">("month");
  const { response, citations, loading, error, generate } = useAIRouter();

  const run = async () => {
    if (!prompt.trim()) {
      toast.error("Enter a research question first");
      return;
    }
    try {
      await generate({
        provider,
        model,
        system: provider === "perplexity"
          ? "You are a precise research assistant. Cite sources. Be concise but thorough."
          : "You are a senior business strategist. Provide structured, actionable analysis. Avoid em-dashes.",
        messages: [{ role: "user", content: prompt }],
        ...(showRecency ? { search_recency_filter: recency } : {}),
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    }
  };

  return (
    <Card className="flex flex-col h-full">
      <div className={`p-4 border-b border-border flex items-center justify-between ${accent}`}>
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5" />
          <h2 className="font-semibold">{title}</h2>
        </div>
        <Badge variant="outline" className="text-xs">{provider}</Badge>
      </div>

      <div className="p-4 space-y-3 border-b border-border">
        <div className="flex flex-wrap gap-2">
          <Select value={model} onValueChange={setModel}>
            <SelectTrigger className="h-8 text-xs flex-1 min-w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {models.map((m) => <SelectItem key={m.id} value={m.id}>{m.label}</SelectItem>)}
            </SelectContent>
          </Select>
          {showRecency && (
            <Select value={recency} onValueChange={(v) => setRecency(v as typeof recency)}>
              <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Past day</SelectItem>
                <SelectItem value="week">Past week</SelectItem>
                <SelectItem value="month">Past month</SelectItem>
                <SelectItem value="year">Past year</SelectItem>
              </SelectContent>
            </Select>
          )}
          <Button size="sm" onClick={run} disabled={loading} className="h-8">
            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
            <span className="ml-1">Run</span>
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 min-h-[300px]">
        {error && <p className="text-sm text-destructive">{error}</p>}
        {!response && !loading && !error && (
          <p className="text-sm text-muted-foreground italic">
            {provider === "perplexity"
              ? "Ask anything that needs current web data, trends, or citations."
              : "Ask for analysis, copy, strategy, or structured reasoning."}
          </p>
        )}
        {response && (
          <div className="prose prose-sm prose-invert max-w-none">
            <ReactMarkdown>{response}</ReactMarkdown>
          </div>
        )}
        {citations.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs font-semibold mb-2 text-muted-foreground">Sources</p>
            <ul className="space-y-1">
              {citations.map((url, i) => (
                <li key={i}>
                  <a href={url} target="_blank" rel="noreferrer"
                     className="text-xs text-primary hover:underline flex items-start gap-1">
                    <ExternalLink className="w-3 h-3 mt-0.5 shrink-0" />
                    <span className="break-all">{url}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {response && (
        <div className="p-3 border-t border-border">
          <Button size="sm" variant="ghost" className="text-xs h-7"
            onClick={() => { navigator.clipboard.writeText(response); toast.success("Copied"); }}>
            <Copy className="w-3 h-3 mr-1" /> Copy result
          </Button>
        </div>
      )}
    </Card>
  );
};

export default function AIResearchHub() {
  const [prompt, setPrompt] = useState("");

  const openai = AI_PROVIDERS.find(p => p.id === "openai")!;
  const ppx = AI_PROVIDERS.find(p => p.id === "perplexity")!;

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      <div>
        <Link to="/admin/marketing" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2">
          <ArrowLeft className="w-3 h-3" /> Marketing Dept
        </Link>
        <h1 className="font-heading text-2xl font-bold">AI Research Hub</h1>
        <p className="text-sm text-muted-foreground">
          Run the same question through ChatGPT (analysis) and Perplexity (live web with citations) side-by-side.
        </p>
      </div>

      <Card className="p-4">
        <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
          <label className="text-sm font-medium">Research question or prompt</label>
          <QuerySuggestionsDropdown
            context="ai_research"
            topic="business coaching, leadership, faith-based content, and DODD compliance"
            onPick={(q) => setPrompt(q)}
          />
        </div>
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. What's the current TikTok engagement rate benchmark for B2B coaches in 2025? Include trends and 3 actionable recommendations."
          rows={3}
          className="resize-none"
        />
        <p className="text-xs text-muted-foreground mt-2">
          Tip: Use Perplexity for anything time-sensitive or needing sources. Use ChatGPT for analysis, copy, or structured output.
        </p>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <ResearchPanel
          title="ChatGPT Analysis"
          icon={Sparkles}
          accent="bg-emerald-500/5"
          provider="openai"
          defaultModel={openai.defaultModel}
          models={openai.models}
          prompt={prompt}
        />
        <ResearchPanel
          title="Perplexity Web Research"
          icon={Globe}
          accent="bg-sky-500/5"
          provider="perplexity"
          defaultModel={ppx.defaultModel}
          models={ppx.models}
          showRecency
          prompt={prompt}
        />
      </div>
    </div>
  );
}
