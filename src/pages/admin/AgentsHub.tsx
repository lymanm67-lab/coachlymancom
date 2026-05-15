import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ExternalLink,
  Loader2,
  Play,
  Sparkles,
  Brain,
  Search,
  Mic,
  Video,
  Image as ImageIcon,
  Bot,
  Presentation,
  Headphones,
  UserSearch,
  Wand2,
  Film,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type Provider = "openai" | "anthropic" | "perplexity" | "lovable";

interface Agent {
  id: string;
  name: string;
  tagline: string;
  bestFor: string;
  url: string;
  icon: LucideIcon;
  accent: string;
  // If set, shows inline prompt runner using agent-prompt edge function
  apiProvider?: Provider;
  apiModel?: string;
  // If set, embeds a child panel route (Manus has its own)
  embedRoute?: string;
}

const AGENTS: Agent[] = [
  {
    id: "chatgpt",
    name: "ChatGPT (OpenAI)",
    tagline: "General reasoning and writing",
    bestFor: "Drafting copy, code help, structured analysis, brainstorming.",
    url: "https://chat.openai.com",
    icon: Sparkles,
    accent: "text-emerald-500",
    apiProvider: "openai",
    apiModel: "gpt-4o-mini",
  },
  {
    id: "claude",
    name: "Claude (Anthropic)",
    tagline: "Long form and editorial",
    bestFor: "Strategy docs, careful review, coaching content, nuanced writing.",
    url: "https://claude.ai",
    icon: Brain,
    accent: "text-amber-500",
    apiProvider: "anthropic",
    apiModel: "claude-3-5-haiku-20241022",
  },
  {
    id: "gemini",
    name: "Gemini (via Lovable AI)",
    tagline: "Fast multimodal",
    bestFor: "Quick responses, large context, multimodal text plus image tasks.",
    url: "https://gemini.google.com",
    icon: Wand2,
    accent: "text-blue-500",
    apiProvider: "lovable",
    apiModel: "google/gemini-2.5-flash",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    tagline: "Grounded web research",
    bestFor: "Live research with sources, market scans, competitive intel.",
    url: "https://www.perplexity.ai",
    icon: Search,
    accent: "text-teal-500",
    apiProvider: "perplexity",
    apiModel: "sonar",
  },
  {
    id: "manus",
    name: "Manus",
    tagline: "Autonomous task agent",
    bestFor: "Multi step research and project execution.",
    url: "https://manus.im",
    icon: Bot,
    accent: "text-violet-500",
    embedRoute: "manus",
  },
  {
    id: "elevenlabs",
    name: "ElevenLabs",
    tagline: "Voice and TTS",
    bestFor: "Voiceovers, audio lessons, podcast clips, narration.",
    url: "https://elevenlabs.io",
    icon: Mic,
    accent: "text-pink-500",
  },
  {
    id: "heygen",
    name: "HeyGen",
    tagline: "AI video avatars",
    bestFor: "Presenter videos, sales videos, training clips.",
    url: "https://app.heygen.com",
    icon: Video,
    accent: "text-rose-500",
  },
  {
    id: "hedra",
    name: "Hedra",
    tagline: "Lip sync avatar video",
    bestFor: "Talking avatar reels, character driven shorts.",
    url: "https://www.hedra.com",
    icon: Film,
    accent: "text-orange-500",
  },
  {
    id: "gamma",
    name: "Gamma",
    tagline: "AI presentations",
    bestFor: "Pitch decks, training slides, client reports.",
    url: "https://gamma.app",
    icon: Presentation,
    accent: "text-yellow-500",
  },
  {
    id: "jellypod",
    name: "Jellypod",
    tagline: "AI podcast generator",
    bestFor: "Episode generation and publishing pipelines.",
    url: "https://jellypod.ai",
    icon: Headphones,
    accent: "text-cyan-500",
  },
  {
    id: "creatify",
    name: "Creatify",
    tagline: "AI ads and product video",
    bestFor: "Avatar ads, product video, ad clone workflows.",
    url: "https://creatify.ai",
    icon: Film,
    accent: "text-fuchsia-500",
  },
  {
    id: "fal",
    name: "FAL",
    tagline: "Fast image models",
    bestFor: "Hero images, ad visuals, creative graphics.",
    url: "https://fal.ai",
    icon: ImageIcon,
    accent: "text-indigo-500",
  },
  {
    id: "hunter",
    name: "Hunter.io",
    tagline: "Email finder",
    bestFor: "Primary email and contact enrichment.",
    url: "https://hunter.io",
    icon: UserSearch,
    accent: "text-green-600",
  },
  {
    id: "apollo",
    name: "Apollo.io",
    tagline: "Sales intelligence",
    bestFor: "Lead enrichment fallback and prospect research.",
    url: "https://app.apollo.io",
    icon: UserSearch,
    accent: "text-sky-500",
  },
];

