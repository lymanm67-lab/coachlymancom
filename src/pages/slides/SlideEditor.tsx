import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { slideImageUrl, slideImagePath, canHavePhoto } from "@/lib/slides/schema";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertTriangle, ArrowDown, ArrowLeft, ArrowUp, Check, Copy, Download, FileText, Image as ImageIcon, Loader2, Play, Plus, Redo2, Share2, Sparkles, Trash2, Undo2, WandSparkles } from "lucide-react";
import { ScaledSlide, SlideCanvas } from "@/components/slides/SlideRenderer";
import { LAYOUTS, LAYOUT_LABELS, blankSlide, convertLayout, imagePaths, makeSlug, newId, overflowWarnings, parseSlides, type LayoutType, type Slide } from "@/lib/slides/schema";
import { THEMES, getTheme } from "@/lib/slides/themes";
import { generateSlideImage, ownerImageUrls, rewriteSlide, saveDeck, type DeckRow } from "@/lib/slides/api";
import { exportPptx } from "@/lib/slides/exportPptx";
import { DeckAssistant } from "@/components/slides/DeckAssistant";
import { useToast } from "@/hooks/use-toast";

type Doc = { title: string; theme: string; slides: Slide[] };
type SaveState = "saved" | "saving" | "error" | "conflict" | "dirty";

