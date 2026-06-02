import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ManusPanel from "./ManusPanel";
import AgentsHub from "./AgentsHub";
import AppDevPoolReporter from "@/components/admin/AppDevPoolReporter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, XCircle, HelpCircle, KeyRound, RefreshCw, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type Provider =
  | "openai"
  | "anthropic"
  | "elevenlabs"
  | "perplexity"
  | "fal"
  | "heygen"
  | "replicate"
  | "hedra"
  | "manus"
  | "gamma";

interface Row {
  provider: Provider;
  enabled: boolean;
  last_status: "ok" | "fail" | "untested";
  last_tested_at: string | null;
  last_error: string | null;
}

const META: Record<Provider, { label: string; secret: string; description: string; bestFor: string; projectTypes: string[] }> = {
  openai: { label: "OpenAI", secret: "OPENAI_API_KEY", description: "GPT models for text and reasoning.", bestFor: "General writing, coding help, structured reasoning, and multipurpose assistants.", projectTypes: ["Chatbots", "copywriting", "analysis"] },
  anthropic: { label: "Anthropic Claude", secret: "ANTHROPIC_API_KEY", description: "Editorial layer and nuanced content.", bestFor: "Long form strategy, policy, coaching content, and careful review work.", projectTypes: ["Guides", "strategy docs", "quality review"] },
  elevenlabs: { label: "ElevenLabs", secret: "ELEVENLABS_API_KEY", description: "Text to speech and voice cloning.", bestFor: "Natural voiceovers, audio lessons, podcast clips, and narrated funnels.", projectTypes: ["Audiobooks", "training audio", "VSL narration"] },
  perplexity: { label: "Perplexity", secret: "PERPLEXITY_API_KEY", description: "AI search and research.", bestFor: "Current research, sourced summaries, market scans, and competitive intelligence.", projectTypes: ["Research briefs", "SEO research", "market reports"] },
  fal: { label: "FAL", secret: "FAL_KEY", description: "Image generation models.", bestFor: "Fast image generation, thumbnails, creative assets, and visual experiments.", projectTypes: ["Social graphics", "hero images", "ad visuals"] },
  heygen: { label: "Heygen", secret: "HEYGEN_API_KEY", description: "AI video avatars.", bestFor: "Presenter videos, spokesperson clips, onboarding videos, and product explainers.", projectTypes: ["VSLs", "training videos", "sales videos"] },
  replicate: { label: "Replicate", secret: "REPLICATE_API_TOKEN", description: "Hosted open source AI models.", bestFor: "Specialized model experiments, image tools, transcription, and niche AI workflows.", projectTypes: ["Prototypes", "custom media", "model testing"] },
  hedra: { label: "Hedra", secret: "HEDRA_API_KEY", description: "Avatar lip sync video.", bestFor: "Talking avatar clips, lip synced character videos, and short personality driven reels.", projectTypes: ["Reels", "avatar videos", "social clips"] },
  manus: { label: "Manus", secret: "MANUS_API_KEY", description: "Autonomous AI agent (manus.im).", bestFor: "Multi step agent tasks, research workflows, planning, and hands off project execution.", projectTypes: ["Agent workflows", "research tasks", "project plans"] },
  gamma: { label: "Gamma", secret: "GAMMA_API_KEY", description: "AI presentation and deck generator (gamma.app).", bestFor: "Slide decks, pitch presentations, training decks, and client facing visual reports.", projectTypes: ["Pitch decks", "workshops", "reports"] },
};

const ALL_PROVIDERS = Object.keys(META) as Provider[];

