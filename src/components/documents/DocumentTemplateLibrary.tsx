import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, FileSignature, Landmark, Search, Sparkles, BookTemplate, ArrowRight } from "lucide-react";

const CATEGORIES = [
  { value: "all", label: "All Templates" },
  { value: "life_coaching", label: "Life Coaching" },
  { value: "business_coaching", label: "Business Coaching" },
  { value: "compliance", label: "Compliance" },
  { value: "focusos", label: "FocusOS" },
  { value: "sacred_greeks", label: "Sacred Greeks" },
];

const DOC_TYPE_META: Record<string, { icon: typeof FileText; label: string; color: string }> = {
  proposal: { icon: FileText, label: "Proposal", color: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
  agreement: { icon: FileSignature, label: "Agreement", color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  promissory: { icon: Landmark, label: "Promissory Note", color: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
};

const BRAND_LABELS: Record<string, { label: string; color: string }> = {
  coach_lyman: { label: "Coach Lyman", color: "bg-primary/10 text-primary border-primary/30" },
  fdca: { label: "FDCA", color: "bg-teal-500/15 text-teal-400 border-teal-500/30" },
  sacred_greeks: { label: "Sacred Greeks", color: "bg-amber-700/15 text-amber-600 border-amber-700/30" },
};

interface Props {
  onUseTemplate: (template: any) => void;
}

const DocumentTemplateLibrary = ({ onUseTemplate }: Props) => {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  const { data: templates, isLoading } = useQuery({
    queryKey: ["document-templates"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("document_templates")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const filtered = (templates || []).filter((t: any) => {
    const matchCat = category === "all" || t.category === category;
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const counts = {
    all: templates?.length || 0,
    ...CATEGORIES.slice(1).reduce((acc, cat) => {
      acc[cat.value] = templates?.filter((t: any) => t.category === cat.value).length || 0;
      return acc;
    }, {} as Record<string, number>),
  };

  return (
    <div className="space-y-5">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search templates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category Tabs */}
      <Tabs value={category} onValueChange={setCategory}>
        <TabsList className="flex-wrap h-auto gap-1 bg-transparent p-0">
          {CATEGORIES.map((cat) => (
            <TabsTrigger
              key={cat.value}
              value={cat.value}
              className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-full px-3 py-1.5 text-xs"
            >
              {cat.label}
              <Badge variant="secondary" className="ml-1.5 h-4 px-1.5 text-[10px] rounded-full">
                {counts[cat.value] || 0}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Templates Grid */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !filtered.length ? (
        <Card className="text-center py-16">
          <CardContent>
            <BookTemplate className="w-12 h-12 mx-auto text-muted-foreground/40 mb-4" />
            <p className="text-muted-foreground">No templates found. Try a different category or search term.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t: any) => {
            const docMeta = DOC_TYPE_META[t.doc_type] || DOC_TYPE_META.proposal;
            const brandMeta = BRAND_LABELS[t.brand] || BRAND_LABELS.coach_lyman;
            const DocIcon = docMeta.icon;

            return (
              <Card key={t.id} className="group hover:border-accent/40 transition-all hover:shadow-md">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <DocIcon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex gap-1.5 flex-wrap justify-end">
                      <Badge variant="outline" className={`text-[10px] h-5 ${docMeta.color}`}>
                        {docMeta.label}
                      </Badge>
                      <Badge variant="outline" className={`text-[10px] h-5 ${brandMeta.color}`}>
                        {brandMeta.label}
                      </Badge>
                    </div>
                  </div>

                  <h3 className="font-semibold text-sm mb-1.5 line-clamp-2">{t.name}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-4 flex-1">{t.description}</p>

                  <Button
                    size="sm"
                    className="w-full gap-2 btn-premium"
                    onClick={() => onUseTemplate(t)}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Use Template
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DocumentTemplateLibrary;
