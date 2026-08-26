import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Calendar as CalendarIcon, Send, Upload, Link2, Copy, Facebook, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { DictationMicButton } from "@/components/DictationMicButton";

type Platform = "facebook" | "instagram" | "linkedin" | "twitter" | "threads" | "youtube";

const PLATFORMS: { id: Platform; label: string; Icon: any; note?: string }[] = [
  { id: "facebook", label: "Facebook", Icon: Facebook },
  { id: "instagram", label: "Instagram", Icon: Instagram, note: "Image required" },
  { id: "linkedin", label: "LinkedIn", Icon: Linkedin },
  { id: "twitter", label: "X (Twitter)", Icon: Twitter },
  { id: "threads", label: "Threads", Icon: Send, note: "Connect required" },
  { id: "youtube", label: "YouTube", Icon: Youtube, note: "Community post" },
];

const BEST_TIMES = ["Tue 10:00 AM", "Wed 10:00 AM", "Thu 10:00 AM"];

type PostRow = {
  id: string;
  group_id: string | null;
  platform: string;
  content: string;
  media_urls: string[] | null;
  status: string;
  scheduled_for: string | null;
  approval_status: string | null;
  approval_token: string | null;
  connection_id: string | null;
  error_message: string | null;
};

type Connection = { id: string; platform: string; platform_username: string | null; is_active: boolean };

