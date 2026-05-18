import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Copy, Trash2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const SCHEMA_TYPES = [
  "Person", "Organization", "LocalBusiness", "ProfessionalService",
  "Article", "FAQPage", "Course", "Book", "PodcastSeries", "VideoObject",
  "Event", "Review", "BreadcrumbList", "WebSite"
];

// Required fields per schema type (lite check)
const REQUIRED: Record<string, string[]> = {
  Person: ["name"],
  Organization: ["name", "url"],
  LocalBusiness: ["name", "address", "telephone"],
  ProfessionalService: ["name", "url"],
  Article: ["headline", "author", "datePublished"],
  FAQPage: ["mainEntity"],
  Course: ["name", "description", "provider"],
  Book: ["name", "author"],
  PodcastSeries: ["name", "url"],
  VideoObject: ["name", "thumbnailUrl", "uploadDate"],
  Event: ["name", "startDate", "location"],
  Review: ["itemReviewed", "author", "reviewRating"],
  BreadcrumbList: ["itemListElement"],
  WebSite: ["name", "url"],
};

const TEMPLATES: Record<string, any> = {
  Person: { "@context": "https://schema.org", "@type": "Person", name: "Dr. Lyman Montgomery", jobTitle: "Executive Coach, Compliance Advisor", url: "https://www.coachlyman.com", sameAs: [] },
  Organization: { "@context": "https://schema.org", "@type": "Organization", name: "Coach Lyman", url: "https://www.coachlyman.com", logo: "https://www.coachlyman.com/logo.png" },
  Article: { "@context": "https://schema.org", "@type": "Article", headline: "", author: { "@type": "Person", name: "Dr. Lyman Montgomery" }, datePublished: "", image: "" },
  FAQPage: { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: "Q?", acceptedAnswer: { "@type": "Answer", text: "A." } }] },
  Course: { "@context": "https://schema.org", "@type": "Course", name: "", description: "", provider: { "@type": "Organization", name: "Coach Lyman" } },
  Book: { "@context": "https://schema.org", "@type": "Book", name: "", author: { "@type": "Person", name: "Dr. Lyman Montgomery" } },
};

type Template = {
  id: string;
  name: string;
  schema_type: string;
  jsonld: any;
  attached_pages: string[] | null;
  business_lane: string | null;
};

export default function SchemaTab() {
  const [rows, setRows] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState({ name: "", schema_type: "Person", business_lane: "shared" });
  const [editing, setEditing] = useState<string | null>(null);
  const [editJson, setEditJson] = useState("");
  const [editPages, setEditPages] = useState("");

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("seo_schema_templates").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message); else setRows((data as Template[]) ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!draft.name.trim()) return toast.error("Name required");
    const jsonld = TEMPLATES[draft.schema_type] ?? { "@context": "https://schema.org", "@type": draft.schema_type };
    const { error } = await supabase.from("seo_schema_templates").insert({ ...draft, jsonld, attached_pages: [] });
    if (error) return toast.error(error.message);
    setDraft({ name: "", schema_type: "Person", business_lane: "shared" });
    load();
  };

  const startEdit = (t: Template) => {
    setEditing(t.id);
    setEditJson(JSON.stringify(t.jsonld, null, 2));
    setEditPages((t.attached_pages ?? []).join("\n"));
  };

  const saveEdit = async (id: string) => {
    try {
      const parsed = JSON.parse(editJson);
      const pages = editPages.split("\n").map(s => s.trim()).filter(Boolean);
      const { error } = await supabase.from("seo_schema_templates").update({ jsonld: parsed, attached_pages: pages }).eq("id", id);
      if (error) throw error;
      toast.success("Saved");
      setEditing(null);
      load();
    } catch (e) {
      toast.error("Invalid JSON: " + (e as Error).message);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this schema?")) return;
    const { error } = await supabase.from("seo_schema_templates").delete().eq("id", id);
    if (error) toast.error(error.message); else load();
  };

  const copy = (t: Template) => {
    const tag = `<script type="application/ld+json">${JSON.stringify(t.jsonld, null, 2)}</script>`;
    navigator.clipboard.writeText(tag);
    toast.success("JSON-LD copied (with <script> wrapper)");
  };

  const missingFields = (t: Template) => {
    const req = REQUIRED[t.schema_type] ?? [];
    return req.filter(f => !t.jsonld?.[f] || (Array.isArray(t.jsonld[f]) && t.jsonld[f].length === 0));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-muted/30 p-3">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
          <Input placeholder="Template name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="md:col-span-2" />
          <Select value={draft.schema_type} onValueChange={(v) => setDraft({ ...draft, schema_type: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{SCHEMA_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={draft.business_lane} onValueChange={(v) => setDraft({ ...draft, business_lane: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="shared">Shared</SelectItem>
              <SelectItem value="coaching">Coaching</SelectItem>
              <SelectItem value="compliance">Compliance</SelectItem>
              <SelectItem value="sacred_greeks">Sacred Greeks</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={add} className="gap-1"><Plus className="w-4 h-4" /> New</Button>
        </div>
        <p className="text-[11px] text-muted-foreground mt-2">Generates JSON-LD ready to paste into a page. Templates seeded for common types.</p>
      </div>

      {loading ? (
        <div className="py-10 grid place-items-center"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
      ) : rows.length === 0 ? (
        <div className="py-10 text-center text-sm text-muted-foreground">No templates yet.</div>
      ) : (
        <div className="space-y-2">
          {rows.map(t => {
            const missing = missingFields(t);
            return (
              <div key={t.id} className="border rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium">{t.name}</span>
                  <Badge variant="outline" className="text-[10px]">{t.schema_type}</Badge>
                  <Badge variant="outline" className="text-[10px]">{t.business_lane}</Badge>
                  {missing.length > 0 && (
                    <span className="text-[10px] text-amber-600 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> missing: {missing.join(", ")}</span>
                  )}
                  <div className="ml-auto flex gap-1">
                    <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => copy(t)}><Copy className="w-3 h-3" /></Button>
                    <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => editing === t.id ? setEditing(null) : startEdit(t)}>
                      {editing === t.id ? "Cancel" : "Edit"}
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-destructive" onClick={() => remove(t.id)}><Trash2 className="w-3 h-3" /></Button>
                  </div>
                </div>
                {editing === t.id ? (
                  <div className="space-y-2">
                    <Textarea value={editJson} onChange={(e) => setEditJson(e.target.value)} className="font-mono text-xs h-64" />
                    <Textarea value={editPages} onChange={(e) => setEditPages(e.target.value)} placeholder="Attached page paths (one per line, e.g. /strategy-call)" className="font-mono text-xs h-20" />
                    <Button size="sm" onClick={() => saveEdit(t.id)}>Save</Button>
                  </div>
                ) : (
                  <pre className="text-[10px] bg-muted/30 p-2 rounded overflow-x-auto max-h-40">{JSON.stringify(t.jsonld, null, 2)}</pre>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
