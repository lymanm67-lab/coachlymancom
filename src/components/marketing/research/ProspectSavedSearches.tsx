import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bookmark, Save, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SavedSearch {
  id: string;
  name: string;
  filters: Record<string, string>;
}

interface Props {
  currentFilters: Record<string, string>;
  onLoad: (filters: Record<string, string>) => void;
}

export function ProspectSavedSearches({ currentFilters, onLoad }: Props) {
  const { toast } = useToast();
  const [items, setItems] = useState<SavedSearch[]>([]);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data } = await supabase
      .from("prospect_saved_searches")
      .select("id, name, filters")
      .eq("user_id", u.user.id)
      .order("updated_at", { ascending: false });
    setItems((data ?? []) as SavedSearch[]);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!name.trim()) {
      toast({ title: "Name required", variant: "destructive" });
      return;
    }
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { setSaving(false); return; }
    const { error } = await supabase.from("prospect_saved_searches").insert({
      user_id: u.user.id,
      name: name.trim(),
      filters: currentFilters,
    });
    setSaving(false);
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Search saved" });
      setName("");
      load();
    }
  };

  const remove = async (id: string) => {
    await supabase.from("prospect_saved_searches").delete().eq("id", id);
    load();
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Bookmark className="w-4 h-4 text-amber-400" />
        <span className="text-sm font-medium">Saved searches</span>
      </div>
      <div className="flex gap-2">
        <Input
          placeholder="Name this search…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-8 text-xs"
        />
        <Button size="sm" variant="outline" onClick={save} disabled={saving} className="h-8">
          <Save className="w-3.5 h-3.5 mr-1" /> Save
        </Button>
      </div>
      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {items.map((s) => (
            <div key={s.id} className="flex items-center gap-1 bg-muted rounded-md pl-2 pr-1 py-0.5">
              <button
                className="text-xs hover:text-amber-400"
                onClick={() => onLoad(s.filters)}
              >
                {s.name}
              </button>
              <button onClick={() => remove(s.id)} className="opacity-50 hover:opacity-100">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