function AgentCard({ agent, onLaunch }: { agent: Agent; onLaunch: (a: Agent) => void }) {
  const Icon = agent.icon;
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div className={`rounded-md bg-muted p-2 ${agent.accent}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base leading-tight">{agent.name}</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">{agent.tagline}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-3">
        <p className="text-sm text-muted-foreground flex-1">{agent.bestFor}</p>
        <div className="flex items-center gap-2 flex-wrap">
          {agent.apiProvider && (
            <Badge variant="secondary" className="text-[10px]">Inline prompt</Badge>
          )}
          {agent.embedRoute && (
            <Badge variant="secondary" className="text-[10px]">Has full panel</Badge>
          )}
        </div>
        <div className="flex gap-2">
          {agent.apiProvider ? (
            <Button size="sm" className="flex-1" onClick={() => onLaunch(agent)}>
              <Play className="h-3.5 w-3.5 mr-1.5" /> Run prompt
            </Button>
          ) : (
            <Button size="sm" className="flex-1" asChild>
              <a href={agent.url} target="_blank" rel="noopener noreferrer">
                Open <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
              </a>
            </Button>
          )}
          {agent.apiProvider && (
            <Button size="sm" variant="outline" asChild>
              <a href={agent.url} target="_blank" rel="noopener noreferrer" aria-label="Open site">
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function AgentsHub() {
  const { toast } = useToast();
  const [active, setActive] = useState<Agent | null>(null);
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState("");
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<string>("");
  const [citations, setCitations] = useState<string[]>([]);

  const openRunner = (agent: Agent) => {
    setActive(agent);
    setPrompt("");
    setOutput("");
    setCitations([]);
    setModel(agent.apiModel || "");
  };

  const run = async () => {
    if (!active?.apiProvider) return;
    if (!prompt.trim()) {
      toast({ title: "Add a prompt first", variant: "destructive" });
      return;
    }
    setRunning(true);
    setOutput("");
    setCitations([]);
    try {
      const { data, error } = await supabase.functions.invoke("agent-prompt", {
        body: {
          provider: active.apiProvider,
          prompt: prompt.trim(),
          model: model || active.apiModel,
        },
      });
      if (error) throw error;
      const r = data as { ok: boolean; result?: unknown; error?: string };
      if (!r.ok) throw new Error(r.error || "Run failed");
      if (typeof r.result === "string") {
        setOutput(r.result);
      } else if (r.result && typeof r.result === "object") {
        const obj = r.result as { text?: string; citations?: string[] };
        setOutput(obj.text ?? JSON.stringify(r.result, null, 2));
        setCitations(obj.citations ?? []);
      }
      toast({ title: `${active.name} responded` });
    } catch (e) {
      toast({
        title: "Run failed",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">All AI agents in one place</CardTitle>
          <p className="text-sm text-muted-foreground">
            Quick launch every connected AI agent. Cards with "Inline prompt" can run a one shot
            prompt right here using your stored keys. Others open the agent in a new tab.
          </p>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {AGENTS.map((a) => (
          <AgentCard key={a.id} agent={a} onLaunch={openRunner} />
        ))}
      </div>

      {active?.apiProvider && (
        <Card className="border-primary/40">
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <active.icon className={`h-5 w-5 ${active.accent}`} />
                Run prompt with {active.name}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Routed through the <code className="text-xs bg-muted px-1 py-0.5 rounded">agent-prompt</code> edge function.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setActive(null)}>Close</Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <label className="text-xs font-medium text-muted-foreground">Model (optional override)</label>
              <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder={active.apiModel} />
            </div>
            <Textarea
              rows={5}
              placeholder="Type a prompt..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={run} disabled={running}>
                {running ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Play className="h-4 w-4 mr-2" />}
                Run
              </Button>
            </div>
            {output && (
              <div className="rounded-md border border-border bg-muted/30 p-3 space-y-2">
                <pre className="text-xs whitespace-pre-wrap break-words max-h-96 overflow-auto">{output}</pre>
                {citations.length > 0 && (
                  <div className="space-y-1 pt-2 border-t border-border">
                    <p className="text-xs font-medium">Sources:</p>
                    <ul className="text-xs space-y-0.5">
                      {citations.map((c, i) => (
                        <li key={i}>
                          <a href={c} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">
                            {c}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
