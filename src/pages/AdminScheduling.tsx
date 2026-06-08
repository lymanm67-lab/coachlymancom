import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Helmet } from "react-helmet-async";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus, Calendar, Link2, ExternalLink, Copy, Save, Check } from "lucide-react";
import { toast } from "sonner";
import { ResponsesTab } from "@/components/admin/ResponsesTab";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const AdminScheduling = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [host, setHost] = useState<any>(null);
  const [eventTypes, setEventTypes] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [blocks, setBlocks] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [googleAccounts, setGoogleAccounts] = useState<any[]>([]);
  const [outlookAccounts, setOutlookAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("events");

  const reload = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    let { data: h } = await supabase.from("scheduling_hosts").select("id,user_id,slug,display_name,bio,avatar_url,timezone,google_calendar_id,outlook_calendar_id,outlook_email,outlook_connected_at,active,created_at,updated_at").eq("user_id", user.id).maybeSingle();
    if (!h) {
      const slug = `host-${user.id.slice(0, 8)}`;
      const { data: created } = await supabase.from("scheduling_hosts").insert({
        user_id: user.id, slug, display_name: user.email?.split("@")[0] || "Host",
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }).select().single();
      h = created;
    }
    setHost(h);
    if (h) {
      const [{ data: ets }, { data: rs }, { data: bs }, { data: gas }, { data: oas }, { data: blks }] = await Promise.all([
        supabase.from("event_types").select("*").eq("host_id", h.id).order("created_at"),
        supabase.from("availability_rules").select("*").eq("host_id", h.id).order("day_of_week"),
        supabase.from("bookings").select("*, event_types(title)").eq("host_id", h.id).order("start_at", { ascending: false }).limit(100),
        supabase.from("host_google_accounts").select("id, google_email, is_primary, connected_at").eq("host_id", h.id).order("connected_at"),
        supabase.from("host_outlook_accounts").select("id, outlook_email, is_primary, connected_at").eq("host_id", h.id).order("connected_at"),
        supabase.from("scheduling_recurring_blocks").select("*").eq("host_id", h.id).order("day_of_week"),
      ]);
      setEventTypes(ets || []); setRules(rs || []); setBookings(bs || []); setGoogleAccounts(gas || []); setOutlookAccounts(oas || []); setBlocks(blks || []);
    }
    setLoading(false);
  };

  useEffect(() => { if (isAdmin) reload(); }, [isAdmin]);

  const updateHost = async (patch: any) => {
    const { error } = await supabase.from("scheduling_hosts").update(patch).eq("id", host.id);
    if (error) toast.error(error.message); else { setHost({ ...host, ...patch }); toast.success("Saved"); }
  };

  const connectGoogle = async () => {
    const oauthWindow = window.open("about:blank", "_blank");
    const { data, error } = await supabase.functions.invoke("scheduling-google-oauth-init", {
      body: { return_url: "/admin/scheduling", return_origin: window.location.origin },
    });
    if (error || !data?.url) {
      oauthWindow?.close();
      toast.error("Could not start Google connect");
      return;
    }
    if (oauthWindow) oauthWindow.location.href = data.url;
    else window.location.href = data.url;
  };

  const disconnectGoogleAccount = async (acctId: string, wasPrimary: boolean) => {
    if (!confirm("Disconnect this Google account? Booked events stay on the calendar; future busy times stop syncing.")) return;
    const { error } = await supabase.from("host_google_accounts").delete().eq("id", acctId);
    if (error) { toast.error(error.message); return; }
    if (wasPrimary) {
      // Promote oldest remaining to primary
      const { data: remaining } = await supabase.from("host_google_accounts")
        .select("id, refresh_token").eq("host_id", host.id).order("connected_at").limit(1);
      if (remaining && remaining.length > 0) {
        await supabase.from("host_google_accounts").update({ is_primary: true }).eq("id", remaining[0].id);
        await supabase.from("scheduling_hosts").update({ google_refresh_token: remaining[0].refresh_token }).eq("id", host.id);
      } else {
        await supabase.from("scheduling_hosts").update({ google_refresh_token: null }).eq("id", host.id);
      }
    }
    toast.success("Disconnected");
    reload();
  };

  const setPrimaryGoogleAccount = async (acctId: string) => {
    const acct = googleAccounts.find((a) => a.id === acctId);
    if (!acct) return;
    // Need refresh token — refetch
    const { data: full } = await supabase.from("host_google_accounts")
      .select("refresh_token").eq("id", acctId).maybeSingle();
    if (!full) return;
    await supabase.from("host_google_accounts").update({ is_primary: false }).eq("host_id", host.id);
    await supabase.from("host_google_accounts").update({ is_primary: true }).eq("id", acctId);
    await supabase.from("scheduling_hosts").update({ google_refresh_token: full.refresh_token }).eq("id", host.id);
    toast.success(`${acct.google_email} is now primary`);
    reload();
  };

  const connectOutlook = async () => {
    const oauthWindow = window.open("about:blank", "_blank");
    const { data, error } = await supabase.functions.invoke("scheduling-outlook-oauth-init", {
      body: { return_url: "/admin/scheduling", return_origin: window.location.origin },
    });
    if (error || !data?.url) {
      oauthWindow?.close();
      toast.error("Could not start Outlook connect");
      return;
    }
    if (oauthWindow) oauthWindow.location.href = data.url;
    else window.location.href = data.url;
  };

  const disconnectOutlookAccount = async (acctId: string, wasPrimary: boolean) => {
    if (!confirm("Disconnect this Outlook account? Booked events stay on the calendar; future busy times stop syncing.")) return;
    const { error } = await supabase.from("host_outlook_accounts").delete().eq("id", acctId);
    if (error) { toast.error(error.message); return; }
    if (wasPrimary) {
      const { data: remaining } = await supabase.from("host_outlook_accounts")
        .select("id, refresh_token, outlook_email").eq("host_id", host.id).order("connected_at").limit(1);
      if (remaining && remaining.length > 0) {
        await supabase.from("host_outlook_accounts").update({ is_primary: true }).eq("id", remaining[0].id);
        await supabase.from("scheduling_hosts").update({
          outlook_refresh_token: remaining[0].refresh_token,
          outlook_email: remaining[0].outlook_email,
        }).eq("id", host.id);
      } else {
        await supabase.from("scheduling_hosts").update({ outlook_refresh_token: null, outlook_email: null }).eq("id", host.id);
      }
    }
    toast.success("Disconnected");
    reload();
  };

  const setPrimaryOutlookAccount = async (acctId: string) => {
    const acct = outlookAccounts.find((a) => a.id === acctId);
    if (!acct) return;
    const { data: full } = await supabase.from("host_outlook_accounts")
      .select("refresh_token, outlook_email").eq("id", acctId).maybeSingle();
    if (!full) return;
    await supabase.from("host_outlook_accounts").update({ is_primary: false }).eq("host_id", host.id);
    await supabase.from("host_outlook_accounts").update({ is_primary: true }).eq("id", acctId);
    await supabase.from("scheduling_hosts").update({
      outlook_refresh_token: full.refresh_token,
      outlook_email: full.outlook_email,
    }).eq("id", host.id);
    toast.success(`${acct.outlook_email} is now primary`);
    reload();
  };

  const addEventType = async () => {
    const { error } = await supabase.from("event_types").insert({
      host_id: host.id, slug: `meeting-${Date.now()}`, title: "30 Minute Meeting", duration_minutes: 30,
    });
    if (error) toast.error(error.message); else reload();
  };

  const updateEventType = async (id: string, patch: any) => {
    const { error } = await supabase.from("event_types").update(patch).eq("id", id);
    if (error) toast.error(error.message); else reload();
  };

  const deleteEventType = async (id: string) => {
    if (!confirm("Delete event type?")) return;
    await supabase.from("event_types").delete().eq("id", id);
    reload();
  };

  const addRule = async (dow: number) => {
    await supabase.from("availability_rules").insert({ host_id: host.id, day_of_week: dow, start_time: "09:00", end_time: "17:00" });
    reload();
  };
  const deleteRule = async (id: string) => { await supabase.from("availability_rules").delete().eq("id", id); reload(); };
  const updateRule = async (id: string, patch: any) => { await supabase.from("availability_rules").update(patch).eq("id", id); reload(); };

  const addBlock = async () => {
    await supabase.from("scheduling_recurring_blocks").insert({ host_id: host.id, day_of_week: 1, start_time: "12:00", end_time: "13:00", label: "Standing meeting" });
    reload();
  };
  const updateBlock = async (id: string, patch: any) => {
    const { error } = await supabase.from("scheduling_recurring_blocks").update(patch).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Standing meeting saved"); reload(); }
  };
  const deleteBlock = async (id: string) => {
    const { error } = await supabase.from("scheduling_recurring_blocks").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Standing meeting removed"); reload(); }
  };

  const bookingUrl = (slug: string) => `${window.location.origin}/book/${slug}`;
  const copyUrl = (slug: string) => { navigator.clipboard.writeText(bookingUrl(slug)); toast.success("Link copied"); };

  if (checking || loading) return <div className="p-8">Loading…</div>;
  if (!isAdmin || !host) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Helmet><title>Scheduling | Admin</title></Helmet>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><Calendar className="w-7 h-7" /> Scheduling</h1>
          <p className="text-muted-foreground">Calendly-style booking links for your team.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button onClick={connectGoogle} variant={googleAccounts.length === 0 ? "default" : "outline"}>
            <Link2 className="w-4 h-4 mr-2" /> {googleAccounts.length === 0 ? "Connect Google" : "Add Google"}
          </Button>
          <Button onClick={connectOutlook} variant={outlookAccounts.length === 0 ? "default" : "outline"}>
            <Link2 className="w-4 h-4 mr-2" /> {outlookAccounts.length === 0 ? "Connect Outlook" : "Add Outlook"}
          </Button>
        </div>
      </div>

      {googleAccounts.length > 0 && (
        <Card className="p-4 mb-6">
          <h2 className="font-semibold mb-3 flex items-center gap-2"><Calendar className="w-4 h-4" /> Connected Google Calendars ({googleAccounts.length})</h2>
          <p className="text-xs text-muted-foreground mb-3">Busy times from <strong>all</strong> accounts block your availability. New bookings are written to the <strong>primary</strong> account.</p>
          <div className="space-y-2">
            {googleAccounts.map((acct) => (
              <div key={acct.id} className="flex items-center gap-2 bg-background border rounded px-3 py-2 text-sm">
                <span className="font-medium flex-1 truncate">{acct.google_email}</span>
                {acct.is_primary ? (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/15 text-green-600 font-semibold">Primary</span>
                ) : (
                  <Button size="sm" variant="ghost" onClick={() => setPrimaryGoogleAccount(acct.id)}>Make primary</Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => disconnectGoogleAccount(acct.id, acct.is_primary)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {outlookAccounts.length > 0 && (
        <Card className="p-4 mb-6">
          <h2 className="font-semibold mb-3 flex items-center gap-2"><Calendar className="w-4 h-4" /> Connected Outlook Calendars ({outlookAccounts.length})</h2>
          <p className="text-xs text-muted-foreground mb-3">Busy times from <strong>all</strong> accounts block your availability. New bookings are written to the <strong>primary</strong> account.</p>
          <div className="space-y-2">
            {outlookAccounts.map((acct) => (
              <div key={acct.id} className="flex items-center gap-2 bg-background border rounded px-3 py-2 text-sm">
                <span className="font-medium flex-1 truncate">{acct.outlook_email}</span>
                {acct.is_primary ? (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-600 font-semibold">Primary</span>
                ) : (
                  <Button size="sm" variant="ghost" onClick={() => setPrimaryOutlookAccount(acct.id)}>Make primary</Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => disconnectOutlookAccount(acct.id, acct.is_primary)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-5 mb-6 bg-muted/30 border-accent/30">
        <h2 className="font-semibold text-lg mb-2 flex items-center gap-2">
          <Link2 className="w-4 h-4 text-accent" /> How sharing your booking link works
        </h2>
        <ol className="text-sm text-muted-foreground space-y-1.5 list-decimal list-inside mb-4">
          <li>Your <strong>host slug</strong> identifies you: <code className="bg-background px-1.5 py-0.5 rounded text-foreground">{host.slug}</code></li>
          <li>Each <strong>event type</strong> below (e.g. "30 Minute Meeting") has its own slug like <code className="bg-background px-1.5 py-0.5 rounded text-foreground">discovery-call</code>.</li>
          <li>Share the full URL: <code className="bg-background px-1.5 py-0.5 rounded text-foreground">https://www.coachlyman.com/book/&lt;event-slug&gt;</code></li>
          <li>Clients pick a time, get a confirmation email, and the meeting drops onto your Google Calendar.</li>
        </ol>
        {eventTypes.filter((e) => e.active).length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Your active booking links</p>
            {eventTypes.filter((e) => e.active).map((et) => {
              const url = `https://www.coachlyman.com/book/${et.slug}`;
              return (
                <div key={et.id} className="flex items-center gap-2 bg-background rounded px-3 py-2 text-sm">
                  <span className="font-medium min-w-0 truncate flex-1">{et.title}</span>
                  <code className="text-xs text-muted-foreground truncate hidden sm:inline">{url}</code>
                  <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(url); toast.success("Link copied"); }}>
                    <Copy className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" asChild>
                    <a href={url} target="_blank" rel="noreferrer"><ExternalLink className="w-3.5 h-3.5" /></a>
                  </Button>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic">Create an event type below to generate a shareable link.</p>
        )}
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>

        <TabsList>
          <TabsTrigger value="events">Event Types</TabsTrigger>
          <TabsTrigger value="availability">Availability</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          <TabsTrigger value="responses">Responses</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="space-y-4">
          <Button onClick={addEventType}><Plus className="w-4 h-4 mr-2" /> New event type</Button>
          {eventTypes.map((et) => (
            <Card key={et.id} className="p-4 space-y-3">
              <div className="grid md:grid-cols-3 gap-3">
                <div><Label>Title</Label><Input value={et.title} onBlur={(e) => updateEventType(et.id, { title: e.target.value })} onChange={(e) => setEventTypes(eventTypes.map(x => x.id === et.id ? { ...x, title: e.target.value } : x))} /></div>
                <div><Label>URL slug</Label><Input value={et.slug} onBlur={(e) => updateEventType(et.id, { slug: e.target.value })} onChange={(e) => setEventTypes(eventTypes.map(x => x.id === et.id ? { ...x, slug: e.target.value } : x))} /></div>
                <div><Label>Duration (min)</Label><Input type="number" value={et.duration_minutes} onBlur={(e) => updateEventType(et.id, { duration_minutes: parseInt(e.target.value) })} onChange={(e) => setEventTypes(eventTypes.map(x => x.id === et.id ? { ...x, duration_minutes: parseInt(e.target.value) || 30 } : x))} /></div>
                <div>
                  <Label>Location</Label>
                  <Select value={et.location_type} onValueChange={(v) => updateEventType(et.id, { location_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="google_meet">Google Meet</SelectItem>
                      <SelectItem value="zoom">Zoom</SelectItem>
                      <SelectItem value="phone">Phone</SelectItem>
                      <SelectItem value="in_person">In person</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2"><Label>Location detail (Zoom link, address, phone)</Label><Input value={et.location_value || ""} onBlur={(e) => updateEventType(et.id, { location_value: e.target.value })} onChange={(e) => setEventTypes(eventTypes.map(x => x.id === et.id ? { ...x, location_value: e.target.value } : x))} /></div>
                <div>
                  <Label>Brand / Category</Label>
                  <Select value={et.brand || "coaching"} onValueChange={(v) => updateEventType(et.id, { brand: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="coaching">Coaching</SelectItem>
                      <SelectItem value="consulting">Consulting</SelectItem>
                      <SelectItem value="faith">Sacred Greeks</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-3"><Label>Description</Label><Textarea value={et.description || ""} onBlur={(e) => updateEventType(et.id, { description: e.target.value })} onChange={(e) => setEventTypes(eventTypes.map(x => x.id === et.id ? { ...x, description: e.target.value } : x))} /></div>
                <div><Label>Stripe Price ID (optional)</Label><Input placeholder="price_…" value={et.stripe_price_id || ""} onBlur={(e) => updateEventType(et.id, { stripe_price_id: e.target.value || null })} onChange={(e) => setEventTypes(eventTypes.map(x => x.id === et.id ? { ...x, stripe_price_id: e.target.value } : x))} /></div>
                <div><Label>Price (cents)</Label><Input type="number" value={et.price_cents || ""} onBlur={(e) => updateEventType(et.id, { price_cents: e.target.value ? parseInt(e.target.value) : null })} onChange={(e) => setEventTypes(eventTypes.map(x => x.id === et.id ? { ...x, price_cents: parseInt(e.target.value) } : x))} /></div>
                <div><Label>Min notice (min)</Label><Input type="number" value={et.min_notice_minutes} onBlur={(e) => updateEventType(et.id, { min_notice_minutes: parseInt(e.target.value) })} onChange={(e) => setEventTypes(eventTypes.map(x => x.id === et.id ? { ...x, min_notice_minutes: parseInt(e.target.value) || 0 } : x))} /></div>
                <div><Label>Buffer before (min)</Label><Input type="number" value={et.buffer_before} onBlur={(e) => updateEventType(et.id, { buffer_before: parseInt(e.target.value) })} onChange={(e) => setEventTypes(eventTypes.map(x => x.id === et.id ? { ...x, buffer_before: parseInt(e.target.value) || 0 } : x))} /></div>
                <div><Label>Buffer after (min)</Label><Input type="number" value={et.buffer_after} onBlur={(e) => updateEventType(et.id, { buffer_after: parseInt(e.target.value) })} onChange={(e) => setEventTypes(eventTypes.map(x => x.id === et.id ? { ...x, buffer_after: parseInt(e.target.value) || 0 } : x))} /></div>
                <div><Label>Max days in advance</Label><Input type="number" value={et.max_days_advance} onBlur={(e) => updateEventType(et.id, { max_days_advance: parseInt(e.target.value) })} onChange={(e) => setEventTypes(eventTypes.map(x => x.id === et.id ? { ...x, max_days_advance: parseInt(e.target.value) || 60 } : x))} /></div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-border">
                <div className="flex items-center gap-3">
                  <Switch checked={et.active} onCheckedChange={(v) => updateEventType(et.id, { active: v })} />
                  <span className="text-sm">{et.active ? "Active" : "Paused"}</span>
                  <code className="text-xs bg-muted px-2 py-1 rounded">{bookingUrl(et.slug)}</code>
                  <Button size="sm" variant="ghost" onClick={() => copyUrl(et.slug)}><Copy className="w-3 h-3" /></Button>
                  <Button size="sm" variant="ghost" asChild><a href={bookingUrl(et.slug)} target="_blank" rel="noopener"><ExternalLink className="w-3 h-3" /></a></Button>
                </div>
                <Button size="sm" variant="ghost" onClick={() => deleteEventType(et.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="availability" className="space-y-3">
          {DAYS.map((d, dow) => (
            <Card key={dow} className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">{d}</h3>
                <Button size="sm" variant="ghost" onClick={() => addRule(dow)}><Plus className="w-3 h-3 mr-1" /> Add window</Button>
              </div>
              <div className="space-y-2">
                {rules.filter((r) => r.day_of_week === dow).map((r) => (
                  <div key={r.id} className="flex items-center gap-2">
                    <Input type="time" value={r.start_time?.slice(0,5)} onChange={(e) => updateRule(r.id, { start_time: e.target.value })} className="w-32" />
                    <span>—</span>
                    <Input type="time" value={r.end_time?.slice(0,5)} onChange={(e) => updateRule(r.id, { end_time: e.target.value })} className="w-32" />
                    <Button size="sm" variant="ghost" onClick={() => deleteRule(r.id)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                ))}
                {rules.filter((r) => r.day_of_week === dow).length === 0 && <p className="text-sm text-muted-foreground">Unavailable</p>}
              </div>
            </Card>
          ))}

          <Card className="p-4 border-amber-500/30 bg-amber-500/5">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="font-semibold">Standing meetings (recurring blocks)</h3>
                <p className="text-xs text-muted-foreground">Recurring weekly time slots when you are NOT available (team standups, prayer time, etc.). These block availability every week.</p>
              </div>
              <Button size="sm" variant="outline" onClick={addBlock}><Plus className="w-3 h-3 mr-1" /> Add block</Button>
            </div>
            <div className="space-y-2 mt-3">
              {blocks.length === 0 && <p className="text-sm text-muted-foreground italic">No standing meetings configured.</p>}
              {blocks.map((b) => {
                const setLocal = (patch: any) => setBlocks(blocks.map(x => x.id === b.id ? { ...x, ...patch, _dirty: true } : x));
                return (
                  <div key={b.id} className="flex flex-wrap items-center gap-2 bg-background border rounded p-2">
                    <Select value={String(b.day_of_week)} onValueChange={(v) => setLocal({ day_of_week: parseInt(v) })}>
                      <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {DAYS.map((d, i) => <SelectItem key={i} value={String(i)}>{d}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Input type="time" value={b.start_time?.slice(0,5)} onChange={(e) => setLocal({ start_time: e.target.value })} className="w-32" />
                    <span>—</span>
                    <Input type="time" value={b.end_time?.slice(0,5)} onChange={(e) => setLocal({ end_time: e.target.value })} className="w-32" />
                    <Input placeholder="Label (e.g. Team standup)" value={b.label || ""} onChange={(e) => setLocal({ label: e.target.value })} className="flex-1 min-w-[180px]" />
                    {b._dirty ? (
                      <Button size="sm" variant="default" onClick={() => updateBlock(b.id, { day_of_week: b.day_of_week, start_time: b.start_time, end_time: b.end_time, label: b.label })}>
                        <Save className="w-4 h-4 mr-1" /> Save
                      </Button>
                    ) : (
                      <span className="inline-flex items-center text-xs text-green-600 font-medium px-2"><Check className="w-4 h-4 mr-1" /> Saved</span>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => deleteBlock(b.id)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                );
              })}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="bookings" className="space-y-3">
          {bookings.length === 0 ? <p className="text-muted-foreground">No bookings yet.</p> : bookings.map((b) => (
            <Card key={b.id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium">{b.guest_name} <span className="text-sm text-muted-foreground">· {b.event_types?.title}</span></p>
                <p className="text-sm text-muted-foreground">{b.guest_email}{b.guest_phone ? ` · ${b.guest_phone}` : ""}</p>
                <p className="text-sm mt-1">{new Date(b.start_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</p>
                {b.notes && <p className="text-sm mt-1 italic">"{b.notes}"</p>}
              </div>
              <div className="text-right">
                <span className={`text-xs px-2 py-1 rounded ${b.status === "confirmed" ? "bg-green-500/20 text-green-700 dark:text-green-400" : b.status === "canceled" ? "bg-destructive/20 text-destructive" : "bg-yellow-500/20 text-yellow-700"}`}>{b.status}</span>
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="responses">
          <ResponsesTab />
        </TabsContent>

        <TabsContent value="profile">
          <Card className="p-6 space-y-4 max-w-xl">
            <div><Label>Display name</Label><Input value={host.display_name} onBlur={(e) => updateHost({ display_name: e.target.value })} onChange={(e) => setHost({ ...host, display_name: e.target.value })} /></div>
            <div><Label>Public slug</Label><Input value={host.slug} onBlur={(e) => updateHost({ slug: e.target.value })} onChange={(e) => setHost({ ...host, slug: e.target.value })} /></div>
            <div><Label>Avatar URL</Label><Input value={host.avatar_url || ""} onBlur={(e) => updateHost({ avatar_url: e.target.value })} onChange={(e) => setHost({ ...host, avatar_url: e.target.value })} /></div>
            <div><Label>Bio</Label><Textarea value={host.bio || ""} onBlur={(e) => updateHost({ bio: e.target.value })} onChange={(e) => setHost({ ...host, bio: e.target.value })} /></div>
            <div><Label>Timezone (IANA)</Label><Input value={host.timezone} onBlur={(e) => updateHost({ timezone: e.target.value })} onChange={(e) => setHost({ ...host, timezone: e.target.value })} /></div>
            <div className="flex items-center gap-3"><Switch checked={host.active} onCheckedChange={(v) => updateHost({ active: v })} /> <span>Active (booking page enabled)</span></div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminScheduling;
