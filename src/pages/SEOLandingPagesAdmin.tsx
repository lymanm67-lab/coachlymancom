import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import {
  Globe, Plus, Trash2, Loader2, Edit, Eye, ExternalLink, Search
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface LandingPage {
  id: string;
  slug: string;
  title: string;
  meta_description: string;
  h1: string;
  hero_body: string;
  cta_text: string;
  cta_url: string;
  pillar: string;
  target_keyword: string;
  content_html: string;
  faqs: { q: string; a: string }[];
  is_published: boolean;
  image_url: string | null;
  created_at: string;
}

const PILLARS = [
  { value: "compliance", label: "DODD Compliance" },
  { value: "coaching", label: "Leadership Coaching" },
  { value: "greeks", label: "Sacred Greeks" },
  { value: "certification", label: "Operational Excellence" },
  { value: "shattered-masks", label: "Shattered Masks" },
  { value: "general", label: "General" },
];

const SEOLandingPagesAdmin = () => {
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    slug: "", title: "", meta_description: "", h1: "", hero_body: "",
    cta_text: "Get Started", cta_url: "/compliance-scorecard",
    pillar: "compliance", target_keyword: "", content_html: "",
    faqs: "[]", image_url: "",
  });

  const fetchData = async () => {
    setLoading(true);
    const { data } = await supabase.from("seo_landing_pages" as any).select("*").order("created_at", { ascending: false });
    setPages((data || []) as unknown as LandingPage[]);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const resetForm = () => {
    setForm({
      slug: "", title: "", meta_description: "", h1: "", hero_body: "",
      cta_text: "Get Started", cta_url: "/compliance-scorecard",
      pillar: "compliance", target_keyword: "", content_html: "",
      faqs: "[]", image_url: "",
    });
    setEditingId(null);
  };

  const handleSave = async () => {
    if (!form.slug || !form.title || !form.h1) {
      toast({ title: "Slug, title, and H1 are required", variant: "destructive" });
      return;
    }
    try {
      let faqs: any[] = [];
      try { faqs = JSON.parse(form.faqs); } catch { faqs = []; }

      const payload = {
        slug: form.slug,
        title: form.title,
        meta_description: form.meta_description,
        h1: form.h1,
        hero_body: form.hero_body,
        cta_text: form.cta_text,
        cta_url: form.cta_url,
        pillar: form.pillar,
        target_keyword: form.target_keyword,
        content_html: form.content_html,
        faqs,
        image_url: form.image_url || null,
        is_published: false,
      };

      if (editingId) {
        await supabase.from("seo_landing_pages" as any).update(payload).eq("id", editingId);
        toast({ title: "Page updated" });
      } else {
        await supabase.from("seo_landing_pages" as any).insert(payload);
        toast({ title: "Page created" });
      }
      setShowCreate(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  };

  const handleEdit = (page: LandingPage) => {
    setForm({
      slug: page.slug,
      title: page.title,
      meta_description: page.meta_description || "",
      h1: page.h1,
      hero_body: page.hero_body || "",
      cta_text: page.cta_text,
      cta_url: page.cta_url,
      pillar: page.pillar,
      target_keyword: page.target_keyword || "",
      content_html: page.content_html || "",
      faqs: JSON.stringify(page.faqs || [], null, 2),
      image_url: page.image_url || "",
    });
    setEditingId(page.id);
    setShowCreate(true);
  };

  const togglePublish = async (id: string, current: boolean) => {
    await supabase.from("seo_landing_pages" as any).update({ is_published: !current }).eq("id", id);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("seo_landing_pages" as any).delete().eq("id", id);
    toast({ title: "Page deleted" });
    fetchData();
  };

  const pillarLabel = (p: string) => PILLARS.find(pl => pl.value === p)?.label || p;

  return (
    <>
      <Helmet>
        <title>SEO Landing Pages | Coach Lyman Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
              <Globe className="w-6 h-6 text-accent" />
              SEO Landing Pages
            </h1>
            <p className="text-sm text-muted-foreground">Search-optimized entry points for organic funnel traffic</p>
          </div>
          <Dialog open={showCreate} onOpenChange={(open) => { setShowCreate(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="w-3 h-3 mr-1" /> New Page</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingId ? "Edit" : "Create"} SEO Landing Page</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="URL slug (e.g. dodd-compliance-consulting)" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} />
                  <Select value={form.pillar} onValueChange={v => setForm(f => ({ ...f, pillar: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {PILLARS.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Input placeholder="Page title (<60 chars)" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                <Input placeholder="Meta description (<160 chars)" value={form.meta_description} onChange={e => setForm(f => ({ ...f, meta_description: e.target.value }))} />
                <Input placeholder="H1 headline" value={form.h1} onChange={e => setForm(f => ({ ...f, h1: e.target.value }))} />
                <Input placeholder="Target keyword" value={form.target_keyword} onChange={e => setForm(f => ({ ...f, target_keyword: e.target.value }))} />
                <Textarea placeholder="Hero body text" value={form.hero_body} onChange={e => setForm(f => ({ ...f, hero_body: e.target.value }))} rows={3} />
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="CTA text" value={form.cta_text} onChange={e => setForm(f => ({ ...f, cta_text: e.target.value }))} />
                  <Input placeholder="CTA URL" value={form.cta_url} onChange={e => setForm(f => ({ ...f, cta_url: e.target.value }))} />
                </div>
                <Input placeholder="Image URL (optional)" value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} />
                <Textarea placeholder="Page content (HTML)" value={form.content_html} onChange={e => setForm(f => ({ ...f, content_html: e.target.value }))} rows={6} />
                <Textarea placeholder='FAQs JSON: [{"q":"Question","a":"Answer"}]' value={form.faqs} onChange={e => setForm(f => ({ ...f, faqs: e.target.value }))} rows={4} />
                <Button className="w-full" onClick={handleSave}>{editingId ? "Update" : "Create"} Page</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
          </div>
        ) : (
          <motion.div variants={staggerContainer()} initial="hidden" animate="visible" className="space-y-4">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Total Pages", value: pages.length, icon: Globe, color: "text-accent" },
                { label: "Published", value: pages.filter(p => p.is_published).length, icon: Eye, color: "text-emerald-500" },
                { label: "Draft", value: pages.filter(p => !p.is_published).length, icon: Edit, color: "text-amber-500" },
              ].map(card => (
                <motion.div key={card.label} variants={fadeUp}>
                  <Card className="border-border/50">
                    <CardContent className="p-4 text-center">
                      <card.icon className={`w-5 h-5 mx-auto mb-1 ${card.color}`} />
                      <p className="text-2xl font-heading font-bold">{card.value}</p>
                      <p className="text-xs text-muted-foreground">{card.label}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {pages.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Search className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">No SEO landing pages yet. Create one to attract organic traffic into your funnels.</p>
                </CardContent>
              </Card>
            ) : (
              pages.map(page => (
                <motion.div key={page.id} variants={fadeUp}>
                  <Card className="border-border/50">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">{page.title}</span>
                            <Badge variant={page.is_published ? "default" : "secondary"} className="text-[10px]">
                              {page.is_published ? "Published" : "Draft"}
                            </Badge>
                            <Badge variant="outline" className="text-[10px]">{pillarLabel(page.pillar)}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">/l/{page.slug}</p>
                          {page.target_keyword && (
                            <div className="flex items-center gap-1 mt-1">
                              <Search className="w-3 h-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">Target: {page.target_keyword}</span>
                            </div>
                          )}
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{page.meta_description}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Switch checked={page.is_published} onCheckedChange={() => togglePublish(page.id, page.is_published)} />
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleEdit(page)}>
                            <Edit className="w-3 h-3" />
                          </Button>
                          {page.is_published && (
                            <a href={`/l/${page.slug}`} target="_blank" rel="noreferrer">
                              <Button size="icon" variant="ghost" className="h-8 w-8">
                                <ExternalLink className="w-3 h-3" />
                              </Button>
                            </a>
                          )}
                          <Button size="icon" variant="ghost" className="text-destructive h-8 w-8" onClick={() => handleDelete(page.id)}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </div>
    </>
  );
};

export default SEOLandingPagesAdmin;
