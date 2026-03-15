import { useState, useCallback, useEffect, useMemo } from "react";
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
  Handle,
  Position,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Plus, Save, Play, Pause, Trash2, Mail, MessageSquare,
  Clock, GitBranch, Zap, Users, CheckCircle, Loader2,
} from "lucide-react";

/* ─── Node Types ─── */
const NODE_TYPES_CONFIG = [
  { type: "trigger", label: "Trigger", icon: Zap, color: "hsl(var(--accent))" },
  { type: "send_email", label: "Send Email", icon: Mail, color: "hsl(142 76% 36%)" },
  { type: "send_sms", label: "Send SMS", icon: MessageSquare, color: "hsl(217 91% 60%)" },
  { type: "delay", label: "Wait / Delay", icon: Clock, color: "hsl(38 92% 50%)" },
  { type: "condition", label: "If/Else", icon: GitBranch, color: "hsl(280 68% 60%)" },
  { type: "add_tag", label: "Add Tag", icon: Users, color: "hsl(340 82% 52%)" },
  { type: "goal", label: "Goal", icon: CheckCircle, color: "hsl(160 84% 39%)" },
];

function CustomNode({ data, type }: { data: any; type?: string }) {
  const config = NODE_TYPES_CONFIG.find((n) => n.type === (data.nodeType || type));
  const Icon = config?.icon || Zap;
  const bgColor = config?.color || "hsl(var(--muted))";
  const isCondition = data.nodeType === "condition";

  return (
    <div
      className="rounded-lg border-2 shadow-lg min-w-[180px] bg-card text-card-foreground"
      style={{ borderColor: bgColor }}
    >
      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !bg-muted-foreground" />
      <div className="flex items-center gap-2 px-3 py-2 rounded-t-md" style={{ backgroundColor: bgColor + "22" }}>
        <Icon className="h-4 w-4" style={{ color: bgColor }} />
        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: bgColor }}>
          {config?.label}
        </span>
      </div>
      <div className="px-3 py-2">
        <p className="text-sm font-medium">{data.label || "Untitled"}</p>
        {data.description && <p className="text-xs text-muted-foreground mt-0.5">{data.description}</p>}
      </div>
      {isCondition ? (
        <>
          <Handle type="source" position={Position.Bottom} id="yes" className="!w-3 !h-3 !bg-green-500" style={{ left: "30%" }} />
          <Handle type="source" position={Position.Bottom} id="no" className="!w-3 !h-3 !bg-destructive" style={{ left: "70%" }} />
          <div className="flex justify-between px-3 pb-1 text-[10px] text-muted-foreground">
            <span>Yes</span><span>No</span>
          </div>
        </>
      ) : (
        <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-muted-foreground" />
      )}
    </div>
  );
}

const nodeTypes = { custom: CustomNode };

type Workflow = {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  trigger_type: string;
  trigger_config: any;
  nodes: any[];
  edges: any[];
  stats: any;
  created_at: string;
};

