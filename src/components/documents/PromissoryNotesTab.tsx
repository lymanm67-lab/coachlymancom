import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Eye, Copy, Send, Trash2, Landmark, DollarSign, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import PromissoryNoteComposer from "@/components/documents/PromissoryNoteComposer";

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-blue-500/20 text-blue-400",
  viewed: "bg-amber-500/20 text-amber-400",
  signed: "bg-emerald-500/20 text-emerald-400",
  active: "bg-emerald-500/20 text-emerald-400",
  paid_off: "bg-accent/20 text-accent",
  defaulted: "bg-destructive/20 text-destructive",
};

interface PromissoryNotesTabProps {
  templateData?: any;
  onTemplateConsumed?: () => void;
}

const PromissoryNotesTab = ({ templateData, onTemplateConsumed }: PromissoryNotesTabProps) => {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [prefillData, setPrefillData] = useState<any>(undefined);

  // Open composer when template data arrives
  useEffect(() => {
    if (templateData) {
      setPrefillData(templateData);
      setCreating(true);
      onTemplateConsumed?.();
    }
  }, [templateData]);

  const { data: notes, isLoading } = useQuery({
    queryKey: ["promissory-notes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("promissory_notes")
        .select("*, clients(name, company)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("promissory_notes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["promissory-notes"] });
      toast.success("Promissory note deleted");
    },
  });

  const copyShareLink = (token: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/promissory-note/${token}`);
    toast.success("Share link copied!");
  };

  const sendNote = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.functions.invoke("send-promissory-email", {
        body: { noteId: id },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["promissory-notes"] });
      toast.success(data?.message || "Promissory note sent to client!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to send promissory note");
    },
  });

  if (editingId || creating) {
    return (
      <PromissoryNoteComposer
        noteId={editingId}
        onClose={() => { setEditingId(null); setCreating(false); setPrefillData(undefined); }}
        onSaved={() => {
          setEditingId(null);
          setCreating(false);
          setPrefillData(undefined);
          queryClient.invalidateQueries({ queryKey: ["promissory-notes"] });
        }}
        defaultData={prefillData}
      />
    );
  }

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button onClick={() => setCreating(true)} className="btn-premium gap-2">
          <Plus className="w-4 h-4" /> New Promissory Note
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !notes?.length ? (
        <Card className="text-center py-16">
          <CardContent>
            <Landmark className="w-12 h-12 mx-auto text-muted-foreground/40 mb-4" />
            <p className="text-muted-foreground">No promissory notes yet. Create your first one!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notes.map((n: any) => (
            <Card key={n.id} className="hover:border-accent/30 transition-colors">
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold truncate">{n.title}</h3>
                    <Badge className={statusColors[n.status] || ""} variant="secondary">{n.status}</Badge>
                    <Badge variant="outline" className="gap-1">
                      <DollarSign className="w-3 h-3" />
                      {(n.principal_cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {(n.clients as any)?.company || (n.clients as any)?.name || "No borrower"} ·{" "}
                    {format(new Date(n.created_at), "MMM d, yyyy")}
                    {n.interest_rate > 0 && ` · ${n.interest_rate}% ${n.interest_type}`}
                    {` · ${n.term_months}mo`}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => setEditingId(n.id)} title="Edit"><Eye className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => window.open(`/promissory-note/${n.share_token}`, '_blank')} title="Preview"><ExternalLink className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => copyShareLink(n.share_token)} title="Copy link"><Copy className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => sendNote.mutate(n.id)} title="Send to client" disabled={sendNote.isPending}><Send className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(n.id)} title="Delete" className="hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
};

export default PromissoryNotesTab;
