import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Plus, Sparkles, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { emptyPageConfig, parsePageConfig, type QsvPageConfig } from "./pageConfig";

interface Props {
  video: { id: string; slug: string; title: string; cta_url: string; transcript_text: string | null } | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSaved?: () => void;
}

const TEMPLATES: { name: string; apply: (base: QsvPageConfig) => QsvPageConfig }[] = [
  {
    name: "Sales follow-up",
    apply: (b) => ({
      ...b,
      enabled: true,
      eyebrow: "A quick recap",
      headline: "Here is what we covered and what happens next",
      bullets: ["What we discussed", "What I recommend", "What it costs", "How we start"],
      ctas: [{ label: "Book the next call", url: "/book", style: "primary" }],
      leadForm: { ...b.leadForm!, enabled: true, heading: "Questions before we move?" },
    }),
  },
  {
    name: "Cold outreach",
    apply: (b) => ({
      ...b,
      enabled: true,
      eyebrow: "Made this just for you",
      headline: "A 60 second idea for your team",
      bullets: ["The gap I noticed", "How others solved it", "What it would take"],
      ctas: [
        { label: "Grab 15 minutes", url: "/book", style: "primary" },
        { label: "Not now, send me info", url: "#lead", style: "secondary" },
      ],
      leadForm: { ...b.leadForm!, enabled: true, heading: "Prefer email first?" },
    }),
  },
  {
    name: "Onboarding walkthrough",
    apply: (b) => ({
      ...b,
      enabled: true,
      eyebrow: "Welcome aboard",
      headline: "Your setup in three steps",
      bullets: ["Step 1: set up your account", "Step 2: invite your team", "Step 3: run your first report"],
      ctas: [{ label: "Open your dashboard", url: "/erp", style: "primary" }],
      leadForm: { ...b.leadForm!, enabled: false },
    }),
  },
];

interface Lead {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  message: string | null;
  created_at: string;
}

