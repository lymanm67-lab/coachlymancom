import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Target, Plus, Trash2 } from "lucide-react";

interface IcpTemplate {
  id: string;
  name: string;
  description: string | null;
  filters: Record<string, string>;
  is_seed: boolean;
  owner_user_id: string | null;
}

interface Props {
  currentFilters: Record<string, string>;
  onLoad: (filters: Record<string, string>) => void;
}

export function ProspectIcpTemplates({ currentFilters, onLoad }: Props) {
  const { toast } = useToast();
  const [templates, setTemplates] = useState<IcpTemplate[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const load = async () => {
    const { data } = await supabase
      .from("prospect_icp_templates")
      .select("*")
      .order("is_seed", { ascending: false })
      .order("created_at", { ascending: false });
    setTemplates((data ?? []) as IcpTemplate[]);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!name.trim()) return;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      toast({ title: "Sign in required", variant: "destructive" });
      return;
    }
    const { error } = await supabase.from("prospect_icp_templates").insert({
      owner_user_id: u.user.id,
      name: name.trim(),
      description: description.trim() || null,
      filters: currentFilters,
      is_seed: false,
    });
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "ICP template saved" });
    setName(""); setDescription(""); setOpen(false);
    load();
  };

  const remove = async (id: string) => {
    await supabase.from("prospect_icp_templates").delete().eq("id", id);
    load();
  };

  return (
    <Card className="p-4 border-amber-500/20 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-amber-400" />
          <span className="font-semibold text-sm">ICP Templates</span>
          <span className="text-xs text-muted-foreground">— Ideal Customer Profile presets</span>
        </div>
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4 mr-1" /> Save current as ICP
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {templates.length === 0 && (
          <p className="text-xs text-muted-foreground">No templates yet.</p>
        )}
        {templates.map((t) => (
          <div key={t.id} className="flex items-center gap-1 border border-border rounded-md bg-muted/30">
            <Button size="sm" variant="ghost" className="h-8" onClick={() => onLoad(t.filters)} title={t.description ?? ""}>
              {t.is_seed && <span className="text-amber-400 mr-1">★</span>}
              {t.name}
            </Button>
            {!t.is_seed && (
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => remove(t.id)}>
                <Trash2 className="w-3 h-3 text-destructive" />
              </Button>
            )}
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save current filters as ICP template</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Template name (e.g. SaaS Founders — NYC)" value={name} onChange={(e) => setName(e.target.value)} />
            <Textarea placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={!name.trim()}>Save Template</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
