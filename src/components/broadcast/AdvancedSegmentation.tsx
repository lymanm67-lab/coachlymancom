import { useState, useEffect } from "react";
import TagDot from "@/components/broadcast/TagDot";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Filter, Users, Plus, Trash2, Search, Download, Tag, Activity, Loader2 } from "lucide-react";

interface SegmentRule {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface Contact {
  id: string;
  email: string;
  name: string | null;
  agency_name: string | null;
  tags: string[];
  source: string | null;
  status: string;
  total_opens: number;
  total_clicks: number;
  engagement_score: number;
  is_unsubscribed: boolean;
  created_at: string;
}

const FIELDS = [
  { value: "tags", label: "Tags", type: "array" },
  { value: "source", label: "Source", type: "text" },
  { value: "status", label: "Status", type: "select", options: ["active", "unsubscribed", "bounced"] },
  { value: "engagement_score", label: "Engagement Score", type: "number" },
  { value: "total_opens", label: "Total Opens", type: "number" },
  { value: "total_clicks", label: "Total Clicks", type: "number" },
  { value: "is_unsubscribed", label: "Unsubscribed", type: "boolean" },
  { value: "created_at", label: "Signup Date", type: "date" },
];

const OPERATORS: Record<string, { value: string; label: string }[]> = {
  text: [{ value: "eq", label: "equals" }, { value: "contains", label: "contains" }, { value: "neq", label: "not equals" }],
  number: [{ value: "gt", label: ">" }, { value: "gte", label: ">=" }, { value: "lt", label: "<" }, { value: "lte", label: "<=" }, { value: "eq", label: "=" }],
  array: [{ value: "contains", label: "contains any" }, { value: "not_contains", label: "does not contain" }],
  select: [{ value: "eq", label: "is" }, { value: "neq", label: "is not" }],
  boolean: [{ value: "eq", label: "is" }],
  date: [{ value: "gt", label: "after" }, { value: "lt", label: "before" }],
};

export default function AdvancedSegmentation() {
  const [rules, setRules] = useState<SegmentRule[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Load all unique tags
    supabase.from("broadcast_contacts").select("tags").then(({ data }) => {
      const tagSet = new Set<string>();
      (data || []).forEach((c: any) => (c.tags || []).forEach((t: string) => tagSet.add(t)));
      setAllTags(Array.from(tagSet).sort());
    });
  }, []);

  const addRule = () => {
    setRules([...rules, { id: crypto.randomUUID(), field: "tags", operator: "contains", value: "" }]);
  };

