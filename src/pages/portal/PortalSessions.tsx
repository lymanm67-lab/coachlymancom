import { useEffect, useState } from "react";
import { useOutletContext, Link } from "react-router-dom";
import { Calendar, Video, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { fetchPortalSessions, PortalUser } from "@/hooks/usePortalData";

export default function PortalSessions() {
  const { user } = useOutletContext<{ user: PortalUser }>();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPortalSessions(user.email).then((d) => { setSessions(d); setLoading(false); });
  }, [user]);

  const now = new Date();
  const upcoming = sessions.filter((s) => new Date(s.start_at) >= now);
  const past = sessions.filter((s) => new Date(s.start_at) < now);

  const Item = ({ s }: { s: any }) => (
    <Card>
      <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="font-semibold">
            {new Date(s.start_at).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
          </div>
          <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
            <Badge variant="outline" className="text-xs">{s.status}</Badge>
            {s.guest_timezone}
          </div>
        </div>
        <div className="flex gap-2">
          {s.meet_url && (
            <Button size="sm" asChild>
              <a href={s.meet_url} target="_blank" rel="noopener noreferrer"><Video className="w-3 h-3 mr-1" /> Join</a>
            </Button>
          )}
          {s.cancel_token && (
            <Button size="sm" variant="outline" asChild>
              <Link to={`/booking/${s.reschedule_token || s.cancel_token}/manage`}><ExternalLink className="w-3 h-3 mr-1" /> Manage</Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold mb-1 flex items-center gap-2"><Calendar className="w-6 h-6" /> Sessions</h1>
          <p className="text-sm text-muted-foreground">All your past and upcoming meetings.</p>
        </div>
        <Button asChild><Link to="/book">Book new session</Link></Button>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-20 bg-muted/40 animate-pulse rounded" />)}</div>
      ) : sessions.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-muted-foreground">No sessions yet. <Link to="/book" className="text-primary hover:underline">Book your first one</Link>.</CardContent></Card>
      ) : (
        <>
          {upcoming.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2">Upcoming ({upcoming.length})</h2>
              <div className="space-y-2">{upcoming.map((s) => <Item key={s.id} s={s} />)}</div>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2">Past ({past.length})</h2>
              <div className="space-y-2">{past.map((s) => <Item key={s.id} s={s} />)}</div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
