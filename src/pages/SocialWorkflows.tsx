import { useState, useCallback, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { useToast } from "@/hooks/use-toast";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Node,
  type Edge,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Plus, Save, Play, Pause, ArrowLeft, MessageSquare,
  Mail, Clock, GitBranch, Tag, Zap, Users, BarChart3, Trash2,
  Download, Upload, RefreshCw, ExternalLink, Volume2, Square, Loader2
} from "lucide-react";
import TTSVoicePicker, { ELEVENLABS_VOICES } from "@/components/ui/TTSVoicePicker";
import { Link } from "react-router-dom";
import TriggerNode from "@/components/social-workflows/TriggerNode";
import ActionNode from "@/components/social-workflows/ActionNode";
import ConditionNode from "@/components/social-workflows/ConditionNode";
import type { Json } from "@/integrations/supabase/types";

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
};

const TEMPLATES = [
  {
    name: "Lead Magnet Delivery",
    description: "Auto-send lead magnet when user DMs a keyword",
    trigger_type: "dm_keyword",
    trigger_config: { keyword: "GUIDE" },
    nodes: [
      { id: "trigger-1", type: "trigger", position: { x: 250, y: 0 }, data: { label: "DM Keyword: GUIDE", triggerType: "dm_keyword" } },
      { id: "action-1", type: "action", position: { x: 250, y: 150 }, data: { label: "Reply with Link", actionType: "auto_reply", message: "Here's your free guide! 🎁\n\nClick here to download: [link]" } },
      { id: "action-2", type: "action", position: { x: 250, y: 300 }, data: { label: "Tag: Lead Magnet", actionType: "add_tag", tag: "lead-magnet-downloaded" } },
      { id: "action-3", type: "action", position: { x: 250, y: 450 }, data: { label: "Send Follow-up Email", actionType: "send_email", delay: 24 } },
    ],
    edges: [
      { id: "e1", source: "trigger-1", target: "action-1" },
      { id: "e2", source: "action-1", target: "action-2" },
      { id: "e3", source: "action-2", target: "action-3" },
    ],
  },
  {
    name: "Appointment Booking",
    description: "Qualify leads via DM and book strategy calls",
    trigger_type: "dm_keyword",
    trigger_config: { keyword: "BOOK" },
    nodes: [
      { id: "trigger-1", type: "trigger", position: { x: 250, y: 0 }, data: { label: "DM Keyword: BOOK", triggerType: "dm_keyword" } },
      { id: "action-1", type: "action", position: { x: 250, y: 150 }, data: { label: "Ask Qualifying Q", actionType: "auto_reply", message: "Great! What's your biggest challenge right now?" } },
      { id: "condition-1", type: "condition", position: { x: 250, y: 300 }, data: { label: "Has Response?", conditionType: "reply_received" } },
      { id: "action-2", type: "action", position: { x: 100, y: 450 }, data: { label: "Send Booking Link", actionType: "auto_reply", message: "Book your strategy call here: [link]" } },
      { id: "action-3", type: "action", position: { x: 400, y: 450 }, data: { label: "Send Reminder", actionType: "auto_reply", message: "Hey! Did you still want to chat?" } },
    ],
    edges: [
      { id: "e1", source: "trigger-1", target: "action-1" },
      { id: "e2", source: "action-1", target: "condition-1" },
      { id: "e3", source: "condition-1", target: "action-2", label: "Yes" },
      { id: "e4", source: "condition-1", target: "action-3", label: "No" },
    ],
  },
  {
    name: "Webinar Funnel",
    description: "Capture registrations and send reminders via DMs",
    trigger_type: "comment_keyword",
    trigger_config: { keyword: "WEBINAR" },
    nodes: [
      { id: "trigger-1", type: "trigger", position: { x: 250, y: 0 }, data: { label: "Comment: WEBINAR", triggerType: "comment_keyword" } },
      { id: "action-1", type: "action", position: { x: 250, y: 150 }, data: { label: "DM Registration Link", actionType: "auto_reply", message: "🎉 You're in! Register here: [link]" } },
      { id: "action-2", type: "action", position: { x: 250, y: 300 }, data: { label: "Tag: Webinar Lead", actionType: "add_tag", tag: "webinar-registered" } },
      { id: "action-3", type: "action", position: { x: 250, y: 450 }, data: { label: "24hr Reminder", actionType: "auto_reply", delay: 24, message: "Reminder: Your webinar starts tomorrow! 🔔" } },
    ],
    edges: [
      { id: "e1", source: "trigger-1", target: "action-1" },
      { id: "e2", source: "action-1", target: "action-2" },
      { id: "e3", source: "action-2", target: "action-3" },
    ],
  },
  {
    name: "Sales Follow-Up",
    description: "Nurture warm leads through a multi-step sequence",
    trigger_type: "bio_link_click",
    trigger_config: { url: "/products" },
    nodes: [
      { id: "trigger-1", type: "trigger", position: { x: 250, y: 0 }, data: { label: "Bio Link Click", triggerType: "bio_link_click" } },
      { id: "action-1", type: "action", position: { x: 250, y: 150 }, data: { label: "Wait 1 hour", actionType: "delay", delay: 1 } },
      { id: "action-2", type: "action", position: { x: 250, y: 300 }, data: { label: "Send DM", actionType: "auto_reply", message: "Hey! I noticed you checked out our offerings. Any questions?" } },
      { id: "condition-1", type: "condition", position: { x: 250, y: 450 }, data: { label: "Replied?", conditionType: "reply_received" } },
      { id: "action-3", type: "action", position: { x: 100, y: 600 }, data: { label: "Send Offer", actionType: "auto_reply", message: "Here's a special link just for you: [offer-link]" } },
      { id: "action-4", type: "action", position: { x: 400, y: 600 }, data: { label: "Wait 48hrs + Nudge", actionType: "auto_reply", delay: 48, message: "Just checking in — the offer expires soon!" } },
    ],
    edges: [
      { id: "e1", source: "trigger-1", target: "action-1" },
      { id: "e2", source: "action-1", target: "action-2" },
      { id: "e3", source: "action-2", target: "condition-1" },
      { id: "e4", source: "condition-1", target: "action-3", label: "Yes" },
      { id: "e5", source: "condition-1", target: "action-4", label: "No" },
    ],
  },
];

