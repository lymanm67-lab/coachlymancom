import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Plus, Edit, Trash2, ExternalLink, Eye, EyeOff, Video, Loader2, FlaskConical, ChevronDown, ChevronRight, ChevronsUpDown, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAllFunnels, type Funnel } from "@/hooks/useFunnel";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { formatCents } from "@/lib/funnelConfig";
import { useQueryClient } from "@tanstack/react-query";
import FunnelAnalytics from "@/components/funnel/FunnelAnalytics";
import VSLProducer from "@/components/funnel/VSLProducer";
import UniversalVideoProducer from "@/components/funnel/UniversalVideoProducer";
import FunnelBuilderVisual from "@/components/admin/FunnelBuilderVisual";
import { buildCtaUrl } from "@/components/erp/ctaUrl";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const EMPTY_FUNNEL: Partial<Funnel> = {
  slug: "",
  name: "",
  headline: "",
  subheadline: "",
  description: "",
  main_product_name: "",
  main_price_id: "",
  main_price_cents: 0,
  bump_enabled: false,
  bump_product_name: "",
  bump_price_id: "",
  bump_price_cents: 0,
  bump_description: "",
  otm_product_name: "",
  otm_price_id: "",
  otm_price_cents: 0,
  otm_original_price_cents: 0,
  otm_description: "",
  otm_countdown_minutes: 30,
  downsell_enabled: true,
  downsell_product_name: "",
  downsell_price_id: "",
  downsell_price_cents: 0,
  downsell_description: "",
  calendly_url: "https://calendly.com/coachlyman",
  calendly_cta_text: "Book a Strategy Call",
  high_ticket_pitch: "",
  thank_you_headline: "Thank You for Your Purchase!",
  thank_you_message: "",
  delivery_url: "",
  exit_intent_enabled: true,
  exit_intent_headline: "Wait! Before You Go...",
  exit_intent_offer: "",
  pillar: "general",
  is_active: true,
};

