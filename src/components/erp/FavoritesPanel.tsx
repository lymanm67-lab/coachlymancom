import { useState, useEffect } from "react";
import { Star, Pin, X, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface Favorite {
  id: string;
  record_type: string;
  record_id: string;
  record_label: string;
  pinned: boolean;
  created_at: string;
}

const FavoritesPanel = () => {
  const [open, setOpen] = useState(false);
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("erp_favorites")
      .select("*")
      .eq("user_id", user.id)
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(20);
    setFavorites((data as Favorite[]) || []);
  };

  const togglePin = async (id: string, currentPinned: boolean) => {
    await supabase.from("erp_favorites").update({ pinned: !currentPinned } as any).eq("id", id);
    setFavorites(prev => prev.map(f => f.id === id ? { ...f, pinned: !currentPinned } : f));
  };

  const removeFavorite = async (id: string) => {
    await supabase.from("erp_favorites").delete().eq("id", id);
    setFavorites(prev => prev.filter(f => f.id !== id));
  };

  const pinned = favorites.filter(f => f.pinned);
  const starred = favorites.filter(f => !f.pinned);

  return (
    <div className="relative">
      <Button variant="outline" size="sm" className="gap-2 text-xs" onClick={() => setOpen(!open)}>
        <Star className="w-3.5 h-3.5" />
        {favorites.length > 0 && (
          <span className="text-[10px] text-muted-foreground">{favorites.length}</span>
        )}
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-72 bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
              <h3 className="text-sm font-semibold">Favorites & Pins</h3>
              <button onClick={() => setOpen(false)}><X className="w-3.5 h-3.5 text-muted-foreground" /></button>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {favorites.length === 0 ? (
                <p className="text-xs text-muted-foreground p-6 text-center">
                  No favorites yet. Star items across modules to quick-access them here.
                </p>
              ) : (
                <>
                  {pinned.length > 0 && (
                    <div className="px-3 pt-3 pb-1">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                        <Pin className="w-3 h-3" /> Pinned
                      </p>
                    </div>
                  )}
                  {pinned.map(f => (
                    <FavoriteItem key={f.id} fav={f} onTogglePin={togglePin} onRemove={removeFavorite} />
                  ))}
                  {starred.length > 0 && (
                    <div className="px-3 pt-3 pb-1">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                        <Star className="w-3 h-3" /> Starred
                      </p>
                    </div>
                  )}
                  {starred.map(f => (
                    <FavoriteItem key={f.id} fav={f} onTogglePin={togglePin} onRemove={removeFavorite} />
                  ))}
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const FavoriteItem = ({ fav, onTogglePin, onRemove }: { fav: Favorite; onTogglePin: (id: string, p: boolean) => void; onRemove: (id: string) => void }) => (
  <div className="flex items-center gap-2 px-3 py-2 hover:bg-muted/30 transition-colors group">
    <div className="min-w-0 flex-1">
      <p className="text-xs font-medium text-foreground truncate">{fav.record_label}</p>
      <p className="text-[10px] text-muted-foreground capitalize">{fav.record_type}</p>
    </div>
    <button
      onClick={() => onTogglePin(fav.id, fav.pinned)}
      className="opacity-0 group-hover:opacity-100 transition-opacity"
      title={fav.pinned ? "Unpin" : "Pin"}
    >
      <Pin className={cn("w-3 h-3", fav.pinned ? "text-primary" : "text-muted-foreground")} />
    </button>
    <button
      onClick={() => onRemove(fav.id)}
      className="opacity-0 group-hover:opacity-100 transition-opacity"
      title="Remove"
    >
      <X className="w-3 h-3 text-muted-foreground hover:text-red-400" />
    </button>
  </div>
);

export default FavoritesPanel;
