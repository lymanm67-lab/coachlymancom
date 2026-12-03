import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Inbox, Users, Zap, Send, RefreshCw, Plug, Instagram, Copy, Check, Sparkles, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

type Conversation = {
  id: string;
  status: string;
  unread_count: number;
  last_message_at: string | null;
  last_message_preview: string | null;
  social_subscribers: { id: string; name: string | null; username: string | null; platform: string; tags: string[] };
  social_channels: { id: string; platform: string; display_name: string };
};

type Message = {
  id: string;
  direction: string;
  sender_type: string;
  text: string | null;
  created_at: string;
};

type Channel = { id: string; platform: string; display_name: string; account_id: string; active: boolean };
type Trigger = { id: string; name: string; trigger_type: string; match_pattern: string | null; response_text: string | null; active: boolean; fire_count: number; channel_id: string | null; priority: number; add_tags: string[] };

const platformBadge = (p: string) => {
  const map: Record<string, string> = {
    telegram: "bg-sky-500/20 text-sky-300 border-sky-500/40",
    twitter: "bg-slate-500/20 text-slate-300 border-slate-500/40",
    instagram: "bg-pink-500/20 text-pink-300 border-pink-500/40",
    facebook: "bg-blue-500/20 text-blue-300 border-blue-500/40",
  };
  return map[p] ?? "bg-muted text-muted-foreground";
};

