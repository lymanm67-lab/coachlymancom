import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ExternalLink, Plus, Trash2, Wrench, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const TOOL_CATEGORIES = [
  {
    category: "Content & Copy",
    emoji: "✍️",
    tools: [
      { name: "ChatGPT", url: "https://chat.openai.com", icon_emoji: "🤖", description: "OpenAI Chat Assistant" },
      { name: "Gamma", url: "https://gamma.app/", icon_emoji: "📊", description: "AI Presentations & Docs" },
    ],
  },
  {
    category: "Video & Audio",
    emoji: "🎥",
    tools: [
      { name: "ElevenLabs", url: "https://elevenlabs.io/app/home", icon_emoji: "🔊", description: "AI Voice & TTS" },
      { name: "InVideo AI", url: "https://ai.invideo.io/workspace/19ada35e-b312-4db8-8de9-1be07122af4f/v40-copilot", icon_emoji: "🎬", description: "AI Video Creation" },
    ],
  },
  {
    category: "Design & Creative",
    emoji: "🎨",
    tools: [
      { name: "Canva", url: "https://www.canva.com", icon_emoji: "🎨", description: "Design & Graphics" },
    ],
  },
  {
    category: "Automation & Outreach",
    emoji: "⚡",
    tools: [
      { name: "ManyChat", url: "https://manychat.com", icon_emoji: "💬", description: "Chat Automation" },
    ],
  },
];

interface ToolLink {
  id: string;
  name: string;
  url: string;
  icon_emoji: string;
  description: string | null;
}

const AIToolbox = () => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", url: "", icon_emoji: "🔗", description: "" });
  const [fetching, setFetching] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const fetchMeta = useCallback(async (url: string) => {
    if (!url.startsWith("http")) return;
    setFetching(true);
    try {
      const { data, error } = await supabase.functions.invoke("fetch-url-meta", { body: { url } });
      if (!error && data) {
        setForm((prev) => ({
          ...prev,
          name: prev.name || data.title || "",
          description: prev.description || data.description || "",
        }));
      }
    } catch {
      // silent
    } finally {
      setFetching(false);
    }
  }, []);

  const handleUrlChange = (val: string) => {
    setForm((prev) => ({ ...prev, url: val }));
    clearTimeout(debounceRef.current);
    if (val.startsWith("http")) {
      debounceRef.current = setTimeout(() => fetchMeta(val), 600);
    }
  };

  const { data: customTools = [] } = useQuery({
    queryKey: ["ai-toolbox-links"],
    queryFn: async () => {
      const { data } = await supabase
        .from("ai_toolbox_links")
        .select("*")
        .order("sort_order");
      return (data || []) as ToolLink[];
    },
  });

  const addMut = useMutation({
    mutationFn: async (tool: typeof form) => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");
      const { error } = await supabase.from("ai_toolbox_links").insert({
        user_id: session.user.id,
        name: tool.name,
        url: tool.url,
        icon_emoji: tool.icon_emoji || "🔗",
        description: tool.description || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ai-toolbox-links"] });
      setOpen(false);
      setForm({ name: "", url: "", icon_emoji: "🔗", description: "" });
      toast({ title: "Tool added" });
    },
  });

  const deleteMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("ai_toolbox_links").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ai-toolbox-links"] });
      toast({ title: "Tool removed" });
    },
  });

  const ToolCard = ({ tool, isDefault, id }: { tool: { name: string; url: string; icon_emoji: string; description: string | null }; isDefault: boolean; id: string }) => (
    <a
      key={id}
      href={tool.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex items-start gap-4 p-5 rounded-xl border border-border bg-card hover:border-accent/40 hover:shadow-md transition-all"
    >
      <span className="text-3xl shrink-0">{tool.icon_emoji}</span>
      <div className="flex-1 min-w-0">
        <p className="font-heading text-sm font-bold text-foreground flex items-center gap-1.5">
          {tool.name}
          <ExternalLink className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </p>
        {tool.description && (
          <p className="text-xs text-muted-foreground mt-0.5">{tool.description}</p>
        )}
        {isDefault && (
          <span className="inline-block text-[10px] mt-1.5 px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">Built-in</span>
        )}
      </div>
      {!isDefault && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            deleteMut.mutate(id);
          }}
          className="absolute top-3 right-3 p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </a>
  );

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
            <Wrench className="w-6 h-6 text-accent" />
            AI Toolbox
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Quick-access your favorite AI tools — internal or external</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2">
              <Plus className="w-4 h-4" /> Add Tool
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add AI Tool Link</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 pt-2">
              <div className="relative">
                <Input placeholder="URL (https://...)" value={form.url} onChange={(e) => handleUrlChange(e.target.value)} />
                {fetching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />}
              </div>
              {fetching && <p className="text-xs text-muted-foreground">Auto-detecting title & description…</p>}
              <Input placeholder="Tool name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <div className="flex gap-2">
                <Input placeholder="Emoji icon" value={form.icon_emoji} onChange={(e) => setForm({ ...form, icon_emoji: e.target.value })} className="w-20" />
                <Input placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="flex-1" />
              </div>
              <Button
                className="w-full"
                disabled={!form.name || !form.url || addMut.isPending}
                onClick={() => addMut.mutate(form)}
              >
                {addMut.isPending ? "Adding..." : "Add Tool"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {TOOL_CATEGORIES.map((cat) => (
        <div key={cat.category} className="space-y-3">
          <h2 className="font-heading text-lg font-semibold text-foreground flex items-center gap-2">
            <span>{cat.emoji}</span> {cat.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cat.tools.map((tool, i) => (
              <ToolCard key={`default-${cat.category}-${i}`} tool={tool} isDefault={true} id={`default-${cat.category}-${i}`} />
            ))}
          </div>
        </div>
      ))}

      {customTools.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-heading text-lg font-semibold text-foreground flex items-center gap-2">
            <span>📌</span> My Custom Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {customTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} isDefault={false} id={tool.id} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIToolbox;