export default function SocialComposer() {
  const { checking: adminLoading } = useRequireAdmin();
  const navigate = useNavigate();

  const [tab, setTab] = useState("compose");
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [selected, setSelected] = useState<Platform[]>(["facebook", "linkedin"]);
  const [scheduleAt, setScheduleAt] = useState("");
  const [requireApproval, setRequireApproval] = useState(false);
  const [saving, setSaving] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [calMonth, setCalMonth] = useState(new Date());

  useEffect(() => {
    if (adminLoading) return;
    void refresh();
    void loadConnections();
  }, [adminLoading]);

  const refresh = async () => {
    const { data } = await supabase
      .from("social_posts")
      .select("id,group_id,platform,content,media_urls,status,scheduled_for,approval_status,approval_token,connection_id,error_message")
      .order("scheduled_for", { ascending: false, nullsFirst: false })
      .limit(500);
    setPosts((data as PostRow[]) || []);
  };

  const loadConnections = async () => {
    const { data } = await supabase
      .from("social_connections")
      .select("id,platform,platform_username,is_active")
      .eq("is_active", true);
    setConnections(data || []);
  };

  const findConnection = (p: Platform) => connections.find((c) => c.platform === p) || null;

  const togglePlatform = (p: Platform) =>
    setSelected((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

  const useBestTime = () => {
    const d = new Date();
    const dow = d.getDay(); // 0..6 Sun..Sat
    const targetDow = 2; // Tue
    const add = (targetDow - dow + 7) % 7 || 7;
    d.setDate(d.getDate() + add);
    d.setHours(10, 0, 0, 0);
    setScheduleAt(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
  };

  const submit = async () => {
    if (!content.trim()) return toast.error("Add post content");
    if (selected.length === 0) return toast.error("Pick at least one platform");
    if (selected.includes("instagram") && !mediaUrl) return toast.error("Instagram requires an image URL");

    setSaving(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      const user_id = u.user?.id;
      if (!user_id) throw new Error("Not signed in");

      const group_id = crypto.randomUUID();
      const approval_token = requireApproval ? crypto.randomUUID().replace(/-/g, "") : null;
      const scheduled_for = scheduleAt ? new Date(scheduleAt).toISOString() : null;
      const status = scheduled_for ? "scheduled" : "draft";
      const approval_status = requireApproval ? "pending_approval" : (scheduled_for ? "approved" : "draft");

      const rows = selected.map((platform) => ({
        user_id,
        group_id,
        platform,
        content,
        media_urls: mediaUrl ? [mediaUrl] : [],
        status,
        scheduled_for,
        approval_status,
        approval_token,
        connection_id: findConnection(platform)?.id ?? null,
      }));

      const { error } = await supabase.from("social_posts").insert(rows);
      if (error) throw error;

      if (approval_token) {
        const url = `${window.location.origin}/approve/social/${approval_token}`;
        await navigator.clipboard.writeText(url).catch(() => {});
        toast.success("Draft saved. Approval link copied to clipboard.");
      } else if (scheduled_for) {
        toast.success(`Scheduled to ${selected.length} platform(s)`);
      } else {
        toast.success("Saved as draft");
      }

      setContent("");
      setMediaUrl("");
      setScheduleAt("");
      setRequireApproval(false);
      void refresh();
    } catch (e: any) {
      toast.error(e.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const importCsv = async () => {
    const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return toast.error("Paste some CSV");
    // Expected header: platform,content,scheduled_for,media_url
    const [header, ...rest] = lines;
    const cols = header.split(",").map((c) => c.trim().toLowerCase());
    const idx = (n: string) => cols.indexOf(n);
    if (idx("platform") < 0 || idx("content") < 0 || idx("scheduled_for") < 0) {
      return toast.error("CSV must have headers: platform,content,scheduled_for[,media_url]");
    }
    const { data: u } = await supabase.auth.getUser();
    const user_id = u.user?.id;
    if (!user_id) return toast.error("Not signed in");

    const rows = rest.map((line) => {
      // simple CSV split - respects double-quoted content
      const parts: string[] = [];
      let cur = "", inQ = false;
      for (const ch of line) {
        if (ch === '"') inQ = !inQ;
        else if (ch === "," && !inQ) { parts.push(cur); cur = ""; }
        else cur += ch;
      }
      parts.push(cur);
      const platform = parts[idx("platform")]?.trim();
      const c = parts[idx("content")]?.trim().replace(/^"|"$/g, "");
      const when = parts[idx("scheduled_for")]?.trim();
      const media = idx("media_url") >= 0 ? parts[idx("media_url")]?.trim() : "";
      return {
        user_id,
        group_id: null,
        platform,
        content: c,
        media_urls: media ? [media] : [],
        status: "scheduled",
        scheduled_for: when ? new Date(when).toISOString() : null,
        approval_status: "approved",
        connection_id: findConnection(platform as Platform)?.id ?? null,
      };
    }).filter((r) => r.platform && r.content && r.scheduled_for);

    if (rows.length === 0) return toast.error("No valid rows found");
    const { error } = await supabase.from("social_posts").insert(rows);
    if (error) return toast.error(error.message);
    toast.success(`Imported ${rows.length} posts`);
    setCsvText("");
    void refresh();
  };

  const copyApprovalLink = async (token: string) => {
    const url = `${window.location.origin}/approve/social/${token}`;
    await navigator.clipboard.writeText(url);
    toast.success("Approval link copied");
  };

  const postNow = async (id: string) => {
    const { data, error } = await supabase.functions.invoke("social-scheduler-tick", { body: { post_id: id } });
    if (error) return toast.error(error.message);
    toast.success("Sent to publisher");
    console.log("post-now result", data);
    void refresh();
  };

  const cancelPost = async (id: string) => {
    const { error } = await supabase.from("social_posts").update({ status: "canceled" }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Canceled");
    void refresh();
  };

  // Calendar grid
  const monthGrid = useMemo(() => {
    const first = new Date(calMonth.getFullYear(), calMonth.getMonth(), 1);
    const startDow = first.getDay();
    const daysInMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0).getDate();
    const cells: { date: Date | null }[] = [];
    for (let i = 0; i < startDow; i++) cells.push({ date: null });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ date: new Date(calMonth.getFullYear(), calMonth.getMonth(), d) });
    return cells;
  }, [calMonth]);

  const postsByDay = useMemo(() => {
    const map = new Map<string, PostRow[]>();
    for (const p of posts) {
      if (!p.scheduled_for) continue;
      const d = new Date(p.scheduled_for);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const arr = map.get(key) || [];
      arr.push(p);
      map.set(key, arr);
    }
    return map;
  }, [posts]);

  if (adminLoading) return <div className="p-8 text-muted-foreground">Loading...</div>;

  return (
    <div className="min-h-screen bg-background p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">Social Composer</h1>
          <p className="text-sm text-muted-foreground mt-1">One draft, every platform. Schedule, approve, and track in one place.</p>
        </div>
        <Button variant="outline" onClick={() => navigate("/admin/erp")}>Back to ERP</Button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="compose"><Send className="w-4 h-4 mr-2" /> Compose</TabsTrigger>
          <TabsTrigger value="calendar"><CalendarIcon className="w-4 h-4 mr-2" /> Calendar</TabsTrigger>
          <TabsTrigger value="bulk"><Upload className="w-4 h-4 mr-2" /> Bulk CSV</TabsTrigger>
          <TabsTrigger value="queue">Queue ({posts.filter((p) => p.status === "scheduled").length})</TabsTrigger>
        </TabsList>

        {/* ---------- COMPOSE ---------- */}
        <TabsContent value="compose" className="space-y-4">
          <Card className="p-6 space-y-4">
            <div>
              <label className="text-sm font-semibold mb-2 block">Post content</label>
              <div className="relative">
                <Textarea rows={6} value={content} onChange={(e) => setContent(e.target.value)} placeholder="What do you want to share? Tap the mic to dictate." className="pr-12" />
                <DictationMicButton
                  className="absolute right-2 bottom-2"
                  onText={(t) => setContent((prev: string) => (prev ? `${prev} ${t}` : t))}
                  mergeText={(current, dictated) => (current ? `${current} ${dictated}` : dictated)}
                  getCurrentText={() => content}
                  onReplace={(t) => setContent(t)}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">{content.length} chars</p>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">Image / video URL (optional, required for Instagram)</label>
              <Input value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} placeholder="https://..." />
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">Publish to</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {PLATFORMS.map(({ id, label, Icon, note }) => {
                  const conn = findConnection(id);
                  const on = selected.includes(id);
                  return (
                    <button
                      key={id}
                      onClick={() => togglePlatform(id)}
                      className={`flex items-center gap-2 p-3 rounded-lg border text-left transition-colors ${on ? "border-accent bg-accent/10" : "border-border hover:border-accent/40"}`}
                    >
                      <Icon className="w-4 h-4" />
                      <div className="flex-1">
                        <div className="text-sm font-medium">{label}</div>
                        <div className="text-xs text-muted-foreground">
                          {conn ? `Connected${conn.platform_username ? `: ${conn.platform_username}` : ""}` : note || "Not connected"}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-2 block">Schedule for (leave empty to save as draft)</label>
                <div className="flex gap-2">
                  <Input type="datetime-local" value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} />
                  <Button variant="outline" size="sm" onClick={useBestTime} title={`Best time: ${BEST_TIMES.join(", ")}`}>Best time</Button>
                </div>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox checked={requireApproval} onCheckedChange={(v) => setRequireApproval(!!v)} />
                  Require client approval before send
                </label>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={submit} disabled={saving}>{saving ? "Saving..." : (scheduleAt ? (requireApproval ? "Save & get approval link" : "Schedule") : "Save draft")}</Button>
            </div>
          </Card>
        </TabsContent>

        {/* ---------- CALENDAR ---------- */}
        <TabsContent value="calendar" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-lg font-heading font-bold">
              {calMonth.toLocaleString("default", { month: "long", year: "numeric" })}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1))}>Prev</Button>
              <Button variant="outline" size="sm" onClick={() => setCalMonth(new Date())}>Today</Button>
              <Button variant="outline" size="sm" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1))}>Next</Button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="bg-muted p-2 text-xs font-semibold text-center">{d}</div>
            ))}
            {monthGrid.map((cell, i) => {
              if (!cell.date) return <div key={i} className="bg-card min-h-24" />;
              const key = `${cell.date.getFullYear()}-${cell.date.getMonth()}-${cell.date.getDate()}`;
              const dayPosts = postsByDay.get(key) || [];
              const isToday = cell.date.toDateString() === new Date().toDateString();
              return (
                <div key={i} className={`bg-card min-h-24 p-2 space-y-1 ${isToday ? "ring-1 ring-accent" : ""}`}>
                  <div className="text-xs font-semibold">{cell.date.getDate()}</div>
                  {dayPosts.slice(0, 3).map((p) => (
                    <div key={p.id} className={`text-[10px] px-1.5 py-0.5 rounded truncate ${p.status === "published" ? "bg-green-500/15 text-green-600" : p.status === "failed" ? "bg-red-500/15 text-red-600" : p.approval_status === "pending_approval" ? "bg-yellow-500/15 text-yellow-700" : "bg-accent/15 text-accent"}`} title={`${p.platform}: ${p.content.slice(0, 80)}`}>
                      {p.platform.slice(0, 2).toUpperCase()} · {new Date(p.scheduled_for!).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  ))}
                  {dayPosts.length > 3 && <div className="text-[10px] text-muted-foreground">+{dayPosts.length - 3} more</div>}
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* ---------- BULK ---------- */}
        <TabsContent value="bulk" className="space-y-4">
          <Card className="p-6 space-y-3">
            <div className="text-sm">
              <p className="font-semibold mb-1">CSV format</p>
              <code className="block bg-muted p-2 rounded text-xs">platform,content,scheduled_for,media_url<br />linkedin,"Big news today!",2026-07-20T10:00,https://...<br />facebook,"Same post FB style",2026-07-20T14:00,</code>
            </div>
            <Textarea rows={10} value={csvText} onChange={(e) => setCsvText(e.target.value)} placeholder="Paste CSV here..." className="font-mono text-xs" />
            <Button onClick={importCsv}><Upload className="w-4 h-4 mr-2" /> Import</Button>
          </Card>
        </TabsContent>

        {/* ---------- QUEUE ---------- */}
        <TabsContent value="queue" className="space-y-2">
          {posts.length === 0 && <p className="text-sm text-muted-foreground">No posts yet.</p>}
          {posts.map((p) => (
            <Card key={p.id} className="p-4 flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline">{p.platform}</Badge>
                  <Badge variant={p.status === "published" ? "default" : p.status === "failed" ? "destructive" : "secondary"}>{p.status}</Badge>
                  {p.approval_status === "pending_approval" && <Badge className="bg-yellow-500/20 text-yellow-700 border-yellow-500/30">Pending approval</Badge>}
                  {p.approval_status === "approved" && p.approval_token && <Badge className="bg-green-500/20 text-green-700 border-green-500/30">Approved</Badge>}
                  {p.approval_status === "changes_requested" && <Badge className="bg-orange-500/20 text-orange-700 border-orange-500/30">Changes requested</Badge>}
                  <span className="text-xs text-muted-foreground">
                    {p.scheduled_for ? new Date(p.scheduled_for).toLocaleString() : "unscheduled"}
                  </span>
                </div>
                <p className="text-sm mt-1 line-clamp-2">{p.content}</p>
                {p.error_message && <p className="text-xs text-red-600 mt-1">Error: {p.error_message}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                {p.approval_token && (
                  <Button variant="outline" size="sm" onClick={() => copyApprovalLink(p.approval_token!)} title="Copy approval link">
                    <Link2 className="w-3.5 h-3.5" />
                  </Button>
                )}
                {(p.status === "scheduled" || p.status === "draft") && p.approval_status !== "pending_approval" && (
                  <Button variant="outline" size="sm" onClick={() => postNow(p.id)}>Post now</Button>
                )}
                {p.status !== "published" && p.status !== "canceled" && (
                  <Button variant="ghost" size="sm" onClick={() => cancelPost(p.id)}>Cancel</Button>
                )}
              </div>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
