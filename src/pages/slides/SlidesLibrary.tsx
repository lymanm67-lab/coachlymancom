import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { BackToERPButton } from "@/components/bopa/BackToERPButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Copy, Globe, Loader2, Plus, Presentation, Search, Trash2 } from "lucide-react";
import { ScaledSlide, SlideCanvas } from "@/components/slides/SlideRenderer";
import { CreateDeckDialog } from "@/components/slides/CreateDeckDialog";
import { cloneSlidesWithNewIds, parseSlides } from "@/lib/slides/schema";
import { getTheme } from "@/lib/slides/themes";
import type { DeckRow } from "@/lib/slides/api";
import { useToast } from "@/hooks/use-toast";

export default function SlidesLibrary() {
  const { checking, isAdmin } = useRequireAdmin();
  const { toast } = useToast();
  const [decks, setDecks] = useState<DeckRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<DeckRow | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    setErr(null);
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase.from("generated_decks").select("*").eq("user_id", user?.id ?? "").order("updated_at", { ascending: false });
    if (error) setErr(error.message); else setDecks(data as unknown as DeckRow[]);
  };
  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  const shown = useMemo(() => (decks || []).filter((d) => d.title.toLowerCase().includes(q.toLowerCase())), [decks, q]);

  const duplicate = async (d: DeckRow) => {
    setBusy(d.id);
    const { slides } = parseSlides(d.slides);
    const { error } = await supabase.from("generated_decks").insert({
      user_id: d.user_id, title: `${d.title} (copy)`, theme: d.theme, slides: cloneSlidesWithNewIds(slides) as any,
      outline_input: d.outline_input, settings: d.settings, is_public: false, share_slug: null, view_count: 0,
    });
    setBusy(null);
    if (error) toast({ title: "Duplicate failed", description: error.message, variant: "destructive" }); else load();
  };

  const remove = async () => {
    if (!toDelete) return;
    const { error } = await supabase.from("generated_decks").delete().eq("id", toDelete.id);
    setToDelete(null);
    if (error) toast({ title: "Delete failed", description: error.message, variant: "destructive" }); else load();
  };

  if (checking) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Slide Studio | Coach Lyman</title></Helmet>
      <BackToERPButton />
      <div className="container mx-auto px-4 py-10 max-w-7xl">
        <header className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3"><Presentation className="w-7 h-7 text-primary" /><h1 className="text-3xl font-bold">Slide Studio</h1></div>
            <p className="text-muted-foreground mt-1">Create, edit, present and share decks.</p>
          </div>
          <div className="flex gap-2 items-center">
            <div className="relative"><Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" /><Input aria-label="Search decks" className="pl-9 w-60" placeholder="Search by title" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <Button onClick={() => setCreating(true)}><Plus className="w-4 h-4 mr-2" />New deck</Button>
          </div>
        </header>

        {err && <div role="alert" className="rounded-md border border-destructive/50 p-4 text-destructive mb-6">Could not load decks: {err} <Button size="sm" variant="outline" className="ml-3" onClick={load}>Retry</Button></div>}

        {!decks && !err && <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{[0, 1, 2].map((i) => <Skeleton key={i} className="aspect-video rounded-xl" />)}</div>}

        {decks && decks.length === 0 && (
          <div className="text-center py-24 border border-dashed rounded-2xl">
            <Presentation className="w-10 h-10 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold">No decks yet</h2>
            <p className="text-muted-foreground mb-6">Paste your notes and let AI draft the first version.</p>
            <Button onClick={() => setCreating(true)}><Plus className="w-4 h-4 mr-2" />Create your first deck</Button>
          </div>
        )}
        {decks && decks.length > 0 && shown.length === 0 && <p className="text-muted-foreground">No decks match "{q}".</p>}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {shown.map((d) => {
            const { slides } = parseSlides(d.slides);
            const theme = getTheme(d.theme);
            return (
              <div key={d.id} className="group rounded-xl border bg-card overflow-hidden">
                <Link to={`/admin/slides/${d.id}`} aria-label={`Open ${d.title}`}>
                  <ScaledSlide className="aspect-video">{slides[0] ? <SlideCanvas slide={slides[0]} theme={theme} /> : <div style={{ width: 1920, height: 1080 }} />}</ScaledSlide>
                </Link>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/admin/slides/${d.id}`} className="font-semibold hover:underline line-clamp-1">{d.title}</Link>
                    {d.is_public && <Badge variant="secondary" className="shrink-0"><Globe className="w-3 h-3 mr-1" />Shared · {d.view_count} views</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{theme.name} · {slides.length} slides · Updated {new Date(d.updated_at).toLocaleDateString()}</p>
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" variant="outline" asChild><Link to={`/admin/slides/${d.id}`}>Open</Link></Button>
                    <Button size="sm" variant="ghost" onClick={() => duplicate(d)} disabled={busy === d.id}><Copy className="w-4 h-4 mr-1" />Duplicate</Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setToDelete(d)}><Trash2 className="w-4 h-4 mr-1" />Delete</Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <CreateDeckDialog open={creating} onOpenChange={setCreating} />
      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete "{toDelete?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>This removes the deck and turns off its public link. It cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={remove}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
