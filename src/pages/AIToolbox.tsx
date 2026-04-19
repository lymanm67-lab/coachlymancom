import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ExternalLink, Plus, Trash2, Wrench, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const TOOL_CATEGORIES = [
  {
    category: "Content & Copy",
    emoji: "✍️",
    gradient: "from-violet-600/30 via-fuchsia-500/25 to-purple-600/20",
    border: "border-violet-400/40",
    badge: "bg-violet-500/30 text-violet-200",
    iconBg: "bg-gradient-to-br from-violet-500/30 to-fuchsia-500/20 ring-1 ring-violet-400/30",
    headerColor: "text-violet-300",
    hoverBorder: "hover:border-violet-400/60",
    tools: [
      { name: "ChatGPT", url: "https://chat.openai.com", icon_emoji: "🤖", description: "OpenAI Chat Assistant" },
      { name: "Claude", url: "https://claude.ai/new", icon_emoji: "🟠", description: "Anthropic AI Assistant" },
      { name: "Gamma", url: "https://gamma.app/", icon_emoji: "📊", description: "AI Presentations & Docs" },
      { name: "Manus", url: "https://manus.ai", icon_emoji: "🧠", description: "AI Action Engine for Tasks & Workflows" },
    ],
  },
  {
    category: "Video & Audio",
    emoji: "🎥",
    gradient: "from-rose-600/30 via-orange-500/25 to-pink-600/20",
    border: "border-rose-400/40",
    badge: "bg-rose-500/30 text-rose-200",
    iconBg: "bg-gradient-to-br from-rose-500/30 to-orange-500/20 ring-1 ring-rose-400/30",
    headerColor: "text-rose-300",
    hoverBorder: "hover:border-rose-400/60",
    tools: [
      { name: "ElevenLabs", url: "https://elevenlabs.io/app/home", icon_emoji: "🔊", description: "AI Voice & TTS" },
      { name: "InVideo AI", url: "https://ai.invideo.io/workspace/19ada35e-b312-4db8-8de9-1be07122af4f/v40-copilot", icon_emoji: "🎬", description: "AI Video Creation" },
      { name: "HeyGen", url: "https://www.heygen.com", icon_emoji: "🎭", description: "AI Video Avatars & Dubbing" },
      { name: "Suno", url: "https://suno.com", icon_emoji: "🎵", description: "AI Music Generation" },
    ],
  },
  {
    category: "Design & Creative",
    emoji: "🎨",
    gradient: "from-cyan-600/30 via-teal-500/25 to-sky-600/20",
    border: "border-cyan-400/40",
    badge: "bg-cyan-500/30 text-cyan-200",
    iconBg: "bg-gradient-to-br from-cyan-500/30 to-teal-500/20 ring-1 ring-cyan-400/30",
    headerColor: "text-cyan-300",
    hoverBorder: "hover:border-cyan-400/60",
    tools: [
      { name: "Canva", url: "https://www.canva.com", icon_emoji: "🎨", description: "Design & Graphics" },
    ],
  },
  {
    category: "Automation & Outreach",
    emoji: "⚡",
    gradient: "from-amber-600/30 via-yellow-500/25 to-orange-600/20",
    border: "border-amber-400/40",
    badge: "bg-amber-500/30 text-amber-200",
    iconBg: "bg-gradient-to-br from-amber-500/30 to-yellow-500/20 ring-1 ring-amber-400/30",
    headerColor: "text-amber-300",
    hoverBorder: "hover:border-amber-400/60",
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
    const normalizedUrl = val.startsWith("http") ? val : val.includes(".") ? `https://${val}` : "";
    if (normalizedUrl) {
      debounceRef.current = setTimeout(() => fetchMeta(normalizedUrl), 800);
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
      const normalizedUrl = tool.url.startsWith("http") ? tool.url : `https://${tool.url}`;
      const { error } = await supabase.from("ai_toolbox_links").insert({
        user_id: session.user.id,
        name: tool.name,
        url: normalizedUrl,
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
    onError: (err) => {
      toast({ title: "Error adding tool", description: err.message, variant: "destructive" });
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

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-accent/30 to-primary/20 ring-1 ring-accent/40 shadow-lg shadow-accent/10">
              <Wrench className="w-6 h-6 text-accent" />
            </div>
            <span className="text-foreground tracking-tight antialiased">AI Toolbox</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5 ml-14">Quick-access your favorite AI tools — internal or external</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-accent to-accent/80 hover:from-accent/90 hover:to-accent/70 text-accent-foreground font-semibold gap-2 shadow-lg shadow-accent/25 border border-accent/30">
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

      {/* Category Grid — 2x2 balanced layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {TOOL_CATEGORIES.map((cat, catIdx) => (
          <motion.div
            key={cat.category}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: catIdx * 0.08 }}
            className={`rounded-2xl border ${cat.border} bg-gradient-to-br ${cat.gradient} p-5 space-y-4 shadow-lg shadow-black/10`}
          >
            <div className="flex items-center gap-2.5">
              <div className={`w-9 h-9 rounded-lg ${cat.iconBg} flex items-center justify-center`}>
                <span className="text-lg">{cat.emoji}</span>
              </div>
              <h2 className={`font-heading text-base font-bold ${cat.headerColor}`}>{cat.category}</h2>
              <span className={`ml-auto text-[10px] font-semibold px-2.5 py-1 rounded-full ${cat.badge}`}>
                {cat.tools.length} tool{cat.tools.length > 1 ? "s" : ""}
              </span>
            </div>
            <div className="space-y-2.5">
              {cat.tools.map((tool, i) => (
                <a
                  key={i}
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex items-center gap-3.5 p-3.5 rounded-xl bg-card/70 backdrop-blur-sm border border-border/40 ${cat.hoverBorder} hover:bg-card/95 hover:shadow-lg hover:scale-[1.01] transition-all duration-200`}
                >
                  <div className={`w-10 h-10 rounded-lg ${cat.iconBg} flex items-center justify-center text-xl shrink-0`}>
                    {tool.icon_emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground flex items-center gap-1.5 antialiased tracking-tight">
                      {tool.name}
                      <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </p>
                    <p className="text-xs text-muted-foreground">{tool.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Custom Tools */}
      {customTools.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 to-green-500/20 p-5 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">📌</span>
            <h2 className="font-heading text-base font-bold text-foreground">My Custom Tools</h2>
            <span className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
              {customTools.length} tool{customTools.length > 1 ? "s" : ""}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {customTools.map((tool) => (
              <a
                key={tool.id}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex items-center gap-3.5 p-3.5 rounded-xl bg-card/60 backdrop-blur-sm border border-border/50 hover:border-accent/40 hover:bg-card/90 hover:shadow-lg transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-500/15 flex items-center justify-center text-xl shrink-0">
                  {tool.icon_emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground flex items-center gap-1.5 antialiased tracking-tight">
                    {tool.name}
                    <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </p>
                  {tool.description && <p className="text-xs text-muted-foreground">{tool.description}</p>}
                </div>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    deleteMut.mutate(tool.id);
                  }}
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </a>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default AIToolbox;
