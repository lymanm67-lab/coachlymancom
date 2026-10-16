import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Home, BookOpen, Shield, Target, Mic, HelpCircle, ClipboardList,
  PenLine, Newspaper, GraduationCap, CreditCard, Sparkles, Search,
  FileText, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

/** Static pages available to search */
const staticPages = [
  { title: "Home", path: "/", icon: Home, keywords: "landing main" },
  { title: "Sacred Greeks™", path: "/sacred-greeks", icon: BookOpen, keywords: "faith identity movement greek" },
  { title: "Focused Driven™ Coaching", path: "/focus-driven-coaching", icon: Target, keywords: "business life coaching mentoring" },
  { title: "Focused Driven™ Compliance", path: "/focused-driven-compliance", icon: Shield, keywords: "systems compliance HR operations" },
  { title: "Books", path: "/books", icon: BookOpen, keywords: "author publications shattered masks sacred not sinful" },
  { title: "Blog", path: "/blog", icon: PenLine, keywords: "articles posts writing" },
  { title: "Podcast", path: "/podcast", icon: Mic, keywords: "listen episodes audio sacred greeks" },
  { title: "Press & Media", path: "/press", icon: Newspaper, keywords: "news coverage interviews features" },
  { title: "Training & Tools", path: "/training", icon: GraduationCap, keywords: "resources workshops courses accelerator" },
  { title: "FAQs", path: "/faqs", icon: HelpCircle, keywords: "questions answers help" },
  { title: "Quizzes", path: "/quizzes", icon: ClipboardList, keywords: "assessment test discover" },
  { title: "Free Guide", path: "/free-guide", icon: Sparkles, keywords: "download lead magnet freebie" },
  { title: "Pay Now", path: "/pay", icon: CreditCard, keywords: "payment invoice checkout" },
  { title: "Sacred Not Sinful", path: "/sacred-not-sinful", icon: BookOpen, keywords: "book sexuality faith" },
  { title: "Eiteljorg Survey Results", path: "/admin/eiteljorg-results", icon: ClipboardList, keywords: "eiteljorg museum survey results leaders leadership staff questionnaire tally report alignment inga harrington" },
  { title: "Slide Studio", path: "/admin/slides", icon: Sparkles, keywords: "slides deck presentation powerpoint pptx gamma" },
  { title: "Documents", path: "/admin/documents", icon: BookOpen, keywords: "documents files pdf proposals agreements contracts" },
  { title: "ERP Control Center", path: "/admin/erp", icon: Home, keywords: "erp admin dashboard modules" },
  { title: "PodcastOS Studio", path: "/podcastos", icon: Mic, keywords: "podcast episodes recording studio" },
];

interface BlogResult {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
}

