import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, RefreshCw, CheckCircle2, AlertTriangle, Database } from "lucide-react";

type Row = {
  id: string;
  video_id: string;
  title: string | null;
  profile: string | null;
  created_at: string;
};

export const LibraryPersistenceTest = () => {
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const check = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("Not signed in. RLS will block reads.");
        setUserId(null);
        setUserEmail(null);
        setCount(null);
        setRows([]);
        return;
      }
      setUserId(user.id);
      setUserEmail(user.email ?? null);

      const { count: total, error: countErr } = await supabase
        .from("yt_opportunity_library")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);
      if (countErr) throw countErr;

      const { data, error: rowsErr } = await supabase
        .from("yt_opportunity_library")
        .select("id, video_id, title, profile, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5);
      if (rowsErr) throw rowsErr;

      setCount(total ?? 0);
      setRows((data as Row[]) || []);
      setLastChecked(new Date());
    } catch (e: any) {
      setError(e?.message || "Query failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { check(); }, []);

  const ok = count !== null && count > 0;

  return (
    <Card className="p-4 border-border bg-card/60 mb-4">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-foreground text-sm">Library Persistence Test</h3>
          {count !== null && (
            ok ? (
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 gap-1">
                <CheckCircle2 className="w-3 h-3" /> {count} saved
              </Badge>
            ) : (
              <Badge variant="outline" className="gap-1 text-amber-300 border-amber-500/40">
                <AlertTriangle className="w-3 h-3" /> 0 rows
              </Badge>
            )
          )}
        </div>
        <Button size="sm" variant="outline" onClick={check} disabled={loading} className="gap-1.5">
          {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
          Re-check
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 gap-2 text-xs text-muted-foreground mb-3">
        <div>
          <span className="text-foreground/60">User ID:</span>{" "}
          <code className="text-foreground/90">{userId ?? "—"}</code>
        </div>
        <div>
          <span className="text-foreground/60">Email:</span>{" "}
          <span className="text-foreground/90">{userEmail ?? "—"}</span>
        </div>
        <div>
          <span className="text-foreground/60">Table:</span>{" "}
          <code className="text-foreground/90">yt_opportunity_library</code>
        </div>
        <div>
          <span className="text-foreground/60">Last checked:</span>{" "}
          <span className="text-foreground/90">{lastChecked?.toLocaleTimeString() ?? "—"}</span>
        </div>
      </div>

      {error && (
        <div className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded p-2 mb-2">
          {error}
        </div>
      )}

      {rows.length > 0 ? (
        <div className="space-y-1.5">
          <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Latest 5 saved rows</div>
          {rows.map(r => (
            <div key={r.id} className="text-xs flex items-center gap-2 py-1 border-t border-border/50">
              <Badge variant="secondary" className="text-[10px] shrink-0">{r.profile || "?"}</Badge>
              <span className="truncate flex-1 text-foreground/90">{r.title || r.video_id}</span>
              <span className="text-muted-foreground shrink-0">{new Date(r.created_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      ) : !error && count === 0 ? (
        <div className="text-xs text-muted-foreground italic">
          No rows yet. Open YT Opportunity Engine, run a search, click "Save to Library" on a video, then hit Re-check.
        </div>
      ) : null}
    </Card>
  );
};

export default LibraryPersistenceTest;
