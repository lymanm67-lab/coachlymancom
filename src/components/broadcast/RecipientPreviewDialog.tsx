import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Send, Users, Search } from "lucide-react";
import { toast } from "sonner";

type Contact = { id: string; email: string; name: string | null; tags: string[]; status: string };

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  campaignId: string;
  campaignName: string;
  initialTags?: string[];
  onSent?: () => void;
}

export default function RecipientPreviewDialog({ open, onOpenChange, campaignId, campaignName, initialTags = [], onSent }: Props) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>(initialTags);
  const [search, setSearch] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => { if (open) setSelectedTags(initialTags); }, [open, initialTags.join(",")]);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    supabase.from("broadcast_contacts")
      .select("id,email,name,tags,status")
      .eq("status", "active")
      .limit(2000)
      .then(({ data, error }) => {
        if (error) toast.error(error.message);
        setContacts((data as Contact[]) || []);
        setLoading(false);
      });
  }, [open]);

  const tagCounts = useMemo(() => {
    const map = new Map<string, number>();
    contacts.forEach(c => (c.tags || []).forEach(t => map.set(t, (map.get(t) || 0) + 1)));
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [contacts]);

  const filtered = useMemo(() => {
    return contacts.filter(c => {
      if (selectedTags.length > 0 && !selectedTags.some(t => (c.tags || []).includes(t))) return false;
      if (search && !`${c.email} ${c.name || ""}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [contacts, selectedTags, search]);

  const toggleTag = (t: string) => setSelectedTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);

  const handleSend = async () => {
    if (filtered.length === 0) { toast.error("No recipients selected"); return; }
    if (!confirm(`Send to ${filtered.length} recipient(s)? This cannot be undone.`)) return;
    setSending(true);
    try {
      // Save the segment to the campaign first so the edge function picks it up
      const { error: updErr } = await supabase.from("broadcast_campaigns")
        .update({ segment_filter: { tags: selectedTags } })
        .eq("id", campaignId);
      if (updErr) throw updErr;

      const { data, error } = await supabase.functions.invoke("broadcast-send", {
        body: { action: "send_campaign", campaign_id: campaignId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success(`Sent: ${data.sent}, Failed: ${data.failed}`);
      onOpenChange(false);
      onSent?.();
    } catch (err: any) {
      toast.error(err.message || "Send failed");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Preview & Select Recipients</DialogTitle>
          <DialogDescription>{campaignName}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 overflow-hidden flex-1 flex flex-col">
          <div>
            <div className="text-xs font-medium mb-2 text-muted-foreground">Filter by tag (click to toggle)</div>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              {tagCounts.length === 0 && !loading && <span className="text-xs text-muted-foreground">No tags found</span>}
              {tagCounts.map(([tag, count]) => (
                <Badge
                  key={tag}
                  variant={selectedTags.includes(tag) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleTag(tag)}
                >
                  {tag} <span className="ml-1 opacity-70">({count})</span>
                </Badge>
              ))}
            </div>
            {selectedTags.length > 0 && (
              <Button variant="ghost" size="sm" className="mt-1 h-6 text-xs" onClick={() => setSelectedTags([])}>
                Clear filters
              </Button>
            )}
          </div>

          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" className="pl-8" />
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="font-medium">{filtered.length}</span>
              <span className="text-muted-foreground">of {contacts.length} active contacts will receive this</span>
            </div>
          </div>

          <ScrollArea className="flex-1 border rounded-md min-h-[200px]">
            {loading ? (
              <div className="flex items-center justify-center p-8"><Loader2 className="h-5 w-5 animate-spin" /></div>
            ) : filtered.length === 0 ? (
              <div className="text-center text-muted-foreground p-8 text-sm">No matching contacts</div>
            ) : (
              <div className="divide-y">
                {filtered.slice(0, 200).map(c => (
                  <div key={c.id} className="px-3 py-2 text-sm flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">{c.name || c.email}</div>
                      <div className="text-xs text-muted-foreground truncate">{c.email}</div>
                    </div>
                    <div className="flex gap-1 flex-wrap justify-end max-w-[50%]">
                      {(c.tags || []).slice(0, 3).map(t => (
                        <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>
                      ))}
                    </div>
                  </div>
                ))}
                {filtered.length > 200 && (
                  <div className="text-center text-xs text-muted-foreground py-2">
                    Showing first 200 of {filtered.length}. All {filtered.length} will be sent.
                  </div>
                )}
              </div>
            )}
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={sending}>Cancel</Button>
          <Button onClick={handleSend} disabled={sending || filtered.length === 0}>
            {sending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Send className="h-4 w-4 mr-1" />}
            Send to {filtered.length}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
