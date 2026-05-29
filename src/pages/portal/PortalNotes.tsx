import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { StickyNote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { fetchPortalNotes, PortalUser } from "@/hooks/usePortalData";

export default function PortalNotes() {
  const { user } = useOutletContext<{ user: PortalUser }>();
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPortalNotes(user.id).then((d) => { setNotes(d); setLoading(false); });
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold mb-1 flex items-center gap-2"><StickyNote className="w-6 h-6" /> Notes from your coach</h1>
        <p className="text-sm text-muted-foreground">Session notes and recommendations your coach has shared with you.</p>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 bg-muted/40 animate-pulse rounded" />)}</div>
      ) : notes.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-muted-foreground">No notes shared yet. After your next session, your coach can share notes here.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {notes.map((n) => (
            <Card key={n.id}>
              <CardContent className="p-4">
                <div className="text-xs text-muted-foreground mb-2">{new Date(n.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</div>
                <p className="whitespace-pre-wrap text-sm">{n.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