export default function AutomationWorkflowBuilder() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [newForm, setNewForm] = useState({ name: "", description: "", trigger_type: "form_submission" });
  const [editingNode, setEditingNode] = useState<Node | null>(null);

  const fetchWorkflows = useCallback(async () => {
    setLoading(true);
    const { data } = await (supabase as any)
      .from("automation_workflows")
      .select("*")
      .order("created_at", { ascending: false });
    setWorkflows((data as any[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchWorkflows(); }, [fetchWorkflows]);

  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((eds) =>
        addEdge({ ...params, markerEnd: { type: MarkerType.ArrowClosed }, animated: true, style: { stroke: "hsl(var(--muted-foreground))" } }, eds)
      ),
    [setEdges]
  );

  const loadWorkflow = (wf: Workflow) => {
    setSelectedWorkflow(wf);
    const savedNodes = (wf.nodes || []).map((n: any) => ({ ...n, type: "custom" }));
    setNodes(savedNodes);
    setEdges(
      (wf.edges || []).map((e: any) => ({
        ...e,
        markerEnd: { type: MarkerType.ArrowClosed },
        animated: true,
        style: { stroke: "hsl(var(--muted-foreground))" },
      }))
    );
  };

  const addNode = (nodeType: string) => {
    const config = NODE_TYPES_CONFIG.find((n) => n.type === nodeType);
    const id = `node_${Date.now()}`;
    const newNode: Node = {
      id,
      type: "custom",
      position: { x: 250 + Math.random() * 100, y: 100 + nodes.length * 120 },
      data: {
        nodeType,
        label: config?.label || nodeType,
        description: "",
        config: {},
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const saveWorkflow = async () => {
    if (!selectedWorkflow) return;
    setSaving(true);
    const { error } = await (supabase as any)
      .from("automation_workflows")
      .update({
        nodes: nodes.map(({ id, position, data }) => ({ id, position, data })),
        edges: edges.map(({ id, source, target, sourceHandle, targetHandle }) => ({ id, source, target, sourceHandle, targetHandle })),
        updated_at: new Date().toISOString(),
      })
      .eq("id", selectedWorkflow.id);

    if (error) toast.error(error.message);
    else toast.success("Workflow saved");
    setSaving(false);
  };

  const createWorkflow = async () => {
    if (!newForm.name) { toast.error("Name required"); return; }
    const triggerNode: any = {
      id: "trigger_1",
      position: { x: 300, y: 50 },
      data: {
        nodeType: "trigger",
        label: newForm.trigger_type.replace(/_/g, " "),
        description: "Starts the workflow",
        config: { trigger_type: newForm.trigger_type },
      },
    };
    const { data, error } = await (supabase as any).from("automation_workflows").insert({
      name: newForm.name,
      description: newForm.description,
      trigger_type: newForm.trigger_type,
      nodes: [triggerNode],
      edges: [],
    }).select().single();
    if (error) { toast.error(error.message); return; }
    toast.success("Workflow created");
    setShowNew(false);
    setNewForm({ name: "", description: "", trigger_type: "form_submission" });
    fetchWorkflows();
    if (data) loadWorkflow(data as any);
  };

  const toggleActive = async (wf: Workflow) => {
    await (supabase as any).from("automation_workflows").update({ is_active: !wf.is_active }).eq("id", wf.id);
    fetchWorkflows();
    if (selectedWorkflow?.id === wf.id) setSelectedWorkflow({ ...wf, is_active: !wf.is_active });
    toast.success(wf.is_active ? "Workflow paused" : "Workflow activated");
  };

  const deleteWorkflow = async (id: string) => {
    if (!confirm("Delete this workflow?")) return;
    await (supabase as any).from("automation_workflows").delete().eq("id", id);
    if (selectedWorkflow?.id === id) { setSelectedWorkflow(null); setNodes([]); setEdges([]); }
    fetchWorkflows();
    toast.success("Workflow deleted");
  };

  const onNodeDoubleClick = useCallback((_: any, node: Node) => setEditingNode(node), []);

  const updateNodeData = (field: string, value: string) => {
    if (!editingNode) return;
    setNodes((nds) =>
      nds.map((n) =>
        n.id === editingNode.id ? { ...n, data: { ...n.data, [field]: value, config: { ...((n.data as any).config || {}), [field]: value } } } : n
      )
    );
    setEditingNode({ ...editingNode, data: { ...editingNode.data, [field]: value } });
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-accent" /></div>;

  return (
    <div className="space-y-4">
      {/* Workflow list / canvas toggle */}
      {!selectedWorkflow ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2"><GitBranch className="h-5 w-5" /> Automation Workflows</CardTitle>
              <CardDescription>Visual drag-and-drop conditional workflow builder</CardDescription>
            </div>
            <Button size="sm" onClick={() => setShowNew(true)}><Plus className="h-4 w-4 mr-1" /> New Workflow</Button>
          </CardHeader>
          <CardContent>
            {showNew && (
              <Card className="border-accent/30 bg-accent/5 mb-4">
                <CardContent className="pt-4 space-y-3">
                  <div><Label>Name</Label><Input value={newForm.name} onChange={(e) => setNewForm({ ...newForm, name: e.target.value })} placeholder="Welcome sequence automation" /></div>
                  <div><Label>Description</Label><Input value={newForm.description} onChange={(e) => setNewForm({ ...newForm, description: e.target.value })} placeholder="Triggered when new contact signs up" /></div>
                  <div>
                    <Label>Trigger</Label>
                    <Select value={newForm.trigger_type} onValueChange={(v) => setNewForm({ ...newForm, trigger_type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="form_submission">Form Submission</SelectItem>
                        <SelectItem value="tag_added">Tag Added</SelectItem>
                        <SelectItem value="email_opened">Email Opened</SelectItem>
                        <SelectItem value="link_clicked">Link Clicked</SelectItem>
                        <SelectItem value="webinar_registration">Webinar Registration</SelectItem>
                        <SelectItem value="purchase">Purchase</SelectItem>
                        <SelectItem value="manual">Manual</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={createWorkflow}>Create</Button>
                    <Button variant="outline" onClick={() => setShowNew(false)}>Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {workflows.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No automation workflows yet. Create one to get started.</p>
            ) : (
              <div className="space-y-3">
                {workflows.map((wf) => (
                  <Card key={wf.id} className="hover:border-accent/50 transition-colors cursor-pointer" onClick={() => loadWorkflow(wf)}>
                    <CardContent className="pt-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{wf.name}</p>
                        <p className="text-sm text-muted-foreground">{wf.description || "No description"}</p>
                        <div className="flex gap-2 mt-1">
                          <Badge variant={wf.is_active ? "default" : "secondary"}>{wf.is_active ? "Active" : "Paused"}</Badge>
                          <Badge variant="outline">{wf.trigger_type.replace(/_/g, " ")}</Badge>
                          <span className="text-xs text-muted-foreground">{(wf.nodes || []).length} nodes</span>
                        </div>
                      </div>
                      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                        <Button size="icon" variant="ghost" onClick={() => toggleActive(wf)}>
                          {wf.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => deleteWorkflow(wf.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {/* Toolbar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => { setSelectedWorkflow(null); setNodes([]); setEdges([]); }}>
                ← Back
              </Button>
              <h2 className="text-xl font-bold">{selectedWorkflow.name}</h2>
              <Badge variant={selectedWorkflow.is_active ? "default" : "secondary"}>
                {selectedWorkflow.is_active ? "Active" : "Paused"}
              </Badge>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => toggleActive(selectedWorkflow)}>
                {selectedWorkflow.is_active ? <Pause className="h-4 w-4 mr-1" /> : <Play className="h-4 w-4 mr-1" />}
                {selectedWorkflow.is_active ? "Pause" : "Activate"}
              </Button>
              <Button size="sm" onClick={saveWorkflow} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
                Save
              </Button>
            </div>
          </div>

          {/* Node palette */}
          <div className="flex gap-2 flex-wrap">
            {NODE_TYPES_CONFIG.filter((n) => n.type !== "trigger").map((nt) => (
              <Button key={nt.type} variant="outline" size="sm" onClick={() => addNode(nt.type)} className="text-xs">
                <nt.icon className="h-3 w-3 mr-1" /> {nt.label}
              </Button>
            ))}
          </div>

          {/* Canvas */}
          <div className="h-[600px] border rounded-lg overflow-hidden bg-background">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeDoubleClick={onNodeDoubleClick}
              nodeTypes={nodeTypes}
              fitView
              className="bg-muted/30"
            >
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </div>

          {/* Node editor dialog */}
          {editingNode && (
            <Dialog open={!!editingNode} onOpenChange={() => setEditingNode(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit: {(editingNode.data as any).label}</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <div><Label>Label</Label><Input value={(editingNode.data as any).label || ""} onChange={(e) => updateNodeData("label", e.target.value)} /></div>
                  <div><Label>Description</Label><Input value={(editingNode.data as any).description || ""} onChange={(e) => updateNodeData("description", e.target.value)} /></div>

                  {(editingNode.data as any).nodeType === "send_email" && (
                    <>
                      <div><Label>Subject Line</Label><Input onChange={(e) => updateNodeData("subject", e.target.value)} placeholder="Hey {{name}}..." /></div>
                      <div><Label>Template</Label><Textarea onChange={(e) => updateNodeData("html_body", e.target.value)} placeholder="<p>Email content...</p>" rows={4} /></div>
                    </>
                  )}
                  {(editingNode.data as any).nodeType === "send_sms" && (
                    <div><Label>SMS Body</Label><Textarea onChange={(e) => updateNodeData("sms_body", e.target.value)} placeholder="Hi {{name}}, ..." rows={3} /></div>
                  )}
                  {(editingNode.data as any).nodeType === "delay" && (
                    <div className="grid grid-cols-2 gap-2">
                      <div><Label>Amount</Label><Input type="number" onChange={(e) => updateNodeData("delay_amount", e.target.value)} placeholder="24" /></div>
                      <div>
                        <Label>Unit</Label>
                        <Select onValueChange={(v) => updateNodeData("delay_unit", v)} defaultValue="hours">
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="minutes">Minutes</SelectItem>
                            <SelectItem value="hours">Hours</SelectItem>
                            <SelectItem value="days">Days</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                  {(editingNode.data as any).nodeType === "condition" && (
                    <>
                      <div>
                        <Label>Condition Type</Label>
                        <Select onValueChange={(v) => updateNodeData("condition_type", v)}>
                          <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="email_opened">Email Was Opened</SelectItem>
                            <SelectItem value="link_clicked">Link Was Clicked</SelectItem>
                            <SelectItem value="has_tag">Has Tag</SelectItem>
                            <SelectItem value="engagement_score">Engagement Score Above</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div><Label>Value</Label><Input onChange={(e) => updateNodeData("condition_value", e.target.value)} placeholder="e.g. dodd-provider or 50" /></div>
                    </>
                  )}
                  {(editingNode.data as any).nodeType === "add_tag" && (
                    <div><Label>Tag Name</Label><Input onChange={(e) => updateNodeData("tag_name", e.target.value)} placeholder="engaged" /></div>
                  )}

                  <Button onClick={() => setEditingNode(null)} className="w-full">Done</Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      )}
    </div>
  );
}
