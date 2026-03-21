import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { BookmarkPlus, Copy, Search, Trash2, Tag } from "lucide-react";
import { AI_AGENTS, BRANDS } from "./constants";

interface SavedPrompt {
  id: string;
  title: string;
  prompt: string;
  agent: string;
  brand: string;
  category: string;
  createdAt: string;
}

const CATEGORIES = ["Strategy", "Copy", "Email", "Social", "PR", "Design", "Launch", "Feedback", "Translation", "Other"];

const PromptVault = () => {
  const [prompts, setPrompts] = useState<SavedPrompt[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("mktg-prompt-vault") || "[]");
    } catch { return []; }
  });
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterAgent, setFilterAgent] = useState("all");
  const [filterBrand, setFilterBrand] = useState("all");

  // Form state
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [agent, setAgent] = useState(AI_AGENTS[0].id);
  const [brand, setBrand] = useState<string>(BRANDS[0]);
  const [category, setCategory] = useState("Other");

  const savePrompts = (updated: SavedPrompt[]) => {
    setPrompts(updated);
    localStorage.setItem("mktg-prompt-vault", JSON.stringify(updated));
  };

  const handleSave = () => {
    if (!title.trim() || !prompt.trim()) return;
    const newPrompt: SavedPrompt = {
      id: crypto.randomUUID(),
      title, prompt, agent, brand, category,
      createdAt: new Date().toISOString(),
    };
    savePrompts([newPrompt, ...prompts]);
    setTitle(""); setPrompt(""); setShowForm(false);
    toast.success("Prompt saved to vault");
  };

  const handleDelete = (id: string) => {
    savePrompts(prompts.filter((p) => p.id !== id));
    toast.success("Prompt removed");
  };

  const filtered = prompts.filter((p) => {
    if (search && !p.title.toLowerCase().includes(search.toLowerCase()) && !p.prompt.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterAgent !== "all" && p.agent !== filterAgent) return false;
    if (filterBrand !== "all" && p.brand !== filterBrand) return false;
    return true;
  });

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Prompt Vault</h1>
          <p className="text-sm text-muted-foreground mt-1">Store and organize your best prompts by agent, brand, and category</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2">
          <BookmarkPlus className="w-4 h-4" /> Save Prompt
        </Button>
      </div>

      {showForm && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Prompt title" />
          <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Your prompt..." rows={4} className="resize-none" />
          <div className="grid grid-cols-3 gap-3">
            <Select value={agent} onValueChange={setAgent}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {AI_AGENTS.map((a) => <SelectItem key={a.id} value={a.id}>{a.icon} {a.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={brand} onValueChange={setBrand}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleSave} className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">Save to Vault</Button>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search prompts..." className="pl-9" />
        </div>
        <Select value={filterAgent} onValueChange={setFilterAgent}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="All Agents" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Agents</SelectItem>
            {AI_AGENTS.map((a) => <SelectItem key={a.id} value={a.id}>{a.icon} {a.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterBrand} onValueChange={setFilterBrand}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="All Brands" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Brands</SelectItem>
            {BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Prompt list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <Tag className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">{prompts.length === 0 ? "No saved prompts yet" : "No prompts match your filters"}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const agentData = AI_AGENTS.find((a) => a.id === p.agent);
            return (
              <div key={p.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base">{agentData?.icon}</span>
                      <h3 className="font-heading text-sm font-bold text-foreground truncate">{p.title}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{p.prompt}</p>
                    <div className="flex gap-2 mt-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-muted text-muted-foreground">{p.brand}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-accent/10 text-accent">{p.category}</span>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { navigator.clipboard.writeText(p.prompt); toast.success("Copied"); }}>
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(p.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PromptVault;
