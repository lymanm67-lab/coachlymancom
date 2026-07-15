import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function SocialGroupApproval() {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<any[]>([]);
  const [notes, setNotes] = useState("");
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    void load();
  }, [token]);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc("get_social_group_by_token", { _token: token });
    if (error) toast.error(error.message);
    setPosts((data as any[]) || []);
    setLoading(false);
  };

  const decide = async (decision: "approved" | "changes_requested") => {
    const { error } = await supabase.rpc("set_social_group_approval", {
      _token: token as string,
      _status: decision,
      _notes: notes || "",
      _approver_email: "",
    });
    if (error) return toast.error(error.message);
    setDone(decision);
  };

  if (loading) return <div className="p-8 text-muted-foreground">Loading...</div>;
  if (posts.length === 0) return <div className="p-8">This approval link is invalid or has expired.</div>;

  if (done) {
    return (
      <div className="min-h-screen bg-background p-8 flex items-center justify-center">
        <Card className="p-8 max-w-md text-center">
          <h1 className="text-2xl font-heading font-bold mb-2">
            {done === "approved" ? "Approved — thank you!" : "Changes requested"}
          </h1>
          <p className="text-muted-foreground">The team has been notified.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Review social posts</h1>
        <p className="text-sm text-muted-foreground mt-1">Approve or request changes for the drafts below.</p>
      </div>

      {posts.map((p) => (
        <Card key={p.id} className="p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline">{p.platform}</Badge>
            {p.scheduled_for && (
              <span className="text-xs text-muted-foreground">
                Scheduled: {new Date(p.scheduled_for).toLocaleString()}
              </span>
            )}
          </div>
          <p className="whitespace-pre-wrap text-sm">{p.content}</p>
          {p.media_urls && p.media_urls[0] && (
            <img src={p.media_urls[0]} alt="" className="rounded-lg max-h-64 object-cover" />
          )}
        </Card>
      ))}

      <Card className="p-4 space-y-3">
        <label className="text-sm font-semibold">Notes (optional)</label>
        <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any comments or requested edits..." />
        <div className="flex gap-2">
          <Button onClick={() => decide("approved")}>Approve all</Button>
          <Button variant="outline" onClick={() => decide("changes_requested")}>Request changes</Button>
        </div>
      </Card>
    </div>
  );
}