export default function SocialInbox() {
  const [tab, setTab] = useState("inbox");
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [triggers, setTriggers] = useState<Trigger[]>([]);
  const [reply, setReply] = useState("");
  const [polling, setPolling] = useState(false);

  const loadConvs = async () => {
    const { data } = await supabase
      .from("social_conversations")
      .select("id,status,unread_count,last_message_at,last_message_preview,social_subscribers(id,name,username,platform,tags),social_channels(id,platform,display_name)")
      .order("last_message_at", { ascending: false, nullsFirst: false })
      .limit(100);
    setConvs((data as any) ?? []);
  };
  const loadChannels = async () => {
    const { data } = await supabase.from("social_channels").select("*").order("platform");
    setChannels((data as any) ?? []);
  };
  const loadTriggers = async () => {
    const { data } = await supabase.from("social_triggers").select("*").order("priority");
    setTriggers((data as any) ?? []);
  };

  useEffect(() => {
    loadConvs();
    loadChannels();
    loadTriggers();
    const channel = supabase
      .channel("social-inbox")
      .on("postgres_changes", { event: "*", schema: "public", table: "social_conversations" }, loadConvs)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "social_messages" }, () => {
        if (activeConv) loadMsgs(activeConv.id);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConv?.id]);

  const loadMsgs = async (convId: string) => {
    const { data } = await supabase
      .from("social_messages")
      .select("id,direction,sender_type,text,created_at")
      .eq("conversation_id", convId)
      .order("created_at", { ascending: true })
      .limit(200);
    setMsgs((data as any) ?? []);
    await supabase.from("social_conversations").update({ unread_count: 0 }).eq("id", convId);
  };

  const openConv = async (c: Conversation) => {
    setActiveConv(c);
    await loadMsgs(c.id);
  };

  const send = async () => {
    if (!activeConv || !reply.trim()) return;
    const text = reply.trim();
    setReply("");
    const { error } = await supabase.functions.invoke("social-inbox-send", {
      body: { conversation_id: activeConv.id, text, sender_type: "admin" },
    });
    if (error) { toast.error(error.message); setReply(text); return; }
    await loadMsgs(activeConv.id);
  };

  const pollNow = async () => {
    setPolling(true);
    const { data, error } = await supabase.functions.invoke("social-inbox-ingest", { body: {} });
    setPolling(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Polled. ${data?.total ?? 0} new messages.`);
    loadConvs();
  };

  const totalUnread = useMemo(() => convs.reduce((s, c) => s + (c.unread_count ?? 0), 0), [convs]);

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Social Inbox</h1>
          <p className="text-sm text-muted-foreground mt-1">Unified DMs across Telegram, X, Instagram & Facebook. {totalUnread > 0 && <span className="text-primary font-medium">{totalUnread} unread</span>}</p>
        </div>
        <Button onClick={pollNow} disabled={polling} variant="outline" size="sm">
          <RefreshCw className={`w-4 h-4 mr-2 ${polling ? "animate-spin" : ""}`} /> Poll now
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="inbox" className="gap-2"><Inbox className="w-4 h-4" /> Inbox</TabsTrigger>
          <TabsTrigger value="subscribers" className="gap-2"><Users className="w-4 h-4" /> Subscribers</TabsTrigger>
          <TabsTrigger value="triggers" className="gap-2"><Zap className="w-4 h-4" /> Triggers</TabsTrigger>
          <TabsTrigger value="channels" className="gap-2"><Plug className="w-4 h-4" /> Channels</TabsTrigger>
        </TabsList>

        <TabsContent value="inbox">
          <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-4 h-[calc(100vh-260px)]">
            <Card className="overflow-hidden">
              <ScrollArea className="h-full">
                {convs.length === 0 && (
                  <div className="p-6 text-sm text-muted-foreground text-center">
                    No conversations yet. Connect a channel and click "Poll now".
                  </div>
                )}
                {convs.map((c) => (
                  <button key={c.id} onClick={() => openConv(c)} className={`w-full text-left p-3 border-b border-border hover:bg-muted/40 transition ${activeConv?.id === c.id ? "bg-muted/60" : ""}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-medium text-sm truncate">{c.social_subscribers?.name || c.social_subscribers?.username || "Unknown"}</div>
                      {c.unread_count > 0 && <Badge variant="default" className="h-5 px-1.5 text-xs">{c.unread_count}</Badge>}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className={`text-[10px] ${platformBadge(c.social_subscribers?.platform)}`}>{c.social_subscribers?.platform}</Badge>
                      <span className="text-xs text-muted-foreground truncate">{c.last_message_preview || "—"}</span>
                    </div>
                    {c.last_message_at && (
                      <div className="text-[10px] text-muted-foreground mt-1">{formatDistanceToNow(new Date(c.last_message_at), { addSuffix: true })}</div>
                    )}
                  </button>
                ))}
              </ScrollArea>
            </Card>

            <Card className="flex flex-col overflow-hidden">
              {!activeConv ? (
                <div className="flex-1 grid place-items-center text-sm text-muted-foreground">Select a conversation</div>
              ) : (
                <>
                  <div className="p-3 border-b border-border flex items-center gap-2">
                    <div className="font-medium">{activeConv.social_subscribers?.name || activeConv.social_subscribers?.username}</div>
                    <Badge variant="outline" className={`text-[10px] ${platformBadge(activeConv.social_subscribers?.platform)}`}>{activeConv.social_subscribers?.platform}</Badge>
                    {(activeConv.social_subscribers?.tags ?? []).map((t) => (
                      <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>
                    ))}
                  </div>
                  <ScrollArea className="flex-1 p-4">
                    <div className="flex flex-col gap-2">
                      {msgs.map((m) => (
                        <div key={m.id} className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${m.direction === "outbound" ? "self-end bg-primary text-primary-foreground" : "self-start bg-muted"}`}>
                          {m.sender_type === "trigger" && <div className="text-[10px] opacity-60 mb-0.5">⚡ auto-reply</div>}
                          <div className="whitespace-pre-wrap">{m.text || "(attachment)"}</div>
                          <div className="text-[10px] opacity-60 mt-1">{formatDistanceToNow(new Date(m.created_at), { addSuffix: true })}</div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  <div className="p-3 border-t border-border flex gap-2">
                    <Input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Type a reply…" onKeyDown={(e) => e.key === "Enter" && send()} />
                    <Button onClick={send} disabled={!reply.trim()}><Send className="w-4 h-4" /></Button>
                  </div>
                </>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="subscribers">
          <SubscribersTab />
        </TabsContent>

        <TabsContent value="triggers">
          <TriggersTab triggers={triggers} channels={channels} reload={loadTriggers} />
        </TabsContent>

        <TabsContent value="channels">
          <ChannelsTab channels={channels} reload={loadChannels} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SubscribersTab() {
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => { (async () => {
    const { data } = await supabase.from("social_subscribers").select("*").order("last_seen_at", { ascending: false, nullsFirst: false }).limit(200);
    setRows(data ?? []);
  })(); }, []);
  const filtered = rows.filter((r) => !q || (r.name ?? "").toLowerCase().includes(q.toLowerCase()) || (r.username ?? "").toLowerCase().includes(q.toLowerCase()));
  return (
    <Card className="p-4">
      <Input placeholder="Search by name or username…" value={q} onChange={(e) => setQ(e.target.value)} className="mb-4 max-w-sm" />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground border-b border-border">
            <tr><th className="py-2 px-2">Name</th><th className="py-2 px-2">Platform</th><th className="py-2 px-2">Tags</th><th className="py-2 px-2">Last seen</th></tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-b border-border/60">
                <td className="py-2 px-2">{r.name || r.username || "—"} {r.username && <span className="text-muted-foreground text-xs">@{r.username}</span>}</td>
                <td className="py-2 px-2"><Badge variant="outline" className="text-[10px]">{r.platform}</Badge></td>
                <td className="py-2 px-2">{(r.tags ?? []).map((t: string) => <Badge key={t} variant="secondary" className="text-[10px] mr-1">{t}</Badge>)}</td>
                <td className="py-2 px-2 text-muted-foreground text-xs">{r.last_seen_at ? formatDistanceToNow(new Date(r.last_seen_at), { addSuffix: true }) : "—"}</td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-muted-foreground text-sm">No subscribers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

type DemoFire = { user: string; post: string; keyword: string; time: string; dm: string };
type ScenarioHints = {
  patterns: string[];
  tags: string[];
  tips: string[];
};
type DemoScenario = {
  id: string;
  label: string;
  emoji: string;
  brief: string;
  prefill: { name: string; type: string; pattern: string; response: string; dmText: string; tags: string };
  triggers: Trigger[];
  fires: DemoFire[];
  postLabel: string;
  hints: ScenarioHints;
};

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "giveaway",
    label: "Giveaway / Lead Magnet",
    emoji: "🎁",
    brief: "I want IG followers to comment GUIDE on my reel to get my free Focused Leader's Starter Guide PDF.",
    prefill: {
      name: "IG Free Guide Magnet",
      type: "instagram_comment",
      pattern: "GUIDE",
      response: "Just sent it your way! 📬",
      dmText: "Hey! Here's your free Focused Leader's Starter Guide 👉 https://coachlyman.com/starter-guide — let me know what hits hardest!",
      tags: "guide-downloader, ig-warm",
    },
    postLabel: "Reel: 5 Focus Habits",
    triggers: [
      { id: "demo-g1", name: "IG Free Guide Magnet", trigger_type: "instagram_comment", match_pattern: "GUIDE", response_text: "Just sent it your way! 📬", active: true, fire_count: 142, channel_id: null, priority: 1, add_tags: ["guide-downloader", "ig-warm"] },
      { id: "demo-g2", name: "Playbook Bonus DM", trigger_type: "keyword", match_pattern: "PLAYBOOK", response_text: "Boom — playbook incoming 📘", active: true, fire_count: 87, channel_id: null, priority: 2, add_tags: ["playbook-fan"] },
      { id: "demo-g3", name: "Welcome New Subscribers", trigger_type: "first_message", match_pattern: null, response_text: "Welcome 👋 Reply GUIDE for the free starter kit.", active: true, fire_count: 211, channel_id: null, priority: 3, add_tags: ["new-subscriber"] },
    ],
    fires: [
      { user: "@sarah_leads_well", post: "Reel: 5 Focus Habits", keyword: "GUIDE", time: "2m ago", dm: "Just sent it your way! 📬" },
      { user: "@mike.builds", post: "Reel: 5 Focus Habits", keyword: "GUIDE", time: "8m ago", dm: "Just sent it your way! 📬" },
      { user: "@jenn_thecoach", post: "Carousel: Playbook Drop", keyword: "PLAYBOOK", time: "23m ago", dm: "Boom — playbook incoming 📘" },
      { user: "@priya.scales", post: "Reel: 5 Focus Habits", keyword: "GUIDE", time: "1h ago", dm: "Just sent it your way! 📬" },
    ],
    hints: {
      patterns: ["GUIDE", "PLAYBOOK", "FREEBIE", "PDF", "STARTER"],
      tags: ["guide-downloader", "ig-warm", "lead-magnet", "top-of-funnel", "freebie-fan"],
      tips: [
        "Pin a comment on the reel saying 'Comment GUIDE 👇' to drive volume.",
        "Keep the public reply playful — IG rewards conversational threads.",
        "Tag downloaders so you can retarget them with a $9 tripwire next week.",
      ],
    },
  },
  {
    id: "webinar",
    label: "Webinar RSVP",
    emoji: "🎟️",
    brief: "I'm hosting a free leadership webinar Thursday 8pm ET. People comment WEBINAR on my announcement reel to RSVP and get the Zoom link.",
    prefill: {
      name: "Webinar RSVP Capture",
      type: "instagram_comment",
      pattern: "WEBINAR",
      response: "Saved your seat! Check your DMs 🎟️",
      dmText: "You're in! 🎉 Thursday 8pm ET — here's your Zoom link: https://coachlyman.com/webinar-live. I'll send a reminder 1 hour before.",
      tags: "webinar-rsvp, hot-lead",
    },
    postLabel: "Reel: Webinar Teaser",
    triggers: [
      { id: "demo-w1", name: "Webinar RSVP Capture", trigger_type: "instagram_comment", match_pattern: "WEBINAR", response_text: "Saved your seat! Check your DMs 🎟️", active: true, fire_count: 96, channel_id: null, priority: 1, add_tags: ["webinar-rsvp", "hot-lead"] },
      { id: "demo-w2", name: "Replay Request", trigger_type: "keyword", match_pattern: "REPLAY", response_text: "Replay coming your way 🎬", active: true, fire_count: 41, channel_id: null, priority: 2, add_tags: ["replay-requested"] },
      { id: "demo-w3", name: "Q&A Submission", trigger_type: "keyword", match_pattern: "QUESTION", response_text: "Got it — I'll cover this live 🙌", active: true, fire_count: 18, channel_id: null, priority: 3, add_tags: ["webinar-q"] },
    ],
    fires: [
      { user: "@dave_runs_ops", post: "Reel: Webinar Teaser", keyword: "WEBINAR", time: "1m ago", dm: "Saved your seat! Check your DMs 🎟️" },
      { user: "@laura.builds", post: "Reel: Webinar Teaser", keyword: "WEBINAR", time: "9m ago", dm: "Saved your seat! Check your DMs 🎟️" },
      { user: "@kev.coachlife", post: "Story: Webinar Promo", keyword: "REPLAY", time: "31m ago", dm: "Replay coming your way 🎬" },
      { user: "@nina.scales", post: "Reel: Webinar Teaser", keyword: "WEBINAR", time: "2h ago", dm: "Saved your seat! Check your DMs 🎟️" },
    ],
    hints: {
      patterns: ["WEBINAR", "RSVP", "REPLAY", "QUESTION", "JOIN"],
      tags: ["webinar-rsvp", "hot-lead", "replay-requested", "webinar-q", "live-attendee"],
      tips: [
        "Send a reminder DM 1 hour before — RSVP-to-show rate jumps 30%+.",
        "Tag REPLAY requesters separately so you can pitch the recording offer.",
        "Capture QUESTION submissions and answer them live to build trust.",
      ],
    },
  },
  {
    id: "pricing",
    label: "Pricing Inquiry",
    emoji: "💰",
    brief: "When prospects DM PRICE or comment on my services post, send them my pricing page and a Loom walkthrough so they can self-qualify before booking a call.",
    prefill: {
      name: "Pricing Inquiry Auto-Reply",
      type: "keyword",
      pattern: "PRICE",
      response: "Sliding into your DMs with the deets 💰",
      dmText: "Hey! Full pricing + a 3-min Loom walkthrough here: https://coachlyman.com/price-sheet. If anything fits, reply CALL to book a free 15-min Clarity Call.",
      tags: "price-curious, hot-lead",
    },
    postLabel: "Carousel: Pricing Myths",
    triggers: [
      { id: "demo-p1", name: "Pricing Inquiry Auto-Reply", trigger_type: "keyword", match_pattern: "PRICE", response_text: "Sliding into your DMs with the deets 💰", active: true, fire_count: 58, channel_id: null, priority: 1, add_tags: ["price-curious", "hot-lead"] },
      { id: "demo-p2", name: "Discovery Call Booking", trigger_type: "keyword", match_pattern: "CALL", response_text: "Book here 📅 https://koalendar.com/e/meet-with-lyman-montgomery", active: true, fire_count: 24, channel_id: null, priority: 2, add_tags: ["call-requested"] },
      { id: "demo-p3", name: "Services Comment Reply", trigger_type: "instagram_comment", match_pattern: "INFO", response_text: "Sent! 📬", active: true, fire_count: 39, channel_id: null, priority: 3, add_tags: ["info-requested"] },
    ],
    fires: [
      { user: "@morgan.builds", post: "DM thread", keyword: "PRICE", time: "3m ago", dm: "Sliding into your DMs with the deets 💰" },
      { user: "@taylor_leads", post: "Carousel: Pricing Myths", keyword: "INFO", time: "14m ago", dm: "Sent! 📬" },
      { user: "@jordan.codes", post: "DM thread", keyword: "CALL", time: "42m ago", dm: "Book here 📅 https://..." },
      { user: "@casey.creates", post: "DM thread", keyword: "PRICE", time: "1h ago", dm: "Sliding into your DMs with the deets 💰" },
    ],
    hints: {
      patterns: ["PRICE", "PRICING", "COST", "INFO", "CALL"],
      tags: ["price-curious", "hot-lead", "info-requested", "call-requested", "qualified"],
      tips: [
        "Always include a self-qualifying CTA (CALL/BOOK) — saves you discovery time.",
        "Send pricing + a Loom — video closes 2x more than a static page.",
        "Hot leads should auto-tag for immediate follow-up sequences.",
      ],
    },
  },
  {
    id: "launch",
    label: "Product Launch",
    emoji: "🚀",
    brief: "I'm launching the Rejection Advantage Starter Kit at $37. People comment LAUNCH to get the early-bird link with a 24-hour discount code.",
    prefill: {
      name: "Launch Day Early-Bird",
      type: "instagram_comment",
      pattern: "LAUNCH",
      response: "Early-bird link inbound 🚀",
      dmText: "It's live! 🎉 Use code EARLY24 for 30% off the Rejection Advantage Starter Kit (next 24h only): https://coachlyman.com/rejection-advantage",
      tags: "launch-buyer, early-bird",
    },
    postLabel: "Reel: Launch Announcement",
    triggers: [
      { id: "demo-l1", name: "Launch Day Early-Bird", trigger_type: "instagram_comment", match_pattern: "LAUNCH", response_text: "Early-bird link inbound 🚀", active: true, fire_count: 178, channel_id: null, priority: 1, add_tags: ["launch-buyer", "early-bird"] },
      { id: "demo-l2", name: "Waitlist VIP Code", trigger_type: "keyword", match_pattern: "VIP", response_text: "VIP code unlocked 🔐", active: true, fire_count: 62, channel_id: null, priority: 2, add_tags: ["vip-list"] },
      { id: "demo-l3", name: "Bundle Question", trigger_type: "keyword", match_pattern: "BUNDLE", response_text: "Here's the bundle breakdown 📦", active: true, fire_count: 28, channel_id: null, priority: 3, add_tags: ["bundle-curious"] },
    ],
    fires: [
      { user: "@alex.scaleup", post: "Reel: Launch Announcement", keyword: "LAUNCH", time: "1m ago", dm: "Early-bird link inbound 🚀" },
      { user: "@riley.runs", post: "Reel: Launch Announcement", keyword: "LAUNCH", time: "4m ago", dm: "Early-bird link inbound 🚀" },
      { user: "@sam.designs", post: "Story: VIP Drop", keyword: "VIP", time: "18m ago", dm: "VIP code unlocked 🔐" },
      { user: "@nora.coaches", post: "Reel: Launch Announcement", keyword: "LAUNCH", time: "55m ago", dm: "Early-bird link inbound 🚀" },
    ],
    hints: {
      patterns: ["LAUNCH", "VIP", "BUNDLE", "EARLY", "DROP"],
      tags: ["launch-buyer", "early-bird", "vip-list", "bundle-curious", "waitlist"],
      tips: [
        "Use a 24-hour scarcity window — early-bird codes 3x conversion vs evergreen.",
        "Stack a bonus DM for VIP-tagged subscribers who waited.",
        "After launch ends, retarget BUNDLE-curious tags with a payment plan offer.",
      ],
    },
  },
];

const DEMO_USERS = ["@alex.scaleup", "@morgan.builds", "@taylor_leads", "@jordan.codes", "@casey.creates", "@riley.runs"];

function TriggersTab({ triggers, channels, reload }: { triggers: Trigger[]; channels: Channel[]; reload: () => void }) {
  const [name, setName] = useState("");
  const [pattern, setPattern] = useState("");
  const [response, setResponse] = useState("");
  const [dmText, setDmText] = useState("");
  const [type, setType] = useState("keyword");
  const [channelId, setChannelId] = useState<string>("");
  const [tags, setTags] = useState("");
  const [postPreview, setPostPreview] = useState("");
  const [brief, setBrief] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [scenarioId, setScenarioId] = useState<string>(() => {
    if (typeof window === "undefined") return DEMO_SCENARIOS[0].id;
    const saved = localStorage.getItem("triggers-demo-scenario");
    return saved && DEMO_SCENARIOS.some((s) => s.id === saved) ? saved : DEMO_SCENARIOS[0].id;
  });
  useEffect(() => {
    try { localStorage.setItem("triggers-demo-scenario", scenarioId); } catch {}
  }, [scenarioId]);
  const [howOpen, setHowOpen] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("triggers-how-open") === "1";
  });
  useEffect(() => {
    try { localStorage.setItem("triggers-how-open", howOpen ? "1" : "0"); } catch {}
  }, [howOpen]);
  const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId) || DEMO_SCENARIOS[0];
  const [demoFires, setDemoFires] = useState<DemoFire[]>(scenario.fires);
  const [demoTriggers, setDemoTriggers] = useState<Trigger[]>(scenario.triggers);

  const displayedTriggers = demoMode ? demoTriggers : triggers;

  const applyScenario = (s: DemoScenario) => {
    setName(s.prefill.name);
    setType(s.prefill.type);
    setPattern(s.prefill.pattern);
    setResponse(s.prefill.response);
    setDmText(s.prefill.dmText);
    setTags(s.prefill.tags);
    setBrief(s.brief);
    setPostPreview(s.postLabel);
    setDemoFires(s.fires);
    setDemoTriggers(s.triggers);
  };

  const enterDemoMode = () => {
    setDemoMode(true);
    applyScenario(scenario);
  };

  const exitDemoMode = () => {
    setDemoMode(false);
    setName(""); setPattern(""); setResponse(""); setDmText(""); setTags(""); setBrief(""); setPostPreview("");
  };

  const switchScenario = (id: string) => {
    setScenarioId(id);
    const next = DEMO_SCENARIOS.find((s) => s.id === id);
    if (next && demoMode) applyScenario(next);
  };

  const resetDemo = () => {
    const pool = [...DEMO_USERS, "@nora.coaches", "@kev.coachlife", "@laura.builds", "@sam.designs", "@nina.scales", "@ben.systems"];
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const times = ["just now", "2m ago", "7m ago", "14m ago", "31m ago", "1h ago", "2h ago"];
    const dmPreview = scenario.prefill.dmText.length > 60 ? scenario.prefill.dmText.slice(0, 57) + "..." : scenario.prefill.dmText;
    const fresh: DemoFire[] = Array.from({ length: 4 + Math.floor(Math.random() * 2) }).map((_, i) => ({
      user: shuffled[i % shuffled.length],
      post: postPreview || scenario.postLabel,
      keyword: scenario.prefill.pattern || "—",
      time: times[i] || "3h ago",
      dm: dmPreview,
    }));
    setDemoFires(fresh);
    setDemoTriggers(scenario.triggers.map((t) => ({ ...t, fire_count: Math.floor(Math.random() * 200) + 10 })));
    toast.success("Demo refreshed ✨");
  };

  const downloadScenario = () => {
    const payload = {
      scenario: { id: scenario.id, label: scenario.label, emoji: scenario.emoji },
      brief: scenario.brief,
      prefill: scenario.prefill,
      post_label: scenario.postLabel,
      triggers: demoTriggers,
      recent_auto_fires: demoFires,
      exported_at: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trigger-demo-${scenario.id}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Scenario downloaded 📥");
  };

  const aiAssist = async () => {
    if (!brief.trim()) { toast.error("Describe your campaign first (e.g. 'Free leadership guide for IG audience')"); return; }
    setAiLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("social-trigger-assist", { body: { brief } });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setName(data.name || "");
      setType(data.trigger_type || "instagram_comment");
      setPattern(data.keyword || "");
      setResponse(data.public_reply || "");
      setDmText(data.dm_text || "");
      setTags((data.tags || []).join(", "));
      toast.success("Trigger drafted — review and create");
    } catch (e: any) {
      toast.error(e.message || "AI assist failed");
    } finally {
      setAiLoading(false);
    }
  };

  const create = async () => {
    if (!name || (!response && !dmText)) { toast.error("Name and at least one of public reply / DM required"); return; }
    if (demoMode) {
      const tagList = tags.split(",").map((t) => t.trim()).filter(Boolean);
      const newTrigger: Trigger = {
        id: `demo-${Date.now()}`,
        name, trigger_type: type, match_pattern: pattern || null,
        response_text: response || null, active: true, fire_count: 0,
        channel_id: null, priority: 99, add_tags: tagList,
      };
      setDemoTriggers((prev) => [newTrigger, ...prev]);
      // Simulate 3 fires rolling in over a few seconds
      const post = type === "instagram_comment" ? (postPreview || scenario.postLabel) : type === "first_message" ? "First DM" : "DM thread";
      const kw = pattern || "—";
      const dmPreview = dmText || response || "";
      [0, 1500, 3500].forEach((delay, i) => {
        setTimeout(() => {
          const user = DEMO_USERS[(Date.now() + i) % DEMO_USERS.length];
          setDemoFires((prev) => [{ user, post, keyword: kw, time: "just now", dm: dmPreview }, ...prev].slice(0, 8));
          setDemoTriggers((prev) => prev.map((t) => t.id === newTrigger.id ? { ...t, fire_count: t.fire_count + 1 } : t));
        }, delay);
      });
      toast.success("Demo trigger created — watch it fire ↑");
      return;
    }
    const { error } = await supabase.from("social_triggers").insert({
      name, trigger_type: type, match_pattern: pattern || null,
      response_text: response || null,
      channel_id: channelId || null,
      add_tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      config: dmText ? { dm_text: dmText } : {},
    });
    if (error) { toast.error(error.message); return; }
    setName(""); setPattern(""); setResponse(""); setDmText(""); setTags("");
    toast.success("Trigger created");
    reload();
  };

  const toggle = async (id: string, active: boolean) => {
    await supabase.from("social_triggers").update({ active: !active }).eq("id", id);
    reload();
  };
  const remove = async (id: string) => {
    await supabase.from("social_triggers").delete().eq("id", id);
    reload();
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3 p-3 rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-2xl">{demoMode ? "🎬" : "⚙️"}</span>
            <div>
              <div className="font-medium">{demoMode ? `Demo Mode · ${scenario.emoji} ${scenario.label}` : "Live Mode"}</div>
              <div className="text-xs text-muted-foreground">
                {demoMode ? "Pick a scenario below — form + fires update instantly. Nothing is sent or saved." : "Working with your real triggers."}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {demoMode && (
              <>
                <Button size="sm" variant="outline" onClick={downloadScenario} className="gap-1.5">
                  <span>📥</span><span>Download JSON</span>
                </Button>
                <Button size="sm" variant="outline" onClick={resetDemo} className="gap-1.5">
                  <span>🔄</span><span>Reset demo</span>
                </Button>
              </>
            )}
            <Button size="sm" variant={demoMode ? "default" : "outline"} onClick={() => demoMode ? exitDemoMode() : enterDemoMode()}>
              {demoMode ? "Exit demo" : "Try demo mode"}
            </Button>
          </div>
        </div>
        {demoMode && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
            {DEMO_SCENARIOS.map((s) => (
              <Button
                key={s.id}
                size="sm"
                variant={scenarioId === s.id ? "default" : "outline"}
                onClick={() => switchScenario(s.id)}
                className="gap-1.5"
              >
                <span>{s.emoji}</span>
                <span className="text-xs">{s.label}</span>
              </Button>
            ))}
          </div>
        )}
      </div>

      <Card className="p-4 bg-muted/30 border-primary/20">
        <button
          type="button"
          onClick={() => setHowOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-2 font-medium hover:opacity-80 transition-opacity"
          aria-expanded={howOpen}
        >
          <span className="flex items-center gap-2">⚡ How triggers work</span>
          {howOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
        {howOpen && (
          <>
            <ol className="text-sm text-muted-foreground space-y-1.5 list-decimal list-inside mt-3">
              <li><span className="text-foreground font-medium">Pick a trigger type</span> — <code className="text-xs bg-muted px-1 rounded">Keyword</code> matches when a DM contains your word, <code className="text-xs bg-muted px-1 rounded">Exact match</code> requires the full message, <code className="text-xs bg-muted px-1 rounded">First message</code> fires on a subscriber's first DM ever, <code className="text-xs bg-muted px-1 rounded">Instagram comment</code> watches comments on your IG posts.</li>
              <li><span className="text-foreground font-medium">Set a match pattern</span> — the keyword to watch for (e.g. <code className="text-xs bg-muted px-1 rounded">GUIDE</code>, <code className="text-xs bg-muted px-1 rounded">PRICE</code>). Case-insensitive. Skip for "First message".</li>
              <li><span className="text-foreground font-medium">Choose a channel</span> — limit to one connected account, or leave "All channels" to fire everywhere.</li>
              <li><span className="text-foreground font-medium">Write the responses</span> — <em>Public reply</em> appears under the IG comment ("Sent! 📬"). <em>Private DM</em> is auto-sent to the commenter's inbox (the "comment-to-DM" flow). At least one is required.</li>
              <li><span className="text-foreground font-medium">Add tags</span> (optional) — auto-tag the subscriber for segmenting later (e.g. <code className="text-xs bg-muted px-1 rounded">guide-downloader</code>).</li>
              <li><span className="text-foreground font-medium">Create &amp; toggle On</span> — triggers only fire when active. Watch the <em>fired ×</em> counter to confirm matches.</li>
            </ol>
            <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border">
              <strong className="text-foreground">Example:</strong> Post on IG → "Comment <code className="text-xs bg-muted px-1 rounded">GUIDE</code> for my free playbook." → Create an <code className="text-xs bg-muted px-1 rounded">instagram_comment</code> trigger with pattern <code className="text-xs bg-muted px-1 rounded">GUIDE</code>, public reply "Just sent it! 📬", and DM text "Here's your playbook: https://..." → Toggle On. Done.
            </p>
          </>
        )}
      </Card>

      {demoMode && (
        <Card className="p-4 border-amber-500/30 bg-amber-500/5">
          <h3 className="font-medium mb-3 flex items-center gap-2">
            💡 {scenario.label} hints
            <Badge variant="outline" className="text-[10px]">click to use</Badge>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs font-medium text-muted-foreground mb-1.5">Recommended match patterns</div>
              <div className="flex flex-wrap gap-1.5">
                {scenario.hints.patterns.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPattern(p)}
                    className="text-xs bg-background hover:bg-muted border border-border px-2 py-0.5 rounded-md font-mono transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="text-xs font-medium text-muted-foreground mb-1.5 mt-3">Recommended tags</div>
              <div className="flex flex-wrap gap-1.5">
                {scenario.hints.tags.map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      const current = tags.split(",").map((x) => x.trim()).filter(Boolean);
                      if (!current.includes(t)) setTags([...current, t].join(", "));
                    }}
                    className="text-xs bg-background hover:bg-muted border border-border px-2 py-0.5 rounded-md transition-colors"
                  >
                    + {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-muted-foreground mb-1.5">Pro tips</div>
              <ul className="space-y-1.5 text-xs text-muted-foreground list-disc list-inside">
                {scenario.hints.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}

      {demoMode && (
        <Card className="p-4 border-primary/30 bg-primary/5">
          <h3 className="font-medium mb-3 flex items-center gap-2">📬 Recent auto-fires <Badge variant="outline" className="text-[10px]">demo</Badge></h3>
          <div className="space-y-2">
            {demoFires.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border text-sm">
                <Instagram className="w-4 h-4 text-pink-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium">{f.user}</span>
                    <span className="text-xs text-muted-foreground">commented</span>
                    <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{f.keyword}</code>
                    <span className="text-xs text-muted-foreground">on {f.post}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 truncate">↳ DM sent: "{f.dm}"</div>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">{f.time}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
        <Card className="p-4">
          <h3 className="font-medium mb-3">Active triggers {demoMode && <Badge variant="outline" className="text-[10px] ml-1">demo</Badge>}</h3>
          {displayedTriggers.length === 0 && <div className="text-sm text-muted-foreground">No triggers yet. Create one →</div>}
          <div className="space-y-2">
            {displayedTriggers.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{t.name}</span>
                    <Badge variant="outline" className="text-[10px]">{t.trigger_type}</Badge>
                    {t.match_pattern && <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{t.match_pattern}</code>}
                    <span className="text-xs text-muted-foreground">fired {t.fire_count}×</span>
                    {t.add_tags?.length > 0 && t.add_tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-[10px]">{tag}</Badge>
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 truncate">→ {t.response_text}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button size="sm" variant={t.active ? "default" : "outline"} onClick={() => !demoMode && toggle(t.id, t.active)} disabled={demoMode}>{t.active ? "On" : "Off"}</Button>
                  <Button size="sm" variant="ghost" onClick={() => !demoMode && remove(t.id)} disabled={demoMode}>Delete</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 space-y-3 h-fit">
          <h3 className="font-medium">New trigger</h3>
          <div className="space-y-2 p-3 rounded-md bg-primary/5 border border-primary/20">
            <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
              <Sparkles className="w-3.5 h-3.5" /> AI Assist — describe your campaign
            </div>
            <textarea
              className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm min-h-[60px]"
              placeholder="e.g. I want IG followers to comment on my reel to get my free Focused Leader's Starter Guide PDF"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
            />
            <Button size="sm" variant="secondary" className="w-full gap-2" onClick={aiAssist} disabled={aiLoading}>
              {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {aiLoading ? "Drafting..." : "Generate trigger config"}
            </Button>
          </div>
          <Input placeholder="Trigger name" value={name} onChange={(e) => setName(e.target.value)} />
          <select className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="keyword">Keyword (DM contains)</option>
            <option value="exact_match">Exact match (DM)</option>
            <option value="first_message">First message (DM)</option>
            <option value="instagram_comment">Instagram comment contains</option>
          </select>
          {type !== "first_message" && <Input placeholder="Match pattern (e.g. GUIDE)" value={pattern} onChange={(e) => setPattern(e.target.value)} />}
          <select className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm" value={channelId} onChange={(e) => setChannelId(e.target.value)}>
            <option value="">All channels</option>
            {channels.map((c) => <option key={c.id} value={c.id}>{c.platform} · {c.display_name}</option>)}
          </select>
          <textarea className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm min-h-[70px]" placeholder="Public reply (shown under the comment)" value={response} onChange={(e) => setResponse(e.target.value)} />
          <textarea className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm min-h-[90px]" placeholder="Private DM text — auto-sent to commenter (e.g. 'Here's your guide: https://...')" value={dmText} onChange={(e) => setDmText(e.target.value)} />
          <Input placeholder="Tags to add (comma-separated)" value={tags} onChange={(e) => setTags(e.target.value)} />
          {demoMode && (
            <div className="space-y-1 pt-1">
              <label className="text-xs text-muted-foreground flex items-center gap-1.5">🎬 Post preview <span className="text-[10px]">(demo only — used in simulated fires)</span></label>
              <Input placeholder="e.g. Reel: 5 Focus Habits" value={postPreview} onChange={(e) => setPostPreview(e.target.value)} />
            </div>
          )}
          <Button className="w-full" onClick={create}>Create trigger</Button>
        </Card>
      </div>
    </div>
  );
}


function ChannelsTab({ channels, reload }: { channels: Channel[]; reload: () => void }) {
  const [platform, setPlatform] = useState("telegram");
  const [accountId, setAccountId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const add = async () => {
    if (!accountId || !displayName) { toast.error("Account ID and display name required"); return; }
    const { error } = await supabase.from("social_channels").insert({ platform, account_id: accountId, display_name: displayName });
    if (error) { toast.error(error.message); return; }
    setAccountId(""); setDisplayName("");
    toast.success("Channel added");
    reload();
  };
  const toggle = async (id: string, active: boolean) => {
    await supabase.from("social_channels").update({ active: !active }).eq("id", id);
    reload();
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
        <Card className="p-4">
          <h3 className="font-medium mb-3">Connected channels</h3>
          {channels.length === 0 && <div className="text-sm text-muted-foreground">No channels yet. Add one to start receiving messages.</div>}
          <div className="space-y-2">
            {channels.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div>
                  <div className="flex items-center gap-2"><Badge variant="outline" className={`text-[10px] ${platformBadge(c.platform)}`}>{c.platform}</Badge><span className="font-medium text-sm">{c.display_name}</span></div>
                  <div className="text-xs text-muted-foreground mt-0.5">ID: {c.account_id}</div>
                </div>
                <Button size="sm" variant={c.active ? "default" : "outline"} onClick={() => toggle(c.id, c.active)}>{c.active ? "Active" : "Paused"}</Button>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-4 space-y-3 h-fit">
          <h3 className="font-medium">Add channel (Telegram / X)</h3>
          <select className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm" value={platform} onChange={(e) => setPlatform(e.target.value)}>
            <option value="telegram">Telegram</option>
            <option value="twitter">Twitter / X</option>
          </select>
          <Input placeholder="Account / Bot ID" value={accountId} onChange={(e) => setAccountId(e.target.value)} />
          <Input placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          <Button className="w-full" onClick={add}>Add channel</Button>
          <p className="text-xs text-muted-foreground">For Instagram, use the Meta Pages section below.</p>
        </Card>
      </div>

      <MetaPagesSection reload={reload} />
    </div>
  );
}

function MetaPagesSection({ reload }: { reload: () => void }) {
  const [pages, setPages] = useState<any[]>([]);
  const [pageName, setPageName] = useState("");
  const [fbPageId, setFbPageId] = useState("");
  const [igAccountId, setIgAccountId] = useState("");
  const [token, setToken] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const projectId = (import.meta as any).env.VITE_SUPABASE_PROJECT_ID;
  const webhookUrl = `https://${projectId}.supabase.co/functions/v1/social-meta-webhook`;

  const load = async () => {
    const { data } = await supabase.from("meta_pages").select("*").order("created_at", { ascending: false });
    setPages(data ?? []);
  };
  useEffect(() => { load(); }, []);

  const connect = async () => {
    if (!pageName || !fbPageId || !token) { toast.error("Page name, FB Page ID and access token are required"); return; }
    // Create matching social_channels row for unified inbox
    const { data: channel, error: chErr } = await supabase
      .from("social_channels")
      .insert({ platform: "instagram", account_id: igAccountId || fbPageId, display_name: pageName })
      .select("id")
      .single();
    if (chErr) { toast.error(chErr.message); return; }
    const { error } = await supabase.from("meta_pages").insert({
      page_name: pageName,
      fb_page_id: fbPageId,
      ig_business_account_id: igAccountId || null,
      page_access_token: token,
      channel_id: channel.id,
    });
    if (error) { toast.error(error.message); return; }
    setPageName(""); setFbPageId(""); setIgAccountId(""); setToken("");
    toast.success("Meta page connected. Configure the webhook in Meta App Dashboard.");
    load(); reload();
  };

  const remove = async (id: string, channelId: string | null) => {
    await supabase.from("meta_pages").delete().eq("id", id);
    if (channelId) await supabase.from("social_channels").delete().eq("id", channelId);
    load(); reload();
  };

  const copy = async (val: string, key: string) => {
    await navigator.clipboard.writeText(val);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-1">
        <Instagram className="w-4 h-4 text-pink-400" />
        <h3 className="font-medium">Instagram (Meta Pages)</h3>
        <Badge variant="outline" className="text-[10px]">Manual Page Token</Badge>
      </div>
      <p className="text-xs text-muted-foreground mb-4">Connect each IG Business account by pasting a long-lived Page Access Token. Then paste the webhook URL + verify token below into your Meta App Dashboard → Webhooks → Instagram → <code className="bg-muted px-1 rounded">comments</code>.</p>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
        <div className="space-y-2">
          {pages.length === 0 && <div className="text-sm text-muted-foreground">No Meta pages connected yet.</div>}
          {pages.map((p) => (
            <div key={p.id} className="p-3 border border-border rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-sm">{p.page_name}</div>
                  <div className="text-xs text-muted-foreground">FB: {p.fb_page_id} {p.ig_business_account_id && <>· IG: {p.ig_business_account_id}</>}</div>
                </div>
                <div className="flex items-center gap-2">
                  {p.last_webhook_at && <span className="text-[10px] text-muted-foreground">last event {formatDistanceToNow(new Date(p.last_webhook_at), { addSuffix: true })}</span>}
                  <Button size="sm" variant="ghost" onClick={() => remove(p.id, p.channel_id)}>Remove</Button>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 text-xs">
                <div className="flex-1 flex items-center gap-1 bg-muted/40 rounded px-2 py-1.5">
                  <span className="text-muted-foreground shrink-0">Webhook URL:</span>
                  <code className="truncate">{webhookUrl}</code>
                  <button onClick={() => copy(webhookUrl, `u${p.id}`)} className="ml-auto shrink-0 hover:text-primary">
                    {copied === `u${p.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
                <div className="flex-1 flex items-center gap-1 bg-muted/40 rounded px-2 py-1.5">
                  <span className="text-muted-foreground shrink-0">Verify token:</span>
                  <code className="truncate">{p.webhook_verify_token}</code>
                  <button onClick={() => copy(p.webhook_verify_token, `v${p.id}`)} className="ml-auto shrink-0 hover:text-primary">
                    {copied === `v${p.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
              {p.last_error && <div className="text-xs text-destructive">{p.last_error}</div>}
            </div>
          ))}
        </div>

        <div className="space-y-3 h-fit">
          <Input placeholder="Page name (e.g. Coach Lyman IG)" value={pageName} onChange={(e) => setPageName(e.target.value)} />
          <Input placeholder="Facebook Page ID" value={fbPageId} onChange={(e) => setFbPageId(e.target.value)} />
          <Input placeholder="Instagram Business Account ID" value={igAccountId} onChange={(e) => setIgAccountId(e.target.value)} />
          <textarea className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm min-h-[80px] font-mono text-xs" placeholder="Long-lived Page Access Token" value={token} onChange={(e) => setToken(e.target.value)} />
          <Button className="w-full" onClick={connect}>Connect Instagram</Button>
          <p className="text-[11px] text-muted-foreground leading-relaxed">Get a long-lived token via Graph API Explorer → select your Page → exchange for a long-lived token (60 days). Required permissions: <code className="bg-muted px-1 rounded">pages_show_list</code>, <code className="bg-muted px-1 rounded">instagram_basic</code>, <code className="bg-muted px-1 rounded">instagram_manage_comments</code>, <code className="bg-muted px-1 rounded">instagram_manage_messages</code>, <code className="bg-muted px-1 rounded">pages_messaging</code>.</p>
        </div>
      </div>
    </Card>
  );
}
