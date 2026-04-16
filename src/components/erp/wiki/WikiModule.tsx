import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Search, Plus, FileText, FolderOpen, Clock, Star, Edit, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface WikiArticle {
  id: string;
  title: string;
  category: string;
  lastUpdated: string;
  author: string;
  views: number;
  status: "published" | "draft" | "archived";
  pinned: boolean;
  excerpt: string;
}

const mockArticles: WikiArticle[] = [
  { id: "w1", title: "Client Onboarding SOP", category: "Operations", lastUpdated: "2026-04-14", author: "Dr. Lyman", views: 89, status: "published", pinned: true, excerpt: "Step-by-step process for onboarding new coaching clients, from initial call to first session delivery." },
  { id: "w2", title: "Content Publishing Workflow", category: "Marketing", lastUpdated: "2026-04-12", author: "Dr. Lyman", views: 67, status: "published", pinned: true, excerpt: "End-to-end content creation and publishing process across blog, social, and email channels." },
  { id: "w3", title: "Invoice & Payment Processing", category: "Finance", lastUpdated: "2026-04-10", author: "Dr. Lyman", views: 45, status: "published", pinned: false, excerpt: "How to create, send, and track invoices. Includes Stripe integration details and refund procedures." },
  { id: "w4", title: "Affiliate Partner Guidelines", category: "Partnerships", lastUpdated: "2026-04-08", author: "Dr. Lyman", views: 34, status: "published", pinned: false, excerpt: "Commission structures, promotional guidelines, and compliance requirements for affiliate partners." },
  { id: "w5", title: "Brand Voice & Messaging Guide", category: "Marketing", lastUpdated: "2026-04-05", author: "Dr. Lyman", views: 56, status: "published", pinned: true, excerpt: "Core brand voice principles, approved messaging frameworks, and tone guidelines for all communications." },
  { id: "w6", title: "Coaching Session Framework", category: "Delivery", lastUpdated: "2026-04-01", author: "Dr. Lyman", views: 78, status: "published", pinned: false, excerpt: "The structured approach to running effective coaching sessions using the Clarity methodology." },
  { id: "w7", title: "Tech Stack Overview", category: "Engineering", lastUpdated: "2026-03-28", author: "Dr. Lyman", views: 23, status: "published", pinned: false, excerpt: "Current technology stack, integrations, and architecture decisions for the platform." },
  { id: "w8", title: "Emergency Response Plan", category: "Operations", lastUpdated: "2026-03-15", author: "Dr. Lyman", views: 12, status: "draft", pinned: false, excerpt: "Procedures for handling site outages, data breaches, and critical business incidents." },
];

const categories = [...new Set(mockArticles.map(a => a.category))];

const WikiModule = () => {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<WikiArticle | null>(null);
  const { toast } = useToast();

  const filtered = mockArticles.filter(a => {
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase()) || a.excerpt.toLowerCase().includes(search.toLowerCase());
    const matchCat = !selectedCategory || a.category === selectedCategory;
    return matchSearch && matchCat;
  });

  if (selectedArticle) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedArticle(null)} className="text-muted-foreground">
          ← Back to Knowledge Base
        </Button>
        <Card className="bg-card/60 border-border/40">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <Badge variant="outline" className="mb-2 text-[10px]">{selectedArticle.category}</Badge>
                <CardTitle className="text-xl">{selectedArticle.title}</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  Last updated {selectedArticle.lastUpdated} by {selectedArticle.author} · {selectedArticle.views} views
                </p>
              </div>
              <Button variant="outline" size="sm" className="gap-1.5">
                <Edit className="w-3.5 h-3.5" /> Edit
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-invert prose-sm max-w-none">
              <p className="text-muted-foreground leading-relaxed">{selectedArticle.excerpt}</p>
              <div className="mt-6 p-4 rounded-lg bg-muted/20 border border-border/30">
                <p className="text-xs text-muted-foreground italic">Full article content would be rendered here with rich markdown support, embedded images, code blocks, and interactive checklists.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Total Articles</p>
                <p className="text-2xl font-bold">{mockArticles.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <FolderOpen className="w-5 h-5 text-sky-400" />
              <div>
                <p className="text-xs text-muted-foreground">Categories</p>
                <p className="text-2xl font-bold">{categories.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <Star className="w-5 h-5 text-amber-400" />
              <div>
                <p className="text-xs text-muted-foreground">Pinned</p>
                <p className="text-2xl font-bold">{mockArticles.filter(a => a.pinned).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <Eye className="w-5 h-5 text-emerald-400" />
              <div>
                <p className="text-xs text-muted-foreground">Total Views</p>
                <p className="text-2xl font-bold">{mockArticles.reduce((s, a) => s + a.views, 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
          <Input placeholder="Search knowledge base..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-9 bg-muted/30" />
        </div>
        <div className="flex gap-1">
          <Button variant={!selectedCategory ? "secondary" : "ghost"} size="sm" className="text-xs" onClick={() => setSelectedCategory(null)}>All</Button>
          {categories.map(c => (
            <Button key={c} variant={selectedCategory === c ? "secondary" : "ghost"} size="sm" className="text-xs" onClick={() => setSelectedCategory(c)}>{c}</Button>
          ))}
        </div>
        <Button size="sm" className="gap-1.5" onClick={() => toast({ title: "New Article editor coming soon" })}>
          <Plus className="w-3.5 h-3.5" /> New Article
        </Button>
      </div>

      {/* Pinned articles */}
      {!search && !selectedCategory && (
        <div>
          <h3 className="text-xs font-medium text-muted-foreground mb-3 flex items-center gap-1.5"><Star className="w-3 h-3" /> Pinned</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {mockArticles.filter(a => a.pinned).map(a => (
              <Card key={a.id} className="bg-card/60 border-border/40 cursor-pointer hover:bg-muted/20 transition-colors" onClick={() => setSelectedArticle(a)}>
                <CardContent className="pt-4 pb-3">
                  <Badge variant="outline" className="text-[10px] mb-2">{a.category}</Badge>
                  <p className="font-medium text-sm text-foreground mb-1">{a.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{a.excerpt}</p>
                  <p className="text-[10px] text-muted-foreground mt-2">Updated {a.lastUpdated}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* All articles */}
      <Card className="bg-card/60 border-border/40">
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/30 text-muted-foreground text-xs">
                <th className="text-left px-4 py-3 font-medium">Article</th>
                <th className="text-left px-4 py-3 font-medium">Category</th>
                <th className="text-right px-4 py-3 font-medium">Views</th>
                <th className="text-left px-4 py-3 font-medium">Updated</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors cursor-pointer" onClick={() => setSelectedArticle(a)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {a.pinned && <Star className="w-3 h-3 text-amber-400 shrink-0" />}
                      <div>
                        <p className="font-medium text-foreground">{a.title}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1">{a.excerpt}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3"><Badge variant="outline" className="text-[10px]">{a.category}</Badge></td>
                  <td className="px-4 py-3 text-right font-mono text-muted-foreground">{a.views}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{a.lastUpdated}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className={a.status === "published" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]" : "bg-amber-500/15 text-amber-400 border-amber-500/30 text-[10px]"}>{a.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default WikiModule;
