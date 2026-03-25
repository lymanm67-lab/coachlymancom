import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Eye, Copy, Send, Trash2, FileText, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import ProposalComposer from "@/components/proposals/ProposalComposer";
import { Helmet } from "react-helmet-async";

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-blue-500/20 text-blue-400",
  viewed: "bg-amber-500/20 text-amber-400",
  accepted: "bg-emerald-500/20 text-emerald-400",
  declined: "bg-destructive/20 text-destructive",
};

const AdminProposals = () => {
  useRequireAdmin();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const { data: proposals, isLoading } = useQuery({
    queryKey: ["proposals"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("proposals")
        .select("*, clients(name, company)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("proposals").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      toast.success("Proposal deleted");
    },
  });

  const copyShareLink = (token: string) => {
    const url = `${window.location.origin}/proposal/${token}`;
    navigator.clipboard.writeText(url);
    toast.success("Share link copied!");
  };

  const sendProposal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("proposals")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      toast.success("Proposal marked as sent");
    },
  });

  if (editingId || creating) {
    return (
      <ProposalComposer
        proposalId={editingId}
        onClose={() => { setEditingId(null); setCreating(false); }}
        onSaved={() => {
          setEditingId(null);
          setCreating(false);
          queryClient.invalidateQueries({ queryKey: ["proposals"] });
        }}
      />
    );
  }

  return (
    <>
      <Helmet>
        <title>Proposals | Admin</title>
      </Helmet>
      <div className="container max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-display font-bold">Proposals</h1>
            <p className="text-sm text-muted-foreground">Create, send, and track client proposals</p>
          </div>
          <Button onClick={() => setCreating(true)} className="btn-premium gap-2">
            <Plus className="w-4 h-4" />
            New Proposal
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !proposals?.length ? (
          <Card className="text-center py-16">
            <CardContent>
              <FileText className="w-12 h-12 mx-auto text-muted-foreground/40 mb-4" />
              <p className="text-muted-foreground">No proposals yet. Create your first one!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {proposals.map((p: any) => (
              <Card key={p.id} className="hover:border-accent/30 transition-colors">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold truncate">{p.title}</h3>
                      <Badge className={statusColors[p.status] || ""} variant="secondary">
                        {p.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {(p.clients as any)?.company || (p.clients as any)?.name || "No client"} ·{" "}
                      {format(new Date(p.created_at), "MMM d, yyyy")}
                      {p.valid_until && ` · Expires ${format(new Date(p.valid_until), "MMM d")}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" onClick={() => setEditingId(p.id)} title="Edit">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => {
                      if (p.status === 'draft') {
                        toast.info("Send the proposal first to preview the client view. Opening editor instead.");
                        setEditingId(p.id);
                      } else {
                        window.open(`/proposal/${p.share_token}`, '_blank');
                      }
                    }} title="Preview">
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => copyShareLink(p.share_token)} title="Copy link">
                      <Copy className="w-4 h-4" />
                    </Button>
                    {p.status === "draft" && (
                      <Button variant="ghost" size="icon" onClick={() => sendProposal.mutate(p.id)} title="Mark sent">
                        <Send className="w-4 h-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(p.id)} title="Delete" className="hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default AdminProposals;