interface DocResult {
  id: string;
  title: string;
  subtitle: string | null;
  path: string | null;
  bucket: string | null;
  object_path: string | null;
  body: string;
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [blogResults, setBlogResults] = useState<BlogResult[]>([]);
  const [docResults, setDocResults] = useState<DocResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!open) return;
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return setIsAdmin(false);
      const { data: ok } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
      setIsAdmin(ok === true);
    });
  }, [open]);
  const navigate = useNavigate();

  // Ctrl/Cmd + K to open
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // Debounced blog + document search (documents only return rows for admins)
  useEffect(() => {
    if (!open) return;
    if (query.length < 2) {
      setBlogResults([]);
      setDocResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      // Each keyword must appear somewhere (title, subject or text), in any order; partial words and numbers match
      const words = query.replace(/[%,()*."]/g, " ").split(/\s+/).filter(Boolean).slice(0, 6);
      let blogQ = supabase.from("blog_posts").select("id, title, slug, excerpt").eq("status", "published");
      let docQ = supabase.from("search_index").select("id, title, subtitle, path, bucket, object_path, body");
      for (const w of words) {
        blogQ = blogQ.or(`title.ilike.%${w}%,excerpt.ilike.%${w}%,content.ilike.%${w}%`);
        docQ = docQ.or(`title.ilike.%${w}%,subtitle.ilike.%${w}%,body.ilike.%${w}%,object_path.ilike.%${w}%`);
      }
      const [blog, docs] = await Promise.all([blogQ.limit(8), docQ.limit(15)]);
      setBlogResults(blog.data ?? []);
      setDocResults((docs.data as DocResult[]) ?? []);
      setSearching(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, open]);

  const goTo = useCallback(
    (path: string) => {
      setOpen(false);
      setQuery("");
      navigate(path);
    },
    [navigate]
  );

  const openDoc = useCallback(
    async (d: DocResult) => {
      if (d.bucket && d.object_path) {
        const { data, error } = await supabase.functions.invoke("search-index", {
          body: { action: "sign", bucket: d.bucket, path: d.object_path },
        });
        if (error || !data?.url) return toast.error("Could not open file");
        window.open(data.url, "_blank", "noopener");
        setOpen(false);
      } else if (d.path) goTo(d.path);
    },
    [goTo]
  );

  const reindex = useCallback(async () => {
    setIndexing(true);
    const { data, error } = await supabase.functions.invoke("search-index", { body: { action: "reindex" } });
    setIndexing(false);
    if (error || data?.error) return toast.error("Could not refresh the file index");
    toast.success(data.pdfsPending ? `Search updated. ${data.pdfsPending} more PDFs left, run again to finish.` : `Search updated: ${data.indexed} items`);
  }, []);

  const snippet = (body: string) => {
    const b = body.toLowerCase();
    const i = query.toLowerCase().split(/\s+/).filter(Boolean).map((w) => b.indexOf(w)).find((x) => x >= 0) ?? -1;
    if (i < 0) return "";
    return "…" + body.slice(Math.max(0, i - 40), i + 80) + "…";
  };

  // Filter static pages by query
  const filteredPages = query.length > 0
    ? staticPages.filter((p) => {
        const hay = `${p.title} ${p.keywords}`.toLowerCase();
        return query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
      })
    : staticPages;

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-2 text-muted-foreground font-normal h-9 px-3"
        aria-label="Open site search (Ctrl+K)"
      >
        <Search className="w-4 h-4" />
        <span className="hidden sm:inline">Search…</span>
        <kbd className="hidden md:inline-flex pointer-events-none h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          ⌘K
        </kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Search pages, blog posts, resources…"
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>
            {searching ? "Searching…" : "No results found."}
          </CommandEmpty>

          <CommandGroup heading="Pages">
            {filteredPages.map((page) => (
              <CommandItem
                key={page.path}
                value={`${page.title} ${page.keywords} ${query}`}
                onSelect={() => goTo(page.path)}
              >
                <page.icon className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
                <span>{page.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          {blogResults.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Blog Posts">
                {blogResults.map((post) => (
                  <CommandItem
                    key={post.id}
                    value={`${post.title} ${query}`}
                    onSelect={() => goTo(`/blog/${post.slug}`)}
                  >
                    <PenLine className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="flex flex-col">
                      <span>{post.title}</span>
                      {post.excerpt && (
                        <span className="text-xs text-muted-foreground line-clamp-1">
                          {post.excerpt}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
          {docResults.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Documents & Files">
                {docResults.map((d) => (
                  <CommandItem key={d.id} value={`doc ${d.id} ${d.title} ${query}`} onSelect={() => openDoc(d)}>
                    <FileText className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="flex flex-col min-w-0">
                      <span className="truncate">{d.title}</span>
                      <span className="text-xs text-muted-foreground line-clamp-1">
                        {snippet(d.body) || d.subtitle}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}

          {isAdmin && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Search tools">
                <CommandItem value={`refresh file index ${query}`} onSelect={reindex} disabled={indexing}>
                  <RefreshCw className={`mr-2 h-4 w-4 shrink-0 text-muted-foreground ${indexing ? "animate-spin" : ""}`} />
                  <span>{indexing ? "Updating document search…" : "Update document search (include new files)"}</span>
                </CommandItem>
              </CommandGroup>
            </>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