  const updateRule = (id: string, updates: Partial<SegmentRule>) => {
    setRules(rules.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const removeRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
  };

  const applyFilters = async () => {
    setLoading(true);
    let query: any = supabase.from("broadcast_contacts")
      .select("id, email, name, agency_name, tags, source, status, total_opens, total_clicks, engagement_score, is_unsubscribed, created_at")
      .order("created_at", { ascending: false });

    for (const rule of rules) {
      if (!rule.value) continue;
      const field = FIELDS.find(f => f.value === rule.field);
      if (!field) continue;

      if (field.type === "array") {
        const values = rule.value.split(",").map(v => v.trim());
        if (rule.operator === "contains") {
          query = query.overlaps(rule.field, values);
        }
      } else if (field.type === "number") {
        const num = parseFloat(rule.value);
        if (rule.operator === "gt") query = query.gt(rule.field, num);
        else if (rule.operator === "gte") query = query.gte(rule.field, num);
        else if (rule.operator === "lt") query = query.lt(rule.field, num);
        else if (rule.operator === "lte") query = query.lte(rule.field, num);
        else if (rule.operator === "eq") query = query.eq(rule.field, num);
      } else if (field.type === "boolean") {
        query = query.eq(rule.field, rule.value === "true");
      } else if (field.type === "date") {
        if (rule.operator === "gt") query = query.gt(rule.field, rule.value);
        else if (rule.operator === "lt") query = query.lt(rule.field, rule.value);
      } else {
        if (rule.operator === "eq") query = query.eq(rule.field, rule.value);
        else if (rule.operator === "neq") query = query.neq(rule.field, rule.value);
        else if (rule.operator === "contains") query = query.ilike(rule.field, `%${rule.value}%`);
      }
    }

    const { data, error } = await query.limit(500);
    if (error) { toast.error(error.message); setLoading(false); return; }
    setContacts((data as any) || []);
    setPreviewCount((data as any)?.length || 0);
    setLoading(false);
  };

  const getFieldType = (fieldName: string) => FIELDS.find(f => f.value === fieldName)?.type || "text";

  const exportCSV = () => {
    const selected = contacts.filter(c => selectedIds.size === 0 || selectedIds.has(c.id));
    const csv = ["Email,Name,Agency,Tags,Opens,Clicks,Score,Source"]
      .concat(selected.map(c => `${c.email},"${c.name || ""}","${c.agency_name || ""}","${(c.tags || []).join(";")}",${c.total_opens},${c.total_clicks},${c.engagement_score},"${c.source || ""}"`))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "segment-export.csv"; a.click();
    toast.success(`Exported ${selected.length} contacts`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Filter className="h-6 w-6" /> Advanced Segmentation
          </h2>
          <p className="text-muted-foreground">Build dynamic segments with tags, engagement, and behavior filters</p>
        </div>
      </div>

      {/* Rule Builder */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Segment Rules</CardTitle>
          <CardDescription>Contacts must match ALL rules below</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {rules.map((rule, i) => {
            const fieldType = getFieldType(rule.field);
            return (
              <div key={rule.id} className="flex items-center gap-2 flex-wrap">
                {i > 0 && <Badge variant="outline" className="text-xs">AND</Badge>}
                <Select value={rule.field} onValueChange={v => updateRule(rule.id, { field: v, operator: OPERATORS[getFieldType(v)]?.[0]?.value || "eq" })}>
                  <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FIELDS.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={rule.operator} onValueChange={v => updateRule(rule.id, { operator: v })}>
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(OPERATORS[fieldType] || []).map(op => <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                {fieldType === "boolean" ? (
                  <Select value={rule.value} onValueChange={v => updateRule(rule.id, { value: v })}>
                    <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Yes</SelectItem>
                      <SelectItem value="false">No</SelectItem>
                    </SelectContent>
                  </Select>
                ) : fieldType === "date" ? (
                  <Input type="date" value={rule.value} onChange={e => updateRule(rule.id, { value: e.target.value })} className="w-40" />
                ) : (
                  <Input value={rule.value} onChange={e => updateRule(rule.id, { value: e.target.value })} placeholder={fieldType === "array" ? "tag1, tag2" : "value"} className="w-40" />
                )}
                <Button size="icon" variant="ghost" onClick={() => removeRule(rule.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            );
          })}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={addRule}><Plus className="h-4 w-4 mr-1" /> Add Rule</Button>
            <Button size="sm" onClick={applyFilters} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Search className="h-4 w-4 mr-1" />}
              Preview Segment
            </Button>
            {previewCount !== null && (
              <Badge variant="secondary" className="self-center">
                <Users className="h-3 w-3 mr-1" /> {previewCount} contacts
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {contacts.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Segment Preview ({contacts.length})</CardTitle>
              <Button size="sm" variant="outline" onClick={exportCSV}>
                <Download className="h-4 w-4 mr-1" /> Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-2">Email</th>
                  <th className="text-left py-2 px-2">Name</th>
                  <th className="text-left py-2 px-2">Tags</th>
                  <th className="text-right py-2 px-2">Opens</th>
                  <th className="text-right py-2 px-2">Clicks</th>
                  <th className="text-right py-2 px-2">Score</th>
                  <th className="text-left py-2 px-2">Source</th>
                </tr>
              </thead>
              <tbody>
                {contacts.slice(0, 50).map(c => (
                  <tr key={c.id} className="border-b hover:bg-muted/50">
                    <td className="py-2 px-2 font-medium">{c.email}</td>
                    <td className="py-2 px-2 text-muted-foreground">{c.name || "—"}</td>
                    <td className="py-2 px-2">
                      <div className="flex flex-wrap gap-x-2.5 gap-y-1">
                        {(c.tags || []).slice(0, 3).map(t => <TagDot key={t} tag={t} />)}
                        {(c.tags || []).length > 3 && <span className="text-[11px] text-muted-foreground">+{c.tags.length - 3}</span>}
                      </div>
                    </td>
                    <td className="py-2 px-2 text-right">{c.total_opens}</td>
                    <td className="py-2 px-2 text-right">{c.total_clicks}</td>
                    <td className="py-2 px-2 text-right">
                      <Badge variant={c.engagement_score > 50 ? "default" : "secondary"}>{c.engagement_score}</Badge>
                    </td>
                    <td className="py-2 px-2 text-muted-foreground">{c.source || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {contacts.length > 50 && <p className="text-center text-xs text-muted-foreground py-2">Showing 50 of {contacts.length}</p>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