interface WorkflowRow {
  id: string;
  name: string;
  description: string | null;
  trigger_type: string;
  trigger_config: Json;
  nodes: Json;
  edges: Json;
  is_active: boolean | null;
  stats: Json;
  created_at: string;
  updated_at: string;
}

const SocialWorkflows = () => {
  const { checking } = useRequireAdmin();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowRow | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [manyChatPanel, setManyChatPanel] = useState(false);
  const [ttsPlaying, setTtsPlaying] = useState<string | null>(null);
  const [ttsLoading, setTtsLoading] = useState<string | null>(null);
  const [ttsVoiceId, setTtsVoiceId] = useState("gyXGf6WExgNvq2dyemv3");
  const [ttsAudioRef] = useState<{ current: HTMLAudioElement | null }>({ current: null });

  const MANYCHAT_OVERVIEW_TEXT = `Welcome to ManyChat Integration. ManyChat is your automation powerhouse for Instagram, Facebook Messenger, and WhatsApp. With this integration, you can sync your workflow automations directly with ManyChat flows, manage subscriber tags, send targeted messages, and trigger sequences based on user behavior. Your bot is connected and ready to automate lead capture, appointment booking, webinar funnels, and sales follow-ups at scale.`;

  const MANYCHAT_WALKTHROUGH_TEXT = `Here's how to use the ManyChat Workflow Builder. Step 1: Create a new workflow or start from a template. Templates include Lead Magnet Delivery, Appointment Booking, Webinar Funnels, and Sales Follow-ups. Step 2: Add trigger nodes to define what starts your automation, like a DM keyword, comment keyword, or bio link click. Step 3: Add action nodes for auto-replies, tagging subscribers, sending emails, or triggering ManyChat flows. Step 4: Use condition nodes to branch logic based on subscriber responses or tags. Step 5: Open the ManyChat panel to sync your flows, manage tags, and send flows to specific subscribers. Step 6: Save and activate your workflow. Your automation will run in the background, capturing leads and nurturing prospects 24/7.`;

  const playTTS = async (key: string, text: string) => {
    if (ttsPlaying === key) {
      ttsAudioRef.current?.pause();
      ttsAudioRef.current = null;
      setTtsPlaying(null);
      return;
    }
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current = null;
    }
    setTtsLoading(key);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ text, voiceId: ttsVoiceId }),
        }
      );
      if (!response.ok) throw new Error("TTS failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      ttsAudioRef.current = audio;
      audio.onended = () => { setTtsPlaying(null); ttsAudioRef.current = null; };
      await audio.play();
      setTtsPlaying(key);
    } catch (e) {
      toast({ title: "TTS Error", description: e instanceof Error ? e.message : "Failed to generate audio", variant: "destructive" });
    } finally {
      setTtsLoading(null);
    }
  };

  // ManyChat queries
  const { data: mcFlows, refetch: refetchFlows, isLoading: loadingFlows } = useQuery({
    queryKey: ["manychat-flows"],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("manychat-integration", {
        body: { action: "get_flows" },
      });
      if (error) throw error;
      return data?.data?.data || [];
    },
    enabled: manyChatPanel,
  });

  const { data: mcTags, refetch: refetchTags, isLoading: loadingTags } = useQuery({
    queryKey: ["manychat-tags"],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("manychat-integration", {
        body: { action: "get_tags" },
      });
      if (error) throw error;
      return data?.data?.data || [];
    },
    enabled: manyChatPanel,
  });

  const { data: mcBotInfo, refetch: refetchBot } = useQuery({
    queryKey: ["manychat-bot-info"],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("manychat-integration", {
        body: { action: "get_bot_info" },
      });
      if (error) throw error;
      return data?.data?.data || null;
    },
    enabled: manyChatPanel,
  });

  const sendFlowMutation = useMutation({
    mutationFn: async ({ subscriberId, flowNs }: { subscriberId: string; flowNs: string }) => {
      const { data, error } = await supabase.functions.invoke("manychat-integration", {
        body: { action: "send_flow", subscriber_id: subscriberId, flow_ns: flowNs },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => toast({ title: "Flow sent to subscriber!" }),
    onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const createTagMutation = useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await supabase.functions.invoke("manychat-integration", {
        body: { action: "create_tag", name },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      refetchTags();
      toast({ title: "Tag created in ManyChat!" });
    },
  });

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge(params, eds));
  }, [setEdges]);

  const { data: workflows = [], isLoading } = useQuery({
    queryKey: ["social-workflows"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("social_workflows")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as WorkflowRow[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (workflow: Partial<WorkflowRow>) => {
      if (workflow.id) {
        const { error } = await supabase
          .from("social_workflows")
          .update({
            name: workflow.name,
            description: workflow.description,
            nodes: nodes as unknown as Json,
            edges: edges as unknown as Json,
            trigger_type: workflow.trigger_type,
            trigger_config: workflow.trigger_config,
            is_active: workflow.is_active,
            updated_at: new Date().toISOString(),
          })
          .eq("id", workflow.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("social_workflows").insert({
          name: workflow.name || "Untitled Workflow",
          description: workflow.description,
          nodes: nodes as unknown as Json,
          edges: edges as unknown as Json,
          trigger_type: workflow.trigger_type || "dm_keyword",
          trigger_config: workflow.trigger_config || {},
        });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["social-workflows"] });
      toast({ title: "Workflow saved!" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("social_workflows").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["social-workflows"] });
      setSelectedWorkflow(null);
      toast({ title: "Workflow deleted" });
    },
  });

  const toggleActive = useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) => {
      const { error } = await supabase
        .from("social_workflows")
        .update({ is_active: active, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["social-workflows"] }),
  });

  const openWorkflow = (wf: WorkflowRow) => {
    setSelectedWorkflow(wf);
    setNodes((wf.nodes as unknown as Node[]) || []);
    setEdges((wf.edges as unknown as Edge[]) || []);
  };

  const loadTemplate = (template: typeof TEMPLATES[0]) => {
    setSelectedWorkflow({
      id: "",
      name: template.name,
      description: template.description,
      trigger_type: template.trigger_type,
      trigger_config: template.trigger_config as Json,
      nodes: template.nodes as unknown as Json,
      edges: template.edges as unknown as Json,
      is_active: false,
      stats: { runs: 0, conversions: 0 } as unknown as Json,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    setNodes(template.nodes as unknown as Node[]);
    setEdges(template.edges as unknown as Edge[]);
    setShowTemplates(false);
  };

  const addNode = (type: "trigger" | "action" | "condition") => {
    const id = `${type}-${Date.now()}`;
    const labels: Record<string, string> = {
      trigger: "New Trigger",
      action: "New Action",
      condition: "New Condition",
    };
    const newNode: Node = {
      id,
      type,
      position: { x: 250, y: (nodes.length + 1) * 150 },
      data: { label: labels[type], [`${type}Type`]: type === "trigger" ? "dm_keyword" : type === "action" ? "auto_reply" : "reply_received" },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Canvas view
  if (selectedWorkflow) {
    return (
      <div className="h-screen flex flex-col bg-background">
        {/* Toolbar */}
        <div className="border-b border-border bg-card px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setSelectedWorkflow(null)}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <Input
            value={selectedWorkflow.name}
            onChange={(e) => setSelectedWorkflow({ ...selectedWorkflow, name: e.target.value })}
            className="max-w-xs font-semibold"
          />
          <Badge variant={selectedWorkflow.is_active ? "default" : "secondary"}>
            {selectedWorkflow.is_active ? "Active" : "Draft"}
          </Badge>
          <div className="ml-auto flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => addNode("trigger")}
              className="gap-1"
            >
              <Zap className="w-3 h-3" /> Trigger
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => addNode("action")}
              className="gap-1"
            >
              <MessageSquare className="w-3 h-3" /> Action
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => addNode("condition")}
              className="gap-1"
            >
              <GitBranch className="w-3 h-3" /> Condition
            </Button>
            <div className="w-px h-6 bg-border" />
            <Button
              variant={manyChatPanel ? "default" : "outline"}
              size="sm"
              onClick={() => setManyChatPanel(!manyChatPanel)}
              className="gap-1"
            >
              <ExternalLink className="w-3 h-3" /> ManyChat
            </Button>
            <Button
              size="sm"
              onClick={() => saveMutation.mutate(selectedWorkflow)}
              disabled={saveMutation.isPending}
              className="gap-1 bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              <Save className="w-3 h-3" /> Save
            </Button>
          </div>
        </div>

        {/* Canvas + ManyChat Panel */}
        <div className="flex-1 flex">
          <div className={manyChatPanel ? "flex-1" : "w-full"}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              fitView
              className="bg-muted/30"
            >
              <Background />
              <Controls />
              <MiniMap className="!bg-card border border-border rounded-lg" />
              <Panel position="bottom-right" className="flex gap-2">
                {selectedWorkflow.id && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toggleActive.mutate({
                          id: selectedWorkflow.id,
                          active: !selectedWorkflow.is_active,
                        })
                      }
                      className="gap-1"
                    >
                      {selectedWorkflow.is_active ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      {selectedWorkflow.is_active ? "Pause" : "Activate"}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteMutation.mutate(selectedWorkflow.id)}
                      className="gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </Button>
                  </>
                )}
              </Panel>
            </ReactFlow>
          </div>

          {/* ManyChat Side Panel */}
          {manyChatPanel && (
            <div className="w-80 border-l border-border bg-card overflow-y-auto">
              <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-sm text-foreground flex items-center gap-2">
                    <ExternalLink className="w-4 h-4 text-accent" />
                    ManyChat
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { refetchFlows(); refetchTags(); refetchBot(); }}
                  >
                    <RefreshCw className="w-3 h-3" />
                  </Button>
                </div>
                {mcBotInfo && (
                  <p className="text-xs text-muted-foreground">
                    Connected: {mcBotInfo.name || "Bot"}
                  </p>
                )}
              </div>

              {/* Flows */}
              <div className="p-4 border-b border-border">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Flows ({mcFlows?.length || 0})
                </h4>
                {loadingFlows ? (
                  <div className="flex justify-center py-4">
                    <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {(mcFlows || []).map((flow: any) => (
                      <div
                        key={flow.ns}
                        className="flex items-center justify-between px-2 py-1.5 rounded-md bg-muted/50 text-xs"
                      >
                        <span className="truncate text-foreground">{flow.name}</span>
                        <Badge variant="secondary" className="text-[9px] shrink-0">
                          {flow.status || "active"}
                        </Badge>
                      </div>
                    ))}
                    {(!mcFlows || mcFlows.length === 0) && (
                      <p className="text-xs text-muted-foreground text-center py-2">No flows found</p>
                    )}
                  </div>
                )}
              </div>

              {/* Tags */}
              <div className="p-4 border-b border-border">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Tags ({mcTags?.length || 0})
                </h4>
                {loadingTags ? (
                  <div className="flex justify-center py-4">
                    <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                    {(mcTags || []).map((tag: any) => (
                      <Badge key={tag.id} variant="outline" className="text-[10px]">
                        {tag.name}
                      </Badge>
                    ))}
                    {(!mcTags || mcTags.length === 0) && (
                      <p className="text-xs text-muted-foreground text-center w-full py-2">No tags found</p>
                    )}
                  </div>
                )}
                <div className="mt-2">
                  <Input
                    placeholder="Create new tag..."
                    className="text-xs h-8"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.target as HTMLInputElement).value) {
                        createTagMutation.mutate((e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = "";
                      }
                    }}
                  />
                </div>
              </div>

              {/* Quick Actions */}
              <div className="p-4 border-b border-border">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Quick Actions
                </h4>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-xs" onClick={() => refetchFlows()}>
                    <Download className="w-3 h-3" /> Import Flows
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-xs"
                    onClick={() => {
                      const exportData = JSON.stringify({ name: selectedWorkflow.name, nodes, edges }, null, 2);
                      navigator.clipboard.writeText(exportData);
                      toast({ title: "Workflow JSON copied to clipboard!" });
                    }}
                  >
                    <Upload className="w-3 h-3" /> Export as JSON
                  </Button>
                </div>
              </div>

              {/* TTS Voice Picker */}
              <div className="p-4 border-b border-border">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Voice Narration
                </h4>
                <TTSVoicePicker
                  selectedVoiceId={ttsVoiceId}
                  onVoiceChange={setTtsVoiceId}
                  disabled={!!ttsPlaying}
                />
              </div>

              {/* TTS Overview */}
              <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Overview
                  </h4>
                  <Button
                    variant={ttsPlaying === "overview" ? "default" : "outline"}
                    size="sm"
                    className="h-7 gap-1 text-[10px]"
                    disabled={ttsLoading === "overview"}
                    onClick={() => playTTS("overview", MANYCHAT_OVERVIEW_TEXT)}
                  >
                    {ttsLoading === "overview" ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : ttsPlaying === "overview" ? (
                      <Square className="w-3 h-3" />
                    ) : (
                      <Volume2 className="w-3 h-3" />
                    )}
                    {ttsPlaying === "overview" ? "Stop" : "Listen"}
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  ManyChat is your automation powerhouse for Instagram, Facebook Messenger, and WhatsApp. Sync workflows, manage tags, send messages, and trigger sequences based on user behavior.
                </p>
              </div>

              {/* TTS Walkthrough */}
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Walkthrough
                  </h4>
                  <Button
                    variant={ttsPlaying === "walkthrough" ? "default" : "outline"}
                    size="sm"
                    className="h-7 gap-1 text-[10px]"
                    disabled={ttsLoading === "walkthrough"}
                    onClick={() => playTTS("walkthrough", MANYCHAT_WALKTHROUGH_TEXT)}
                  >
                    {ttsLoading === "walkthrough" ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : ttsPlaying === "walkthrough" ? (
                      <Square className="w-3 h-3" />
                    ) : (
                      <Volume2 className="w-3 h-3" />
                    )}
                    {ttsPlaying === "walkthrough" ? "Stop" : "Listen"}
                  </Button>
                </div>
                <ol className="text-[11px] text-muted-foreground leading-relaxed space-y-1 list-decimal list-inside">
                  <li>Create a workflow or pick a template</li>
                  <li>Add triggers (DM keyword, comment, bio link)</li>
                  <li>Add actions (auto-reply, tag, email, flow)</li>
                  <li>Use conditions to branch logic</li>
                  <li>Sync with ManyChat panel</li>
                  <li>Save and activate</li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // List view
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link to="/admin/marketing" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2">
              <ArrowLeft className="w-3 h-3" /> Marketing Dept
            </Link>
            <h1 className="text-2xl font-heading font-bold text-foreground">Social Workflow Builder</h1>
            <p className="text-sm text-muted-foreground mt-1">
              ManyChat-style automation for Instagram, Facebook & LinkedIn DMs
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowTemplates(true)} className="gap-1">
              <Zap className="w-4 h-4" /> Templates
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="gap-1 bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Plus className="w-4 h-4" /> New Workflow
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Workflow</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div>
                    <Label>Name</Label>
                    <Input placeholder="e.g. Lead Magnet DM Flow" value={newName} onChange={(e) => setNewName(e.target.value)} />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea placeholder="What does this workflow do?" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                  </div>
                  <Button
                    className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                    onClick={() => {
                      const wf: WorkflowRow = {
                        id: "",
                        name: newName || "Untitled",
                        description: newDesc,
                        trigger_type: "dm_keyword",
                        trigger_config: {} as Json,
                        nodes: [] as unknown as Json,
                        edges: [] as unknown as Json,
                        is_active: false,
                        stats: {} as Json,
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString(),
                      };
                      openWorkflow(wf);
                      setNewName("");
                      setNewDesc("");
                    }}
                  >
                    Open Builder
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Total Workflows", value: workflows.length, icon: GitBranch },
            { label: "Active", value: workflows.filter((w) => w.is_active).length, icon: Play },
            { label: "Total Contacts", value: "—", icon: Users },
            { label: "Conversion Rate", value: "—", icon: BarChart3 },
          ].map((stat) => (
            <Card key={stat.label} className="bg-card border-border">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <stat.icon className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-lg font-bold text-foreground">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Templates Dialog */}
        <Dialog open={showTemplates} onOpenChange={setShowTemplates}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Workflow Templates</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {TEMPLATES.map((t) => (
                <Card
                  key={t.name}
                  className="cursor-pointer hover:border-accent transition-colors border-border"
                  onClick={() => loadTemplate(t)}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">{t.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">{t.description}</p>
                    <Badge variant="secondary" className="mt-2 text-[10px]">
                      {t.nodes.length} nodes
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </DialogContent>
        </Dialog>

        {/* Workflows List */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : workflows.length === 0 ? (
          <Card className="border-dashed border-2 border-border">
            <CardContent className="py-12 text-center">
              <GitBranch className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
              <h3 className="font-semibold text-foreground mb-1">No workflows yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Start from a template or create one from scratch.
              </p>
              <Button onClick={() => setShowTemplates(true)} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                Browse Templates
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workflows.map((wf) => (
              <Card
                key={wf.id}
                className="cursor-pointer hover:border-accent transition-colors border-border group"
                onClick={() => openWorkflow(wf)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm truncate">{wf.name}</CardTitle>
                    <Switch
                      checked={!!wf.is_active}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleActive.mutate({ id: wf.id, active: !wf.is_active });
                      }}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground line-clamp-2">{wf.description || "No description"}</p>
                  <div className="flex gap-2 mt-3">
                    <Badge variant="secondary" className="text-[10px]">
                      {wf.trigger_type.replace(/_/g, " ")}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {((wf.nodes as unknown as any[]) || []).length} nodes
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SocialWorkflows;