const PageBuilderPanel = ({ video, open, onOpenChange, onSaved }: Props) => {
  const [cfg, setCfg] = useState<QsvPageConfig>({ ...emptyPageConfig });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);

  useEffect(() => {
    if (!open || !video) return;
    setLoading(true);
    supabase
      .from("quick_send_videos")
      .select("page_config")
      .eq("id", video.id)
      .maybeSingle()
      .then(({ data }) => {
        setCfg(parsePageConfig(data?.page_config));
        setLoading(false);
      });
    supabase
      .from("quick_send_leads")
      .select("id, name, email, phone, message, created_at")
      .eq("video_id", video.id)
      .order("created_at", { ascending: false })
      .limit(25)
      .then(({ data }) => setLeads((data ?? []) as Lead[]));
  }, [open, video?.id]);


  const set = <K extends keyof QsvPageConfig>(k: K, v: QsvPageConfig[K]) => setCfg((c) => ({ ...c, [k]: v }));

  const generate = async () => {
    if (!video) return;
    if (!video.transcript_text) {
      toast.error("No transcript yet. Wait for transcription, then generate.");
      return;
    }
    setGenerating(true);
    const { data, error } = await supabase.functions.invoke("qsv-generate-page", {
      body: { video_id: video.id, primary_cta_url: video.cta_url },
    });
    setGenerating(false);
    const err = (data as any)?.error;
    if (error || err) {
      toast.error(err || error?.message || "Generation failed");
      return;
    }
    setCfg(parsePageConfig((data as any).page_config));
    toast.success("Page copy generated. Review and save.");
  };

  const save = async () => {
    if (!video) return;
    setSaving(true);
    const { error } = await supabase
      .from("quick_send_videos")
      .update({ page_config: cfg as any })
      .eq("id", video.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Landing page saved");
      onSaved?.();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Landing page builder
            {video && (
              <a
                href={`/v/${video.slug}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-normal text-muted-foreground hover:text-accent inline-flex items-center gap-1"
              >
                preview <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={generate} disabled={generating}>
                {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                Generate from transcript
              </Button>
              {TEMPLATES.map((t) => (
                <Button key={t.name} size="sm" variant="outline" onClick={() => setCfg((c) => t.apply(c))}>
                  {t.name}
                </Button>
              ))}
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="font-medium text-sm">Show full landing page</p>
                <p className="text-xs text-muted-foreground">Off shows just the video and single CTA.</p>
              </div>
              <Switch checked={!!cfg.enabled} onCheckedChange={(v) => set("enabled", v)} />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <Label>Eyebrow</Label>
                <Input value={cfg.eyebrow ?? ""} onChange={(e) => set("eyebrow", e.target.value)} maxLength={80} />
              </div>
              <div>
                <Label>Headline</Label>
                <Input value={cfg.headline ?? ""} onChange={(e) => set("headline", e.target.value)} maxLength={160} />
              </div>
            </div>
            <div>
              <Label>Subheadline</Label>
              <Textarea value={cfg.subheadline ?? ""} onChange={(e) => set("subheadline", e.target.value)} rows={2} maxLength={600} />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Bullets</Label>
              {(cfg.bullets ?? []).map((b, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    value={b}
                    maxLength={200}
                    onChange={(e) => {
                      const next = [...cfg.bullets!];
                      next[i] = e.target.value;
                      set("bullets", next);
                    }}
                  />
                  <Button size="icon" variant="ghost" onClick={() => set("bullets", cfg.bullets!.filter((_, x) => x !== i))}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button size="sm" variant="outline" onClick={() => set("bullets", [...(cfg.bullets ?? []), ""])}>
                <Plus className="w-4 h-4 mr-1" /> Add bullet
              </Button>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Call to action buttons</Label>
              {(cfg.ctas ?? []).map((c, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    className="flex-1"
                    placeholder="Label"
                    value={c.label}
                    maxLength={60}
                    onChange={(e) => {
                      const next = [...cfg.ctas!];
                      next[i] = { ...c, label: e.target.value };
                      set("ctas", next);
                    }}
                  />
                  <Input
                    className="flex-1"
                    placeholder="/book or https://…"
                    value={c.url}
                    maxLength={500}
                    onChange={(e) => {
                      const next = [...cfg.ctas!];
                      next[i] = { ...c, url: e.target.value };
                      set("ctas", next);
                    }}
                  />
                  <Button size="icon" variant="ghost" onClick={() => set("ctas", cfg.ctas!.filter((_, x) => x !== i))}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button
                size="sm"
                variant="outline"
                onClick={() => set("ctas", [...(cfg.ctas ?? []), { label: "", url: "", style: cfg.ctas?.length ? "secondary" : "primary" }])}
              >
                <Plus className="w-4 h-4 mr-1" /> Add button
              </Button>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Booking embed URL (optional)</Label>
              <Input
                value={cfg.bookingEmbedUrl ?? ""}
                onChange={(e) => set("bookingEmbedUrl", e.target.value)}
                placeholder="https://www.coachlyman.com/book?embed=1"
                maxLength={500}
              />
            </div>

            <div className="space-y-2">
              <Label>Resource links (optional)</Label>
              {(cfg.attachments ?? []).map((a, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    className="flex-1"
                    placeholder="Label"
                    value={a.label}
                    maxLength={120}
                    onChange={(e) => {
                      const next = [...cfg.attachments!];
                      next[i] = { ...a, label: e.target.value };
                      set("attachments", next);
                    }}
                  />
                  <Input
                    className="flex-1"
                    placeholder="https://…"
                    value={a.url}
                    maxLength={500}
                    onChange={(e) => {
                      const next = [...cfg.attachments!];
                      next[i] = { ...a, url: e.target.value };
                      set("attachments", next);
                    }}
                  />
                  <Button size="icon" variant="ghost" onClick={() => set("attachments", cfg.attachments!.filter((_, x) => x !== i))}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <Button size="sm" variant="outline" onClick={() => set("attachments", [...(cfg.attachments ?? []), { label: "", url: "" }])}>
                <Plus className="w-4 h-4 mr-1" /> Add resource
              </Button>
            </div>

            <Separator />

            <div className="space-y-3 rounded-lg border border-border p-3">
              <div className="flex items-center justify-between">
                <Label>Lead capture form</Label>
                <Switch
                  checked={!!cfg.leadForm?.enabled}
                  onCheckedChange={(v) => set("leadForm", { ...cfg.leadForm!, enabled: v })}
                />
              </div>
              {cfg.leadForm?.enabled && (
                <div className="space-y-3">
                  <Input
                    placeholder="Heading"
                    value={cfg.leadForm.heading ?? ""}
                    maxLength={120}
                    onChange={(e) => set("leadForm", { ...cfg.leadForm!, heading: e.target.value })}
                  />
                  <Input
                    placeholder="Subtext"
                    value={cfg.leadForm.subtext ?? ""}
                    maxLength={240}
                    onChange={(e) => set("leadForm", { ...cfg.leadForm!, subtext: e.target.value })}
                  />
                  <Input
                    placeholder="Button label"
                    value={cfg.leadForm.buttonLabel ?? ""}
                    maxLength={60}
                    onChange={(e) => set("leadForm", { ...cfg.leadForm!, buttonLabel: e.target.value })}
                  />
                  <div className="flex gap-6 text-sm">
                    <label className="flex items-center gap-2">
                      <Switch
                        checked={!!cfg.leadForm.askPhone}
                        onCheckedChange={(v) => set("leadForm", { ...cfg.leadForm!, askPhone: v })}
                      />
                      Ask for phone
                    </label>
                    <label className="flex items-center gap-2">
                      <Switch
                        checked={!!cfg.leadForm.askMessage}
                        onCheckedChange={(v) => set("leadForm", { ...cfg.leadForm!, askMessage: v })}
                      />
                      Ask for message
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div>
              <Label>Closing note</Label>
              <Input value={cfg.closingNote ?? ""} onChange={(e) => set("closingNote", e.target.value)} maxLength={240} />
            </div>

            {leads.length > 0 && (
              <div className="rounded-lg border border-border p-3 space-y-2">
                <Label>Captured leads ({leads.length})</Label>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {leads.map((l) => (
                    <div key={l.id} className="text-sm border-b border-border/50 pb-2 last:border-0">
                      <p className="font-medium">
                        {l.name || "Anonymous"} · <span className="text-muted-foreground">{l.email}</span>
                      </p>
                      {l.phone && <p className="text-xs text-muted-foreground">{l.phone}</p>}
                      {l.message && <p className="text-xs text-foreground/80 mt-1">{l.message}</p>}
                      <p className="text-[11px] text-muted-foreground mt-1">{new Date(l.created_at).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}



            <div className="flex gap-2 pt-2">
              <Button onClick={save} disabled={saving}>
                {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Save page
              </Button>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PageBuilderPanel;