const AdminFunnels = () => {
  const { isAdmin, checking: authLoading } = useRequireAdmin();
  const { data: funnels, isLoading } = useAllFunnels();
  const queryClient = useQueryClient();
  const [editingFunnel, setEditingFunnel] = useState<Partial<Funnel> | null>(null);
  const [saving, setSaving] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<string | null>(null);
  const [cloudRecordings, setCloudRecordings] = useState<{ name: string; signedUrl: string; created: string }[]>([]);
  const [loadingRecordings, setLoadingRecordings] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState<Record<string, boolean>>({ analytics: true, funnelList: true });
  const [vslProducerSlug, setVslProducerSlug] = useState<string | null>(null);

  const loadCloudRecordings = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setLoadingRecordings(true);
    try {
      const { data: files, error } = await supabase.storage
        .from("teleprompter-recordings")
        .list(user.id, { sortBy: { column: "created_at", order: "desc" } });
      if (error) throw error;
      if (!files?.length) { setCloudRecordings([]); return; }
      const recs = await Promise.all(
        files
          .filter((f) => f.name.endsWith(".webm") || f.name.endsWith(".mp4"))
          .map(async (f) => {
            const { data } = await supabase.storage
              .from("teleprompter-recordings")
              .createSignedUrl(`${user.id}/${f.name}`, 60 * 60 * 24 * 7);
            return { name: f.name, signedUrl: data?.signedUrl || "", created: f.created_at || "" };
          })
      );
      setCloudRecordings(recs.filter((r) => r.signedUrl));
    } catch {
      toast({ title: "Failed to load recordings", variant: "destructive" });
    } finally {
      setLoadingRecordings(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) return null;

  const handleSave = async () => {
    if (!editingFunnel) return;
    setSaving(true);
    try {
      const payload = { ...editingFunnel };
      delete (payload as any).created_at;
      delete (payload as any).updated_at;

      if (editingFunnel.id) {
        const { error } = await supabase
          .from("funnels" as any)
          .update(payload)
          .eq("id", editingFunnel.id);
        if (error) throw error;
        toast({ title: "Funnel updated" });
      } else {
        delete (payload as any).id;
        const { error } = await supabase.from("funnels" as any).insert(payload);
        if (error) throw error;
        toast({ title: "Funnel created" });
      }
      queryClient.invalidateQueries({ queryKey: ["funnels-admin"] });
      setEditingFunnel(null);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (funnel: Funnel) => {
    const { error } = await supabase
      .from("funnels" as any)
      .update({ is_active: !funnel.is_active })
      .eq("id", funnel.id);
    if (!error) queryClient.invalidateQueries({ queryKey: ["funnels-admin"] });
  };

  const deleteFunnel = async (id: string) => {
    if (!confirm("Delete this funnel?")) return;
    const { error } = await supabase.from("funnels" as any).delete().eq("id", id);
    if (!error) {
      queryClient.invalidateQueries({ queryKey: ["funnels-admin"] });
      toast({ title: "Funnel deleted" });
    }
  };

  const Field = ({ label, field, type = "text", textarea = false }: { label: string; field: keyof Funnel; type?: string; textarea?: boolean }) => (
    <div>
      <Label className="text-xs font-body">{label}</Label>
      {textarea ? (
        <Textarea
          value={(editingFunnel as any)?.[field] || ""}
          onChange={(e) => setEditingFunnel((prev) => ({ ...prev, [field]: e.target.value }))}
          className="mt-1"
          rows={3}
        />
      ) : (
        <Input
          type={type}
          value={(editingFunnel as any)?.[field] || ""}
          onChange={(e) =>
            setEditingFunnel((prev) => ({
              ...prev,
              [field]: type === "number" ? parseInt(e.target.value) || 0 : e.target.value,
            }))
          }
          className="mt-1"
        />
      )}
    </div>
  );

  const VideoField = ({ label, field }: { label: string; field: keyof Funnel }) => (
    <div>
      <Label className="text-xs font-body">{label}</Label>
      <div className="flex gap-1 mt-1">
        <Input
          value={(editingFunnel as any)?.[field] || ""}
          onChange={(e) => setEditingFunnel((prev) => ({ ...prev, [field]: e.target.value }))}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0"
          onClick={() => { setPickerTarget(pickerTarget === field ? null : field); loadCloudRecordings(); }}
        >
          <Video className="w-4 h-4" />
        </Button>
      </div>
      {pickerTarget === field && (
        <div className="mt-2 border border-border rounded-md p-2 bg-muted/50 space-y-1 max-h-40 overflow-y-auto">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-muted-foreground">Cloud Recordings</span>
            <button onClick={() => setPickerTarget(null)} className="text-xs text-muted-foreground hover:text-foreground">✕</button>
          </div>
          {loadingRecordings ? (
            <div className="flex justify-center py-2"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>
          ) : cloudRecordings.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-2">No recordings found. Record one in the Teleprompter.</p>
          ) : (
            cloudRecordings.map((rec) => (
              <button
                key={rec.name}
                type="button"
                onClick={() => {
                  setEditingFunnel((prev) => ({ ...prev, [field]: rec.signedUrl }));
                  setPickerTarget(null);
                  toast({ title: "Recording selected", description: rec.name });
                }}
                className="w-full text-left px-2 py-1.5 rounded text-xs hover:bg-accent/10 transition-colors truncate"
              >
                🎥 {rec.name}
                {rec.created && <span className="text-muted-foreground ml-2">{new Date(rec.created).toLocaleDateString()}</span>}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      <Helmet><title>Admin — Sales Funnels</title></Helmet>
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-heading text-2xl font-bold">Sales Funnels</h1>
              <p className="text-sm text-muted-foreground font-body">{funnels?.length || 0} funnels configured</p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingFunnel({ ...EMPTY_FUNNEL })} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Plus className="w-4 h-4 mr-2" /> New Funnel
                </Button>
              </DialogTrigger>
            </Dialog>
          </div>

          {/* Expand / Collapse All */}
          <div className="flex justify-end mb-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs h-7 gap-1"
              onClick={() => {
                const allOpen = Object.values(sectionsOpen).every(v => v);
                const newState: Record<string, boolean> = {};
                Object.keys(sectionsOpen).forEach(k => { newState[k] = !allOpen; });
                newState.analytics = !allOpen;
                setSectionsOpen(newState);
              }}
            >
              <ChevronsUpDown className="w-3.5 h-3.5" />
              {Object.values(sectionsOpen).every(v => v) ? "Collapse All" : "Expand All"}
            </Button>
          </div>

          {/* Visual Funnel Builder */}
          <Card className="mb-4">
            <div
              className="flex items-center gap-2 p-4 cursor-pointer select-none"
              onClick={() => setSectionsOpen(prev => ({ ...prev, builder: !prev.builder }))}
            >
              {sectionsOpen.builder ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
              <h3 className="font-heading font-bold text-lg">Visual Funnel Builder</h3>
              <Badge variant="outline" className="text-[9px]">NEW</Badge>
            </div>
            {sectionsOpen.builder && (
              <CardContent className="pt-0">
                <FunnelBuilderVisual onSave={(steps, name) => toast({ title: `Flow "${name}" saved with ${steps.length} steps` })} />
              </CardContent>
            )}
          </Card>

          {/* Analytics Dashboard Accordion */}
          <Card className="mb-4">
            <div
              className="flex items-center gap-2 p-4 cursor-pointer select-none"
              onClick={() => setSectionsOpen(prev => ({ ...prev, analytics: !prev.analytics }))}
            >
              {sectionsOpen.analytics ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
              <h3 className="font-heading font-bold text-lg">Funnel Performance</h3>
              <Badge variant="outline" className="text-[9px]">{funnels?.length || 0}</Badge>
            </div>
            {sectionsOpen.analytics && (
              <CardContent className="pt-0">
                <FunnelAnalytics funnels={funnels} />
              </CardContent>
            )}
          </Card>

          {/* Universal Video Producer */}
          <Card className="mb-4">
            <div
              className="flex items-center gap-2 p-4 cursor-pointer select-none"
              onClick={() => setSectionsOpen(prev => ({ ...prev, universalVideos: !prev.universalVideos }))}
            >
              {sectionsOpen.universalVideos ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
              <h3 className="font-heading font-bold text-lg">Universal Funnel Videos</h3>
              <Badge variant="outline" className="text-[9px]">Bump · OTM · Downsell · Thank You</Badge>
            </div>
            {sectionsOpen.universalVideos && (
              <CardContent className="pt-0">
                <UniversalVideoProducer />
              </CardContent>
            )}
          </Card>

          {/* Grouped Funnels */}
          {(() => {
            const groups: Record<string, typeof funnels> = {};
            const getGroup = (f: Funnel) => {
              const p = (f.pillar || "general").toLowerCase();
              const n = f.name.toLowerCase();
              const s = (f.slug || "").toLowerCase();
              // SaaS & Apps — platform products first
              if (s === "prism-budget" || n.includes("prism") || n.includes("focusos") || n.includes("clarity app")) return "💻 SaaS & Apps";
              if (n.includes("book") || n.includes("journal")) return "📚 Book Funnels";
              if (n.includes("quiz") || n.includes("diagnostic") || n.includes("scorecard") || n.includes("audit") || n.includes("blueprint")) return "🧪 Tools & Assessments";
              if (n.includes("checklist") || n.includes("guide") || n.includes("cheat sheet") || n.includes("roadmap") || n.includes("starter") || n.includes("playbook") || n.includes("field guide")) return "🎁 Lead Magnets";
              if (n.includes("webinar") || n.includes("community") || n.includes("join")) return "📅 Events & Community";
              if (n.includes("simulator") || n.includes("accelerator") || n.includes("monetize") || n.includes("ad blueprint") || n.includes("six sigma")) return "🚀 Growth & Revenue Tools";
              if (p === "compliance" || p === "agency") return "🛡️ Compliance & Agency";
              if (p === "sacred greeks") return "✝️ Faith & Identity";
              return "💼 Coaching & Lifestyle";
            };
            funnels?.forEach(f => {
              const g = getGroup(f);
              if (!groups[g]) groups[g] = [];
              groups[g]!.push(f);
            });
            const groupOrder = ["💻 SaaS & Apps", "📚 Book Funnels", "🎁 Lead Magnets", "🧪 Tools & Assessments", "🚀 Growth & Revenue Tools", "📅 Events & Community", "🛡️ Compliance & Agency", "✝️ Faith & Identity", "💼 Coaching & Lifestyle"];
            return groupOrder.filter(g => groups[g]?.length).map(groupName => (
              <Card key={groupName}>
                <div
                  className="flex items-center gap-2 p-4 cursor-pointer select-none"
                  onClick={() => setSectionsOpen(prev => ({ ...prev, [groupName]: !prev[groupName as keyof typeof prev] }))}
                >
                  {(sectionsOpen as any)[groupName] !== false ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                  <h3 className="font-heading font-bold text-lg">{groupName}</h3>
                  <Badge variant="outline" className="text-[9px]">{groups[groupName]!.length}</Badge>
                </div>
                {(sectionsOpen as any)[groupName] !== false && (
                  <CardContent className="pt-0 space-y-3">
                    {groups[groupName]!.map((f) => (
                      <Card key={f.id} className={`transition-all ${!f.is_active ? "opacity-50" : ""}`}>
                        <CardContent className="p-4 flex items-center gap-4">
                          <Switch checked={f.is_active} onCheckedChange={() => toggleActive(f)} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="font-heading font-bold truncate">{f.name}</h3>
                              <Badge variant="outline" className="text-xs">{f.pillar}</Badge>
                              {f.vsl_video_url && <Badge className="text-[9px] bg-accent text-accent-foreground">VSL ✓</Badge>}
                            </div>
                            <p className="text-xs text-muted-foreground font-body truncate">
                              /funnel/{f.slug} • {f.main_product_name} — {formatCents(f.main_price_cents)}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Produce VSL"
                              onClick={() => setVslProducerSlug(vslProducerSlug === f.slug ? null : f.slug)}
                              className={vslProducerSlug === f.slug ? "text-accent" : ""}
                            >
                              <Film className="w-4 h-4" />
                            </Button>
                            <a href={`/funnel/${f.slug}?test=1`}>
                              <Button variant="ghost" size="icon" title="Test funnel">
                                <FlaskConical className="w-4 h-4 text-accent" />
                              </Button>
                            </a>
                            {(() => {
                              const liveUrl = buildCtaUrl(`/funnel/${f.slug}`, "admin", { campaign: "admin_funnels_list" });
                              const tooltipId = `cta-url-preview-${f.id}`;
                              const ariaLabel = `View live funnel ${f.name}. Opens ${liveUrl} in a new tab.`;
                              return (
                                <TooltipProvider delayDuration={150}>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <a
                                        href={liveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={ariaLabel}
                                        aria-describedby={tooltipId}
                                      >
                                        <Button variant="ghost" size="icon" title="View live">
                                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                                          <span className="sr-only">{ariaLabel}</span>
                                        </Button>
                                      </a>
                                    </TooltipTrigger>
                                    <TooltipContent
                                      side="top"
                                      align="end"
                                      collisionPadding={12}
                                      className="w-[min(92vw,28rem)] max-w-[92vw] p-2.5"
                                      id={tooltipId}
                                      role="tooltip"
                                    >
                                      <div className="space-y-1 min-w-0">
                                        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                                          Final CTA URL (role: admin)
                                        </p>
                                        <code className="block w-full max-w-full text-[11px] font-mono leading-relaxed whitespace-pre-wrap break-all overflow-hidden">
                                          {liveUrl}
                                        </code>
                                      </div>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              );
                            })()}
                            <Button variant="ghost" size="icon" onClick={() => setEditingFunnel({ ...f })}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => deleteFunnel(f.id)}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </CardContent>
                        {vslProducerSlug === f.slug && (
                          <div className="px-4 pb-4">
                            <VSLProducer
                              funnel={f}
                              onComplete={() => queryClient.invalidateQueries({ queryKey: ["funnels-admin"] })}
                            />
                          </div>
                        )}
                      </Card>
                    ))}
                  </CardContent>
                )}
              </Card>
            ));
          })()}
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingFunnel} onOpenChange={(open) => !open && setEditingFunnel(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">{editingFunnel?.id ? "Edit" : "New"} Funnel</DialogTitle>
          </DialogHeader>
          {editingFunnel && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Funnel Name" field="name" />
                <Field label="Slug (URL path)" field="slug" />
              </div>
              <Field label="Pillar" field="pillar" />

              <h4 className="font-heading font-bold text-sm border-b pb-1">Landing Page</h4>
              <Field label="Headline" field="headline" />
              <Field label="Subheadline" field="subheadline" />
              <Field label="Description" field="description" textarea />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Hero Image URL" field="hero_image_url" />
                <VideoField label="VSL Video URL" field="vsl_video_url" />
              </div>

              <h4 className="font-heading font-bold text-sm border-b pb-1">Main Product</h4>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Product Name" field="main_product_name" />
                <Field label="Stripe Price ID" field="main_price_id" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Price (cents)" field="main_price_cents" type="number" />
                <Field label="Product Image URL" field="main_image_url" />
              </div>

              <h4 className="font-heading font-bold text-sm border-b pb-1">Order Bump</h4>
              <div className="flex items-center gap-2 mb-2">
                <Switch
                  checked={editingFunnel.bump_enabled}
                  onCheckedChange={(v) => setEditingFunnel((prev) => ({ ...prev, bump_enabled: v }))}
                />
                <Label className="text-xs">Enable order bump</Label>
              </div>
              {editingFunnel.bump_enabled && (
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Bump Product" field="bump_product_name" />
                  <Field label="Bump Price ID" field="bump_price_id" />
                  <Field label="Bump Price (cents)" field="bump_price_cents" type="number" />
                  <Field label="Bump Description" field="bump_description" />
                </div>
              )}

              <h4 className="font-heading font-bold text-sm border-b pb-1">OTM (One-Time Offer)</h4>
              <div className="grid grid-cols-2 gap-4">
                <Field label="OTM Product" field="otm_product_name" />
                <Field label="OTM Price ID" field="otm_price_id" />
                <Field label="OTM Price (cents)" field="otm_price_cents" type="number" />
                <Field label="Original Price (cents)" field="otm_original_price_cents" type="number" />
              </div>
              <Field label="OTM Description" field="otm_description" textarea />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Countdown Minutes" field="otm_countdown_minutes" type="number" />
                <VideoField label="OTM Video URL" field="otm_video_url" />
              </div>

              <h4 className="font-heading font-bold text-sm border-b pb-1">Downsell</h4>
              <div className="flex items-center gap-2 mb-2">
                <Switch
                  checked={editingFunnel.downsell_enabled}
                  onCheckedChange={(v) => setEditingFunnel((prev) => ({ ...prev, downsell_enabled: v }))}
                />
                <Label className="text-xs">Enable downsell product</Label>
              </div>
              {editingFunnel.downsell_enabled && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Downsell Product" field="downsell_product_name" />
                    <Field label="Downsell Price ID" field="downsell_price_id" />
                    <Field label="Downsell Price (cents)" field="downsell_price_cents" type="number" />
                    <Field label="Downsell Description" field="downsell_description" />
                  </div>
                  <VideoField label="Downsell Video URL" field="downsell_video_url" />
                </>
              )}

              <h4 className="font-heading font-bold text-sm border-b pb-1">High-Ticket CTA</h4>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Calendly URL" field="calendly_url" />
                <Field label="CTA Button Text" field="calendly_cta_text" />
              </div>
              <Field label="High-Ticket Pitch" field="high_ticket_pitch" textarea />
              <VideoField label="High-Ticket Video URL" field="high_ticket_video_url" />

              <h4 className="font-heading font-bold text-sm border-b pb-1">Thank You Page</h4>
              <Field label="Headline" field="thank_you_headline" />
              <Field label="Message" field="thank_you_message" textarea />
              <Field label="Delivery URL" field="delivery_url" />

              <h4 className="font-heading font-bold text-sm border-b pb-1">Exit Intent</h4>
              <div className="flex items-center gap-2 mb-2">
                <Switch
                  checked={editingFunnel.exit_intent_enabled}
                  onCheckedChange={(v) => setEditingFunnel((prev) => ({ ...prev, exit_intent_enabled: v }))}
                />
                <Label className="text-xs">Enable exit-intent popup</Label>
              </div>
              {editingFunnel.exit_intent_enabled && (
                <>
                  <Field label="Exit Intent Headline" field="exit_intent_headline" />
                  <Field label="Exit Intent Offer" field="exit_intent_offer" textarea />
                </>
              )}

              <Button onClick={handleSave} disabled={saving} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                {saving ? "Saving..." : editingFunnel.id ? "Update Funnel" : "Create Funnel"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminFunnels;
