import { useEffect, useState } from "react";
import { useOutletContext, Link } from "react-router-dom";
import { Calendar, FileText, StickyNote, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { fetchPortalSessions, fetchPortalNotes, PortalUser } from "@/hooks/usePortalData";

export default function PortalHome() {
  const { user } = useOutletContext<{ user: PortalUser }>();
  const [nextSession, setNextSession] = useState<any>(null);
  const [latestNote, setLatestNote] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [sessions, notes] = await Promise.all([
        fetchPortalSessions(user.email),
        fetchPortalNotes(user.id),
      ]);
      setNextSession(sessions.find((s) => new Date(s.start_at) > new Date()) ?? null);
      setLatestNote(notes[0] ?? null);
      setLoading(false);
    })();
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold mb-1">Welcome back</h1>
        <p className="text-muted-foreground">Everything in one place: your sessions, documents, notes, and progress.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-base"><Calendar className="w-4 h-4" /> Next session</CardTitle>
            <Link to="/portal/sessions" className="text-xs text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-16 animate-pulse bg-muted/40 rounded" />
            ) : nextSession ? (
              <>
                <div className="font-semibold text-lg">
                  {new Date(nextSession.start_at).toLocaleString(undefined, { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                </div>
                <div className="text-sm text-muted-foreground mb-3">Status: {nextSession.status}</div>
                {nextSession.meet_url && (
                  <Button size="sm" asChild>
                    <a href={nextSession.meet_url} target="_blank" rel="noopener noreferrer">Join meeting <ArrowRight className="w-3 h-3 ml-1" /></a>
                  </Button>
                )}
              </>
            ) : (
              <div className="text-sm text-muted-foreground">
                No upcoming sessions. <Link to="/book" className="text-primary hover:underline">Book one</Link>.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-2 text-base"><StickyNote className="w-4 h-4" /> Latest note</CardTitle>
            <Link to="/portal/notes" className="text-xs text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-16 animate-pulse bg-muted/40 rounded" />
            ) : latestNote ? (
              <>
                <p className="text-sm line-clamp-3">{latestNote.body}</p>
                <div className="text-xs text-muted-foreground mt-2">{new Date(latestNote.created_at).toLocaleDateString()}</div>
              </>
            ) : (
              <div className="text-sm text-muted-foreground">No notes shared yet. Your coach will share notes here after sessions.</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><FileText className="w-4 h-4" /> Quick actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-3">
          <Button variant="outline" asChild><Link to="/portal/documents">View documents</Link></Button>
          <Button variant="outline" asChild><Link to="/portal/learning">Continue learning</Link></Button>
          <Button variant="outline" asChild><Link to="/book">Book a session</Link></Button>
        </CardContent>
      </Card>
    </div>
  );
}