export default function SlideEditor() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const { checking, isAdmin } = useRequireAdmin();
  const { toast } = useToast();
  const [row, setRow] = useState<DeckRow | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [sel, setSel] = useState(0);
  const [past, setPast] = useState<Doc[]>([]);
  const [future, setFuture] = useState<Doc[]>([]);
  const [save, setSave] = useState<SaveState>("saved");
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [pendingLayout, setPendingLayout] = useState<{ to: LayoutType; lost: string[]; slide: Slide } | null>(null);
  const [rewrite, setRewrite] = useState<{ style: string; result?: Slide; loading: boolean; error?: string } | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [imgBusy, setImgBusy] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [assistOpen, setAssistOpen] = useState(true);
  const revRef = useRef(1);
  const seqRef = useRef(0);
  const timer = useRef<number>();
  const docRef = useRef<Doc | null>(null);
  docRef.current = doc;

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("generated_decks").select("*").eq("id", id).maybeSingle();
    if (error || !data) { setLoadErr(error?.message || "Deck not found"); return; }
    const r = data as unknown as DeckRow;
    const { slides, dropped } = parseSlides(r.slides);
    if (dropped) toast({ title: `${dropped} slide(s) could not be read and were skipped` });
    setRow(r); revRef.current = r.revision;
    setDoc({ title: r.title, theme: r.theme, slides: slides.length ? slides : [blankSlide("title")] });
    setSave("saved"); setPast([]); setFuture([]);
  }, [id, toast]);
  useEffect(() => { if (isAdmin) load(); }, [isAdmin, load]);

  // Signed image URLs for this owner
  const pathsKey = doc ? imagePaths(doc.slides).join("|") : "";
  useEffect(() => {
    const missing = pathsKey.split("|").filter((p) => p && !urls[p]);
    if (missing.length) ownerImageUrls(missing).then((u) => setUrls((x) => ({ ...x, ...u })));
  }, [pathsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const doSave = useCallback(async () => {
    const d = docRef.current;
    if (!d) return;
    const mySeq = ++seqRef.current;
    setSave("saving");
    try {
      const res = await saveDeck(id, revRef.current, { title: d.title || "Untitled deck", theme: d.theme, slides: d.slides });
      if (res === "conflict") { setSave("conflict"); return; }
      revRef.current = res;
      if (mySeq === seqRef.current) setSave(docRef.current === d ? "saved" : "dirty");
      if (docRef.current !== d) schedule();
    } catch {
      if (mySeq === seqRef.current) setSave("error");
    }
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const schedule = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(doSave, 1200);
  }, [doSave]);

  const commit = useCallback((next: Doc, record = true) => {
    if (record && docRef.current) { setPast((p) => [...p.slice(-80), docRef.current!]); setFuture([]); }
    setDoc(next); docRef.current = next;
    setSave((s) => (s === "conflict" ? s : "dirty"));
    schedule();
  }, [schedule]);

  const undo = () => { if (!past.length || !doc) return; setFuture((f) => [doc, ...f]); const prev = past[past.length - 1]; setPast((p) => p.slice(0, -1)); commit(prev, false); };
  const redo = () => { if (!future.length || !doc) return; setPast((p) => [...p, doc]); const [n, ...rest] = future; setFuture(rest); commit(n, false); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      else if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (save !== "saved") { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [save]);

  const slides = doc?.slides || [];
  const cur = slides[Math.min(sel, slides.length - 1)];
  const theme = getTheme(doc?.theme);
  const warnings = useMemo(() => (cur ? overflowWarnings(cur) : []), [cur]);

  const setSlides = (fn: (s: Slide[]) => Slide[]) => doc && commit({ ...doc, slides: fn(doc.slides) });
  const updateCur = (s: Slide) => setSlides((arr) => arr.map((x) => (x.id === s.id ? s : x)));
  const addSlide = () => { setSlides((arr) => [...arr.slice(0, sel + 1), blankSlide("bullets"), ...arr.slice(sel + 1)]); setSel(sel + 1); };
  const dupSlide = () => { if (!cur) return; setSlides((arr) => [...arr.slice(0, sel + 1), { ...JSON.parse(JSON.stringify(cur)), id: newId() }, ...arr.slice(sel + 1)]); setSel(sel + 1); };
  const delSlide = () => { if (slides.length <= 1) return; setSlides((arr) => arr.filter((_, i) => i !== sel)); setSel(Math.max(0, sel - 1)); };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= slides.length || from === to) return;
    setSlides((arr) => { const a = [...arr]; const [x] = a.splice(from, 1); a.splice(to, 0, x); return a; });
    setSel(to);
  };

  const changeLayout = (to: LayoutType) => {
    if (!cur || cur.layout === to) return;
    const { slide, lost } = convertLayout(cur, to);
    if (lost.length) setPendingLayout({ to, lost, slide }); else updateCur(slide);
  };

  const runRewrite = async (style: "shorter" | "punchier" | "formal") => {
    if (!cur) return;
    setRewrite({ style, loading: true });
    try { const r = await rewriteSlide(cur, style); setRewrite({ style, loading: false, result: r }); }
    catch (e: any) { setRewrite({ style, loading: false, error: e.message }); }
  };

  const regenImage = async () => {
    if (!cur || !canHavePhoto(cur)) return;
    const c = cur as any;
    const prompt = c.image?.alt || c.title || c.body || "";
    if (!prompt.trim()) { toast({ title: "Add alt text describing the photo first" }); return; }
    setImgBusy(true);
    try {
      const r = await generateSlideImage(id, `${prompt}. Context: ${c.title || ""}`);
      if (r.url) setUrls((u) => ({ ...u, [r.path]: r.url! }));
      const target = cur.id;
      setSlides((arr) => arr.map((x) => (x.id === target ? ({ ...x, image: { alt: (x as any).image?.alt || "", path: r.path } } as Slide) : x)));
    } catch (e: any) { toast({ title: "Image failed", description: `${e.message}. Your slide is unchanged.`, variant: "destructive" }); }
    setImgBusy(false);
  };

  const assistPhoto = async (slideId: string, prompt: string) => {
    const r = await generateSlideImage(id!, prompt);
    if (r.url) setUrls((u) => ({ ...u, [r.path]: r.url! }));
    const d = docRef.current; if (!d) return;
    commit({ ...d, slides: d.slides.map((x) => (x.id === slideId ? ({ ...x, image: { alt: prompt.slice(0, 140), path: r.path } } as Slide) : x)) });
  };

  const resolveConflict = async (keepMine: boolean) => {
    if (keepMine) {
      const { data } = await supabase.from("generated_decks").select("revision").eq("id", id).single();
      if (data) revRef.current = data.revision; await doSave();
    } else await load();
  };

  const toggleShare = async (on: boolean) => {
    if (!row) return;
    const slug = row.share_slug || makeSlug();
    const { data, error } = await supabase.from("generated_decks").update({ is_public: on, share_slug: slug }).eq("id", id).select("*").single();
    if (error) { toast({ title: "Could not update sharing", description: error.message, variant: "destructive" }); return; }
    setRow(data as unknown as DeckRow);
  };
  const shareUrl = row?.share_slug ? `${window.location.origin}/d/${row.share_slug}` : "";

  const doExport = async (kind: "pptx" | "pdf") => {
    if (!doc || exporting) return;
    if (kind === "pdf") { window.open(`/admin/slides/${id}/print`, "_blank"); return; }
    setExporting("Preparing...");
    try {
      const fresh = await ownerImageUrls(imagePaths(doc.slides));
      const r = await exportPptx(doc.title, doc.slides, theme, fresh, (i) => setExporting(`Slide ${i + 1} of ${doc.slides.length}`));
      if (r.missingImages.length) toast({ title: "Exported without some images", description: `Slides ${r.missingImages.join(", ")} had images that could not load.` });
    } catch (e: any) { toast({ title: "Export failed", description: e.message, variant: "destructive" }); }
    setExporting(null);
  };

  if (checking || (!doc && !loadErr)) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>;
  if (!isAdmin) return null;
  if (loadErr || !doc || !cur) return <div className="p-10 text-center"><p className="mb-4">{loadErr}</p><Button asChild><Link to="/admin/slides">Back to Slide Studio</Link></Button></div>;

  const saveLabel = { saved: "Saved", saving: "Saving...", dirty: "Unsaved changes", error: "Save failed", conflict: "Edited elsewhere" }[save];

  return (
    <div className="h-screen flex flex-col bg-background">
      <Helmet><title>{`${doc.title} | Slide Studio`}</title></Helmet>
      <header className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
        <Button size="icon" variant="ghost" aria-label="Back to library" onClick={() => nav("/admin/slides")}><ArrowLeft className="w-4 h-4" /></Button>
        <Input aria-label="Deck title" value={doc.title} onChange={(e) => commit({ ...doc, title: e.target.value })} className="max-w-xs font-semibold" />
        <span role="status" className={`text-xs flex items-center gap-1 ${save === "error" || save === "conflict" ? "text-destructive" : "text-muted-foreground"}`}>
          {save === "saving" ? <Loader2 className="w-3 h-3 animate-spin" /> : save === "saved" ? <Check className="w-3 h-3" /> : save === "error" || save === "conflict" ? <AlertTriangle className="w-3 h-3" /> : null}{saveLabel}
        </span>
        {save === "error" && <Button size="sm" variant="outline" onClick={doSave}>Retry save</Button>}
        <div className="flex-1" />
        <Button size="icon" variant="ghost" aria-label="Undo" disabled={!past.length} onClick={undo}><Undo2 className="w-4 h-4" /></Button>
        <Button size="icon" variant="ghost" aria-label="Redo" disabled={!future.length} onClick={redo}><Redo2 className="w-4 h-4" /></Button>
        <Select value={doc.theme} onValueChange={(v) => commit({ ...doc, theme: v })}>
          <SelectTrigger className="w-52" aria-label="Theme"><SelectValue /></SelectTrigger>
          <SelectContent>{THEMES.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
        </Select>
        <Button variant={assistOpen ? "secondary" : "outline"} onClick={() => setAssistOpen((o) => !o)}><WandSparkles className="w-4 h-4 mr-1" />AI Assistant</Button>
        <Button variant="outline" onClick={() => setShareOpen(true)}><Share2 className="w-4 h-4 mr-1" />Share</Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline" disabled={!!exporting}>{exporting ? <><Loader2 className="w-4 h-4 mr-1 animate-spin" />{exporting}</> : <><Download className="w-4 h-4 mr-1" />Download</>}</Button></DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => doExport("pptx")}><FileText className="w-4 h-4 mr-2" />PowerPoint (.pptx)</DropdownMenuItem>
            <DropdownMenuItem onClick={() => doExport("pdf")}><FileText className="w-4 h-4 mr-2" />PDF (print layout)</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button onClick={() => window.open(`/admin/slides/${id}/present?slide=${sel + 1}`, "_blank")}><Play className="w-4 h-4 mr-1" />Present</Button>
      </header>

      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        <nav aria-label="Slides" className="md:w-56 border-b md:border-b-0 md:border-r overflow-auto flex md:flex-col gap-2 p-2">
          {slides.map((s, i) => (
            <div key={s.id} draggable onDragStart={() => setDragFrom(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (dragFrom !== null) move(dragFrom, i); setDragFrom(null); }}
              className={`relative shrink-0 w-40 md:w-full rounded-md border-2 ${i === sel ? "border-primary" : "border-transparent"}`}>
              <button type="button" onClick={() => setSel(i)} aria-label={`Slide ${i + 1}: ${LAYOUT_LABELS[s.layout]}`} aria-current={i === sel} className="block w-full">
                <ScaledSlide className="aspect-video rounded"><SlideCanvas slide={s} theme={theme} imageUrl={slideImageUrl(s, urls)} /></ScaledSlide>
              </button>
              <span className="absolute top-1 left-1 text-[10px] bg-background/80 rounded px-1">{i + 1}</span>
              {overflowWarnings(s).length > 0 && <AlertTriangle className="absolute top-1 right-1 w-3 h-3 text-destructive" aria-label="Content may overflow" />}
            </div>
          ))}
          <Button variant="outline" size="sm" className="shrink-0" onClick={addSlide}><Plus className="w-4 h-4 mr-1" />Add slide</Button>
        </nav>

        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b">
            <Select value={cur.layout} onValueChange={(v) => changeLayout(v as LayoutType)}>
              <SelectTrigger className="w-48" aria-label="Layout"><SelectValue /></SelectTrigger>
              <SelectContent>{LAYOUTS.map((l) => <SelectItem key={l} value={l}>{LAYOUT_LABELS[l]}</SelectItem>)}</SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button size="sm" variant="outline"><WandSparkles className="w-4 h-4 mr-1" />Rewrite</Button></DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => runRewrite("shorter")}>Shorter</DropdownMenuItem>
                <DropdownMenuItem onClick={() => runRewrite("punchier")}>Punchier</DropdownMenuItem>
                <DropdownMenuItem onClick={() => runRewrite("formal")}>More formal</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {canHavePhoto(cur) && <Button size="sm" variant="outline" onClick={regenImage} disabled={imgBusy}>{imgBusy ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <ImageIcon className="w-4 h-4 mr-1" />}{slideImagePath(cur) ? "Regenerate photo" : "Add photo"}</Button>}
            <div className="flex-1" />
            <Button size="icon" variant="ghost" aria-label="Move slide up" onClick={() => move(sel, sel - 1)} disabled={sel === 0}><ArrowUp className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost" aria-label="Move slide down" onClick={() => move(sel, sel + 1)} disabled={sel === slides.length - 1}><ArrowDown className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost" aria-label="Duplicate slide" onClick={dupSlide}><Copy className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost" aria-label="Delete slide" onClick={delSlide} disabled={slides.length <= 1}><Trash2 className="w-4 h-4" /></Button>
          </div>

          {warnings.length > 0 && (
            <div role="alert" className="mx-3 mt-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm flex flex-wrap items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />{warnings.join(". ")}.
              <Button size="sm" variant="outline" onClick={() => runRewrite("shorter")}><Sparkles className="w-3 h-3 mr-1" />Shorten with AI</Button>
            </div>
          )}

          <div className="flex-1 min-h-[220px] p-4">
            <ScaledSlide className="w-full h-full rounded-lg shadow-lg">
              <SlideCanvas key={cur.id} slide={cur} theme={theme} editable onChange={updateCur} imageUrl={slideImageUrl(cur, urls)} />
            </ScaledSlide>
          </div>

          <div className="border-t p-3 grid md:grid-cols-[1fr_320px] gap-3">
            <div><Label htmlFor="notes">Speaker notes (private)</Label>
              <Textarea id="notes" rows={3} value={cur.notes} onChange={(e) => updateCur({ ...cur, notes: e.target.value } as Slide)} placeholder="What to say on this slide" /></div>
            {canHavePhoto(cur) && (
              <div><Label htmlFor="alt">Photo description</Label>
                <Textarea id="alt" rows={3} value={(cur as any).image?.alt || ""} onChange={(e) => updateCur({ ...cur, image: { path: (cur as any).image?.path ?? null, alt: e.target.value } } as Slide)} />
                {slideImagePath(cur) && cur.layout !== "image_text" && <Button size="sm" variant="ghost" className="mt-1" onClick={() => updateCur({ ...cur, image: undefined } as Slide)}>Remove photo</Button>}</div>
            )}
          </div>
        </main>
        {assistOpen && (
          <DeckAssistant deckId={id!} onPhoto={assistPhoto} title={doc.title} slides={slides} selected={sel} onClose={() => setAssistOpen(false)}
            onApply={(t, s) => { commit({ ...doc, title: t, slides: s }); setSel((i) => Math.min(i, s.length - 1)); }} />
        )}
      </div>

      <Dialog open={!!pendingLayout} onOpenChange={(o) => !o && setPendingLayout(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Change to {pendingLayout && LAYOUT_LABELS[pendingLayout.to]}?</DialogTitle>
            <DialogDescription>This layout cannot show: {pendingLayout?.lost.join(", ")}. That content will be removed (you can undo).</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" onClick={() => setPendingLayout(null)}>Cancel</Button>
            <Button onClick={() => { if (pendingLayout) updateCur(pendingLayout.slide); setPendingLayout(null); }}>Change layout</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!rewrite} onOpenChange={(o) => !o && setRewrite(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader><DialogTitle>Rewrite: {rewrite?.style === "formal" ? "more formal" : rewrite?.style}</DialogTitle>
            <DialogDescription>Uses 1 AI request. Facts, numbers and quotes are kept. Review before replacing.</DialogDescription></DialogHeader>
          {rewrite?.loading && <div className="flex items-center gap-2 py-10 justify-center"><Loader2 className="w-5 h-5 animate-spin" />Rewriting...</div>}
          {rewrite?.error && <p role="alert" className="text-destructive">{rewrite.error}</p>}
          {rewrite?.result && (
            <div className="grid md:grid-cols-2 gap-3">
              <div><p className="text-xs mb-1 text-muted-foreground">Current</p><ScaledSlide className="aspect-video rounded border"><SlideCanvas slide={cur} theme={theme} imageUrl={slideImageUrl(cur, urls)} /></ScaledSlide></div>
              <div><p className="text-xs mb-1 text-muted-foreground">Rewritten</p><ScaledSlide className="aspect-video rounded border"><SlideCanvas slide={rewrite.result} theme={theme} imageUrl={slideImageUrl(rewrite.result, urls)} /></ScaledSlide></div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setRewrite(null)}>Keep original</Button>
            <Button disabled={!rewrite?.result} onClick={() => { if (rewrite?.result) updateCur({ ...rewrite.result, id: cur.id }); setRewrite(null); }}>Replace slide</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={save === "conflict"}>
        <DialogContent>
          <DialogHeader><DialogTitle>This deck was changed in another tab</DialogTitle>
            <DialogDescription>Your latest edits are not saved yet. Choose which version to keep.</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" onClick={() => resolveConflict(false)}>Load the other version</Button><Button onClick={() => resolveConflict(true)}>Keep my version</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Share a read-only link</DialogTitle>
            <DialogDescription>Anyone with the link can view the slides, title, theme and images. Speaker notes, your source material and your account details stay private.</DialogDescription></DialogHeader>
          <div className="flex items-center gap-3"><Switch id="pub" checked={!!row?.is_public} onCheckedChange={toggleShare} /><Label htmlFor="pub">{row?.is_public ? "Link is on" : "Link is off"}</Label></div>
          {row?.is_public && shareUrl && (
            <div className="space-y-2">
              <div className="flex gap-2"><Input readOnly value={shareUrl} aria-label="Share link" /><Button variant="outline" onClick={() => { navigator.clipboard.writeText(shareUrl); toast({ title: "Link copied" }); }}>Copy</Button></div>
              <p className="text-sm text-muted-foreground">{row.view_count} views (one per visitor session). Turning the link off stops new access; images already opened may stay viewable for up to 10 minutes.</p>
              <Button variant="link" className="px-0" onClick={() => window.open(shareUrl, "_blank")}>Preview public page</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
