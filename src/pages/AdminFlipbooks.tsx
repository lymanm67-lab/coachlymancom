import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { signStorageUrl } from "@/lib/storageSign";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { renderPdfToImages } from "@/lib/pdfToImages";
import { renderMagazineToImages, type MagazineDoc } from "@/lib/flipbookRenderer";
import { buildMagazineFromPosts } from "@/lib/blogToMagazine";
import { Checkbox } from "@/components/ui/checkbox";
import { Upload, Eye, Trash2, ExternalLink, Loader2, Sparkles, Newspaper } from "lucide-react";

interface BlogPostRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  category: string | null;
  published_at: string | null;
}

interface Flipbook {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_image_url: string | null;
  page_count: number;
  status: string;
  published: boolean;
  created_at: string;
}

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

export default function AdminFlipbooks() {
  const { checking, isAdmin } = useRequireAdmin();
  const [flipbooks, setFlipbooks] = useState<Flipbook[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, label: "" });

  // AI Generate tab state
  const [aiTopic, setAiTopic] = useState("");
  const [aiTitle, setAiTitle] = useState("");
  const [aiSlug, setAiSlug] = useState("");
  const [aiPillar, setAiPillar] = useState<"faith" | "compliance" | "coaching">("coaching");
  const [aiPageCount, setAiPageCount] = useState(8);
  const [aiTone, setAiTone] = useState("authoritative, motivating");
  const [aiCtaUrl, setAiCtaUrl] = useState("https://www.coachlyman.com");
  const [aiBusy, setAiBusy] = useState(false);

  // Blog -> Flipbook tab state
  const [blogPosts, setBlogPosts] = useState<BlogPostRow[]>([]);
  const [selectedPostIds, setSelectedPostIds] = useState<Set<string>>(new Set());
  const [blogTitle, setBlogTitle] = useState("");
  const [blogSlug, setBlogSlug] = useState("");
  const [blogPillar, setBlogPillar] = useState<"faith" | "compliance" | "coaching">("coaching");
  const [blogCtaUrl, setBlogCtaUrl] = useState("https://www.coachlyman.com");
  const [blogBusy, setBlogBusy] = useState(false);

  const loadBlogPosts = async () => {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("id,title,slug,excerpt,content,category,published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(100);
    if (error) toast({ title: "Blog load error", description: error.message, variant: "destructive" });
    else setBlogPosts(data || []);
  };

  const togglePost = (id: string) => {
    setSelectedPostIds((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const handleBlogGenerate = async () => {
    if (selectedPostIds.size === 0 || !blogTitle.trim()) {
      toast({ title: "Missing fields", description: "Pick at least one post and add a title", variant: "destructive" });
      return;
    }
    const finalSlug = blogSlug.trim() || slugify(blogTitle);
    if (!finalSlug) return;

    const selected = blogPosts.filter((p) => selectedPostIds.has(p.id));
    setBlogBusy(true);
    try {
      const doc = buildMagazineFromPosts(
        selected.map((p) => ({
          title: p.title,
          excerpt: p.excerpt,
          content: p.content,
          category: p.category,
          slug: p.slug,
        })),
        { title: blogTitle.trim(), pillar: blogPillar, ctaUrl: blogCtaUrl }
      );

      setProgress({ done: 0, total: doc.pages.length, label: "Rendering pages" });
      const pages = await renderMagazineToImages(doc, (done, total) =>
        setProgress({ done, total, label: "Rendering pages" })
      );

      const pageUrls: string[] = [];
      for (const p of pages) {
        const path = `${finalSlug}/page-${String(p.pageNumber).padStart(4, "0")}.jpg`;
        const { error: upErr } = await supabase.storage
          .from("flipbooks")
          .upload(path, p.blob, { upsert: true, contentType: "image/jpeg" });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("flipbooks").getPublicUrl(path);
        pageUrls.push(pub.publicUrl);
        setProgress({ done: p.pageNumber, total: pages.length, label: "Uploading pages" });
      }

      const { error: insErr } = await supabase.from("flipbooks").upsert(
        {
          slug: finalSlug,
          title: blogTitle.trim(),
          description: `${selected.length} blog post${selected.length === 1 ? "" : "s"} compiled into a magazine.`,
          cover_image_url: pageUrls[0] || null,
          source_pdf_url: null,
          page_image_urls: pageUrls,
          page_count: pageUrls.length,
          status: "ready",
          published: false,
        },
        { onConflict: "slug" }
      );
      if (insErr) throw insErr;

      toast({ title: "Blog magazine created", description: `${pageUrls.length} pages` });
      setSelectedPostIds(new Set());
      setBlogTitle("");
      setBlogSlug("");
      load();
    } catch (e: any) {
      toast({ title: "Generation failed", description: e.message, variant: "destructive" });
    } finally {
      setBlogBusy(false);
      setProgress({ done: 0, total: 0, label: "" });
    }
  };

  const load = async () => {
    const { data, error } = await supabase
      .from("flipbooks")
      .select("id,slug,title,description,cover_image_url,page_count,status,published,created_at")
      .order("created_at", { ascending: false });
    if (error) toast({ title: "Load error", description: error.message, variant: "destructive" });
    else {
      const signed = await Promise.all(
        (data || []).map(async (fb: any) => ({
          ...fb,
          cover_image_url: await signStorageUrl("flipbooks", fb.cover_image_url, 3600),
        })),
      );
      setFlipbooks(signed);
    }
  };


  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);

  const handleUpload = async () => {
    if (!file || !title.trim()) {
      toast({ title: "Missing fields", description: "Title and PDF required", variant: "destructive" });
      return;
    }
    const finalSlug = slug.trim() || slugify(title);
    if (!finalSlug) {
      toast({ title: "Invalid slug", variant: "destructive" });
      return;
    }
    setUploading(true);
    try {
      // 1. Render PDF -> images
      setProgress({ done: 0, total: 0, label: "Reading PDF..." });
      const pages = await renderPdfToImages(file, {
        scale: 2,
        quality: 0.85,
        onProgress: (done, total) => setProgress({ done, total, label: "Rendering pages" }),
      });

      // 2. Upload source PDF
      setProgress({ done: 0, total: pages.length + 1, label: "Uploading source PDF" });
      const pdfPath = `${finalSlug}/source.pdf`;
      const { error: pdfErr } = await supabase.storage
        .from("flipbooks")
        .upload(pdfPath, file, { upsert: true, contentType: "application/pdf" });
      if (pdfErr) throw pdfErr;
      const { data: pdfPublic } = supabase.storage.from("flipbooks").getPublicUrl(pdfPath);

      // 3. Upload page images
      const pageUrls: string[] = [];
      for (const p of pages) {
        const path = `${finalSlug}/page-${String(p.pageNumber).padStart(4, "0")}.jpg`;
        const { error: upErr } = await supabase.storage
          .from("flipbooks")
          .upload(path, p.blob, { upsert: true, contentType: "image/jpeg" });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("flipbooks").getPublicUrl(path);
        pageUrls.push(pub.publicUrl);
        setProgress({ done: p.pageNumber + 1, total: pages.length + 1, label: "Uploading page images" });
      }

      // 4. Insert/upsert row
      const { error: insErr } = await supabase.from("flipbooks").upsert(
        {
          slug: finalSlug,
          title: title.trim(),
          description: description.trim() || null,
          cover_image_url: pageUrls[0] || null,
          source_pdf_url: pdfPublic.publicUrl,
          page_image_urls: pageUrls,
          page_count: pageUrls.length,
          status: "ready",
          published: false,
        },
        { onConflict: "slug" }
      );
      if (insErr) throw insErr;

      toast({ title: "Flipbook created", description: `${pageUrls.length} pages uploaded` });
      setTitle("");
      setSlug("");
      setDescription("");
      setFile(null);
      load();
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    } finally {
      setUploading(false);
      setProgress({ done: 0, total: 0, label: "" });
    }
  };

  const handleAIGenerate = async () => {
    if (!aiTopic.trim() || !aiTitle.trim()) {
      toast({ title: "Missing fields", description: "Topic and title required", variant: "destructive" });
      return;
    }
    const finalSlug = aiSlug.trim() || slugify(aiTitle);
    if (!finalSlug) {
      toast({ title: "Invalid slug", variant: "destructive" });
      return;
    }
    if (!confirm(`Generate a ${aiPageCount}-page magazine with AI? This uses 1 AI call from your daily quota.`)) return;

    setAiBusy(true);
    try {
      setProgress({ done: 0, total: 0, label: "Generating with AI..." });
      const { data, error } = await supabase.functions.invoke("flipbook-generate", {
        body: {
          topic: aiTopic.trim(),
          pageCount: aiPageCount,
          pillar: aiPillar,
          tone: aiTone,
          ctaUrl: aiCtaUrl,
        },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      const doc: MagazineDoc = { ...(data as MagazineDoc), title: aiTitle.trim() };

      setProgress({ done: 0, total: doc.pages.length, label: "Rendering pages" });
      const pages = await renderMagazineToImages(doc, (done, total) =>
        setProgress({ done, total, label: "Rendering pages" })
      );

      const pageUrls: string[] = [];
      for (const p of pages) {
        const path = `${finalSlug}/page-${String(p.pageNumber).padStart(4, "0")}.jpg`;
        const { error: upErr } = await supabase.storage
          .from("flipbooks")
          .upload(path, p.blob, { upsert: true, contentType: "image/jpeg" });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("flipbooks").getPublicUrl(path);
        pageUrls.push(pub.publicUrl);
        setProgress({ done: p.pageNumber, total: pages.length, label: "Uploading pages" });
      }

      const { error: insErr } = await supabase.from("flipbooks").upsert(
        {
          slug: finalSlug,
          title: aiTitle.trim(),
          description: aiTopic.trim().slice(0, 500),
          cover_image_url: pageUrls[0] || null,
          source_pdf_url: null,
          page_image_urls: pageUrls,
          page_count: pageUrls.length,
          status: "ready",
          published: false,
        },
        { onConflict: "slug" }
      );
      if (insErr) throw insErr;

      toast({ title: "Magazine created", description: `${pageUrls.length} pages generated` });
      setAiTopic("");
      setAiTitle("");
      setAiSlug("");
      load();
    } catch (e: any) {
      toast({ title: "AI generation failed", description: e.message, variant: "destructive" });
    } finally {
      setAiBusy(false);
      setProgress({ done: 0, total: 0, label: "" });
    }
  };

  const togglePublish = async (fb: Flipbook) => {
    const { error } = await supabase
      .from("flipbooks")
      .update({ published: !fb.published })
      .eq("id", fb.id);
    if (error) toast({ title: "Update failed", description: error.message, variant: "destructive" });
    else load();
  };

  const remove = async (fb: Flipbook) => {
    if (!confirm(`Delete "${fb.title}"? This cannot be undone.`)) return;
    // Best-effort storage cleanup
    const { data: list } = await supabase.storage.from("flipbooks").list(fb.slug);
    if (list?.length) {
      await supabase.storage.from("flipbooks").remove(list.map((o) => `${fb.slug}/${o.name}`));
    }
    const { error } = await supabase.from("flipbooks").delete().eq("id", fb.id);
    if (error) toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    else {
      toast({ title: "Deleted" });
      load();
    }
  };

  if (checking) return <div className="p-8">Loading...</div>;
  if (!isAdmin) return null;

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <Helmet>
        <title>Flipbooks Admin | Coach Lyman</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Flipbook Magazines</h1>
        <p className="text-muted-foreground">Upload a PDF or generate a magazine with AI.</p>
      </div>

      <Tabs defaultValue="ai" className="mb-8">
        <TabsList>
          <TabsTrigger value="ai"><Sparkles className="w-4 h-4 mr-2" />AI Generate</TabsTrigger>
          <TabsTrigger value="blog" onClick={() => { if (blogPosts.length === 0) loadBlogPosts(); }}>
            <Newspaper className="w-4 h-4 mr-2" />From Blog Posts
          </TabsTrigger>
          <TabsTrigger value="upload"><Upload className="w-4 h-4 mr-2" />Upload PDF</TabsTrigger>
        </TabsList>

        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" /> Generate Magazine with AI
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="ai-topic">Topic / brief</Label>
                <Textarea
                  id="ai-topic"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  rows={3}
                  placeholder="e.g. The 2026 compliance playbook for small business owners: top 5 risks and how to fix them this quarter."
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ai-title">Magazine title</Label>
                  <Input
                    id="ai-title"
                    value={aiTitle}
                    onChange={(e) => {
                      setAiTitle(e.target.value);
                      if (!aiSlug) setAiSlug(slugify(e.target.value));
                    }}
                    placeholder="Compliance Quarterly Q1 2026"
                  />
                </div>
                <div>
                  <Label htmlFor="ai-slug">URL slug</Label>
                  <Input
                    id="ai-slug"
                    value={aiSlug}
                    onChange={(e) => setAiSlug(slugify(e.target.value))}
                    placeholder="compliance-quarterly-q1-2026"
                  />
                  {aiSlug && (
                    <p className="text-xs text-muted-foreground mt-1">Public URL: /flipbook/{aiSlug}</p>
                  )}
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="ai-pillar">Pillar</Label>
                  <select
                    id="ai-pillar"
                    value={aiPillar}
                    onChange={(e) => setAiPillar(e.target.value as any)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="coaching">Coaching (Gold)</option>
                    <option value="compliance">Compliance (Teal)</option>
                    <option value="faith">Faith (Amber)</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="ai-pages">Pages</Label>
                  <Input
                    id="ai-pages"
                    type="number"
                    min={4}
                    max={20}
                    value={aiPageCount}
                    onChange={(e) => setAiPageCount(Math.max(4, Math.min(20, Number(e.target.value) || 8)))}
                  />
                </div>
                <div>
                  <Label htmlFor="ai-tone">Tone</Label>
                  <Input
                    id="ai-tone"
                    value={aiTone}
                    onChange={(e) => setAiTone(e.target.value)}
                    placeholder="authoritative, motivating"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="ai-cta">Call-to-action URL</Label>
                <Input
                  id="ai-cta"
                  value={aiCtaUrl}
                  onChange={(e) => setAiCtaUrl(e.target.value)}
                  placeholder="https://www.coachlyman.com"
                />
              </div>
              <Button onClick={handleAIGenerate} disabled={aiBusy || !aiTopic || !aiTitle}>
                {aiBusy ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {progress.label} {progress.total > 0 ? `${progress.done}/${progress.total}` : ""}
                  </>
                ) : (
                  <><Sparkles className="w-4 h-4 mr-2" />Generate Magazine</>
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                Uses 1 AI call from your daily quota. Pages render in your browser, then upload to storage.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="blog">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Newspaper className="w-5 h-5" /> Compile Blog Posts into a Magazine
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="blog-title">Magazine title</Label>
                  <Input
                    id="blog-title"
                    value={blogTitle}
                    onChange={(e) => {
                      setBlogTitle(e.target.value);
                      if (!blogSlug) setBlogSlug(slugify(e.target.value));
                    }}
                    placeholder="Coach Lyman Reader Q1 2026"
                  />
                </div>
                <div>
                  <Label htmlFor="blog-slug">URL slug</Label>
                  <Input
                    id="blog-slug"
                    value={blogSlug}
                    onChange={(e) => setBlogSlug(slugify(e.target.value))}
                    placeholder="coach-lyman-reader-q1-2026"
                  />
                  {blogSlug && (
                    <p className="text-xs text-muted-foreground mt-1">Public URL: /flipbook/{blogSlug}</p>
                  )}
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="blog-pillar">Pillar theme</Label>
                  <select
                    id="blog-pillar"
                    value={blogPillar}
                    onChange={(e) => setBlogPillar(e.target.value as any)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value="coaching">Coaching (Gold)</option>
                    <option value="compliance">Compliance (Teal)</option>
                    <option value="faith">Faith (Amber)</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="blog-cta">Call-to-action URL</Label>
                  <Input
                    id="blog-cta"
                    value={blogCtaUrl}
                    onChange={(e) => setBlogCtaUrl(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Select posts ({selectedPostIds.size} chosen)</Label>
                  <Button variant="outline" size="sm" onClick={loadBlogPosts}>Refresh list</Button>
                </div>
                <div className="border rounded-md max-h-80 overflow-y-auto divide-y">
                  {blogPosts.length === 0 && (
                    <p className="text-sm text-muted-foreground p-4">No posts loaded. Click Refresh.</p>
                  )}
                  {blogPosts.map((p) => (
                    <label
                      key={p.id}
                      className="flex items-start gap-3 p-3 hover:bg-muted/40 cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedPostIds.has(p.id)}
                        onCheckedChange={() => togglePost(p.id)}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{p.title}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {p.category || "Uncategorized"} · {p.published_at?.slice(0, 10) || "—"}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <Button onClick={handleBlogGenerate} disabled={blogBusy || selectedPostIds.size === 0 || !blogTitle}>
                {blogBusy ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {progress.label} {progress.total > 0 ? `${progress.done}/${progress.total}` : ""}
                  </>
                ) : (
                  <><Newspaper className="w-4 h-4 mr-2" />Build Magazine from Posts</>
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                Long posts auto-paginate at ~300 words/page. No AI calls — pure formatting.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upload">

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" /> New Flipbook
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slug) setSlug(slugify(e.target.value));
                }}
                placeholder="Market Report 2026"
              />
            </div>
            <div>
              <Label htmlFor="slug">URL slug</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="market-report-2026"
              />
              {slug && (
                <p className="text-xs text-muted-foreground mt-1">
                  Public URL: /flipbook/{slug}
                </p>
              )}
            </div>
          </div>
          <div>
            <Label htmlFor="desc">Description (optional)</Label>
            <Textarea
              id="desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>
          <div>
            <Label htmlFor="pdf">PDF file</Label>
            <Input
              id="pdf"
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            {file && (
              <p className="text-xs text-muted-foreground mt-1">
                {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}
          </div>
          <Button onClick={handleUpload} disabled={uploading || !file || !title}>
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {progress.label} {progress.total > 0 ? `${progress.done}/${progress.total}` : ""}
              </>
            ) : (
              "Create Flipbook"
            )}
          </Button>
        </CardContent>
      </Card>
        </TabsContent>
      </Tabs>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">All Flipbooks ({flipbooks.length})</h2>
        {flipbooks.length === 0 && (
          <p className="text-muted-foreground text-sm">No flipbooks yet.</p>
        )}
        {flipbooks.map((fb) => (
          <Card key={fb.id}>
            <CardContent className="p-4 flex items-center gap-4">
              {fb.cover_image_url ? (
                <img
                  src={fb.cover_image_url}
                  alt={fb.title}
                  className="w-16 h-20 object-cover rounded border"
                />
              ) : (
                <div className="w-16 h-20 bg-muted rounded" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold truncate">{fb.title}</h3>
                  <Badge variant={fb.published ? "default" : "secondary"}>
                    {fb.published ? "Published" : "Draft"}
                  </Badge>
                  <Badge variant="outline">{fb.page_count} pages</Badge>
                </div>
                <p className="text-xs text-muted-foreground truncate">/flipbook/{fb.slug}</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">Pub</span>
                  <Switch checked={fb.published} onCheckedChange={() => togglePublish(fb)} />
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link to={`/flipbook/${fb.slug}`} target="_blank">
                    <Eye className="w-4 h-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <a href={`/flipbook/${fb.slug}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
                <Button variant="outline" size="sm" onClick={() => remove(fb)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