function StatusBadge({ status }: { status: Row["last_status"] }) {
  if (status === "ok") {
    return (
      <Badge variant="outline" className="gap-1 border-green-500/40 text-green-600">
        <CheckCircle2 className="h-3 w-3" /> OK
      </Badge>
    );
  }
  if (status === "fail") {
    return (
      <Badge variant="outline" className="gap-1 border-red-500/40 text-red-600">
        <XCircle className="h-3 w-3" /> Fail
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="gap-1 text-muted-foreground">
      <HelpCircle className="h-3 w-3" /> Untested
    </Badge>
  );
}

export default function AISettings() {
  const { checking, isAdmin } = useRequireAdmin();
  const { toast } = useToast();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [testingAll, setTestingAll] = useState(false);
  const [testing, setTesting] = useState<Record<string, boolean>>({});
  const [guideOpen, setGuideOpen] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("ai_provider_settings")
      .select("provider,enabled,last_status,last_tested_at,last_error")
      .order("provider");
    if (error) {
      toast({ title: "Failed to load", description: error.message, variant: "destructive" });
    } else {
      setRows((data ?? []) as Row[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin]);

  const toggleEnabled = async (provider: Provider, enabled: boolean) => {
    setRows((prev) => prev.map((r) => (r.provider === provider ? { ...r, enabled } : r)));
    const { error } = await supabase
      .from("ai_provider_settings")
      .update({ enabled })
      .eq("provider", provider);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      void load();
    }
  };

  const runTest = async (providers: Provider[]) => {
    const { data, error } = await supabase.functions.invoke("ai-provider-status", {
      body: { providers },
    });
    if (error) {
      toast({ title: "Test failed", description: error.message, variant: "destructive" });
      return;
    }
    const results = (data as { results: Record<string, { status: string; error: string | null; tested_at: string }> })?.results ?? {};
    const okCount = Object.values(results).filter((r) => r.status === "ok").length;
    toast({ title: "Test complete", description: `${okCount}/${Object.keys(results).length} providers OK` });
    void load();
  };

  const testOne = async (provider: Provider) => {
    setTesting((s) => ({ ...s, [provider]: true }));
    await runTest([provider]);
    setTesting((s) => ({ ...s, [provider]: false }));
  };

  const testAll = async () => {
    setTestingAll(true);
    await runTest(ALL_PROVIDERS);
    setTestingAll(false);
  };

  if (checking || !isAdmin) {
    return <div className="container py-12"><Skeleton className="h-64 w-full" /></div>;
  }

  return (
    <div className="container py-8 max-w-5xl">
      <Helmet>
        <title>AI Provider Settings | Admin</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold">AI Provider Settings</h1>
          <p className="text-muted-foreground mt-1">
            Enable or disable each AI provider and verify keys are working. Keys are stored as encrypted Lovable Cloud secrets.
          </p>
        </div>
        <Button onClick={testAll} disabled={testingAll || loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${testingAll ? "animate-spin" : ""}`} />
          Test all
        </Button>
      </div>

      <Tabs defaultValue="agents" className="w-full">
        <TabsList>
          <TabsTrigger value="agents">Agents Hub</TabsTrigger>
          <TabsTrigger value="providers">Providers</TabsTrigger>
          <TabsTrigger value="manus">Manus Cloud Computer</TabsTrigger>
          <TabsTrigger value="dev-pool">Dev Pool</TabsTrigger>
        </TabsList>

        <TabsContent value="agents" className="mt-6">
          <AgentsHub />
        </TabsContent>

        <TabsContent value="providers" className="mt-6">
          <Card className="mb-6">
            <CardHeader
              className="cursor-pointer select-none"
              onClick={() => setGuideOpen((v) => !v)}
            >
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-base">Which AI provider to use</CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={guideOpen ? "Collapse" : "Expand"}
                  aria-expanded={guideOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setGuideOpen((v) => !v);
                  }}
                >
                  {guideOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </div>
            </CardHeader>
            {guideOpen && (
              <CardContent className="grid gap-3 md:grid-cols-2">
                {ALL_PROVIDERS.map((p) => {
                  const meta = META[p];
                  return (
                    <div key={`guide-${p}`} className="rounded-lg border border-border/70 bg-muted/20 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="text-sm font-semibold">{meta.label}</h2>
                        <div className="flex flex-wrap justify-end gap-1">
                          {meta.projectTypes.map((type) => (
                            <Badge key={type} variant="secondary" className="text-[10px]">
                              {type}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">{meta.bestFor}</p>
                    </div>
                  );
                })}
              </CardContent>
            )}
          </Card>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-40 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {ALL_PROVIDERS.map((p) => {
                const row = rows.find((r) => r.provider === p) ?? {
                  provider: p,
                  enabled: true,
                  last_status: "untested" as const,
                  last_tested_at: null,
                  last_error: null,
                };
                const meta = META[p];
                return (
                  <Card key={p}>
                    <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
                      <CardTitle className="text-lg">{meta.label}</CardTitle>
                      <Switch
                        checked={row.enabled}
                        onCheckedChange={(v) => toggleEnabled(p, v)}
                        aria-label={`Enable ${meta.label}`}
                      />
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">{meta.description}</p>
                      <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Best use:</span> {meta.bestFor}</p>
                      <div className="flex items-center gap-2 flex-wrap text-sm">
                        <StatusBadge status={row.last_status} />
                        <code className="text-xs bg-muted px-2 py-0.5 rounded">{meta.secret}</code>
                        {row.last_tested_at && (
                          <span className="text-xs text-muted-foreground">
                            tested {new Date(row.last_tested_at).toLocaleString()}
                          </span>
                        )}
                      </div>
                      {row.last_error && (
                        <p className="text-xs text-red-600 break-words">{row.last_error}</p>
                      )}
                      <div className="flex gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => testOne(p)}
                          disabled={!!testing[p]}
                        >
                          <RefreshCw className={`h-3 w-3 mr-1 ${testing[p] ? "animate-spin" : ""}`} />
                          Test now
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          asChild
                        >
                          <a
                            href="https://supabase.com/dashboard"
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Add or rotate the key in Lovable Cloud secrets"
                          >
                            <KeyRound className="h-3 w-3 mr-1" />
                            Manage key
                            <ExternalLink className="h-3 w-3 ml-1" />
                          </a>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-base">How keys are managed</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>
                Keys are stored as encrypted secrets in Lovable Cloud and are only readable by edge functions on the server.
                They are never exposed to the browser.
              </p>
              <p>
                To add or rotate a key, open Lovable Cloud secrets, paste the value, and run "Test now" here to verify.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manus" className="mt-6">
          <ManusPanel />
        </TabsContent>

        <TabsContent value="dev-pool" className="mt-6">
          <AppDevPoolReporter />
        </TabsContent>
      </Tabs>
    </div>
  );
}
