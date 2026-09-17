import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Music, Plus, Trash2, Upload, Megaphone, Captions, Scissors, Mic2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import VoiceAdsPanel from "@/components/podcastos/VoiceAdsPanel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { formatTime, type PosSegment } from "@/lib/podcastos";
import { suggestColdOpenCuts, type ColdOpenSuggestion } from "@/lib/posColdOpen";
import ColdCutPlayer from "@/components/podcastos/ColdCutPlayer";
import { Switch } from "@/components/ui/switch";
import {
  useDeleteShowAsset,
  usePosShowAssets,
  useSaveShowFlow,
  useUploadShowAsset,
  type PosAdBreak,
  type PosAssetKind,
  type PosLowerThird,
  type PosShowFlow,
} from "@/hooks/usePosShowFlow";
import { DEFAULT_ACCENT, LowerThirdDesigner } from "@/components/podcastos/LowerThirdTemplates";

const KIND_COPY: Record<PosAssetKind, { label: string; hint: string }> = {
  intro: { label: "Intro music", hint: "Plays before the first word of the episode." },
  outro: { label: "Outro music", hint: "Plays after the last word, under your call to action." },
  commercial: { label: "Commercials", hint: "Sponsor reads or ads you drop between segments." },
  stinger: { label: "Stingers", hint: "Short transition sounds between segments." },
};

const TRANSITIONS = [
  { value: "crossfade", label: "Crossfade" },
  { value: "fade", label: "Fade through silence" },
  { value: "cut", label: "Hard cut" },
  { value: "stinger", label: "Stinger sound" },
];

const LOWER_THIRD_TRANSITIONS = [
  { value: "fade", label: "Fade" },
  { value: "slide", label: "Slide in" },
  { value: "wipe", label: "Wipe" },
  { value: "cut", label: "Cut" },
];

const LOUDNESS_TARGETS = [
  { value: -16, label: "-16 LUFS (podcast standard)" },
  { value: -14, label: "-14 LUFS (Spotify and YouTube)" },
  { value: -19, label: "-19 LUFS (quiet spoken word)" },
];

type MusicPresetValues = Pick<
  PosShowFlow,
  | "transition_style"
  | "transition_seconds"
  | "music_duck_db"
  | "music_fade_seconds"
  | "intro_overlap_seconds"
  | "outro_overlap_seconds"
>;

const MUSIC_PRESETS: { id: string; label: string; hint: string; values: MusicPresetValues }[] = [
  {
    id: "subtle",
    label: "Subtle Blend",
    hint: "long fades, music rides softly under the first and last words",
    values: {
      transition_style: "crossfade" as PosShowFlow["transition_style"],
      transition_seconds: 2,
      music_duck_db: -20,
      music_fade_seconds: 3,
      intro_overlap_seconds: 6,
      outro_overlap_seconds: 8,
    },
  },
  {
    id: "hard",
    label: "Hard Cut",
    hint: "no overlap, music stops before speech starts",
    values: {
      transition_style: "cut" as PosShowFlow["transition_style"],
      transition_seconds: 0,
      music_duck_db: -6,
      music_fade_seconds: 0.2,
      intro_overlap_seconds: 0,
      outro_overlap_seconds: 0,
    },
  },
  {
    id: "radio",
    label: "Radio Ramp",
    hint: "punchy short fades with a quick duck, broadcast feel",
    values: {
      transition_style: "fade" as PosShowFlow["transition_style"],
      transition_seconds: 1,
      music_duck_db: -14,
      music_fade_seconds: 1.2,
      intro_overlap_seconds: 3,
      outro_overlap_seconds: 4,
    },
  },
];

const isPresetActive = (flow: PosShowFlow, values: MusicPresetValues) =>
  (Object.keys(values) as (keyof MusicPresetValues)[]).every((k) => flow[k] === values[k]);

interface Props {
  projectId: string;
  brandId?: string | null;
  guestName?: string | null;
  guestTitle?: string | null;
  guestOrg?: string | null;
  segments: PosSegment[];
  flow: PosShowFlow;
  /** Signed URL for episode media, used to audition cold cuts. */
  mediaUrl?: string | null;
}

/** Intro/outro music, lower thirds, transitions, and ad breaks for one episode. */
export default function ShowFlowPanel({
  projectId,
  brandId,
  guestName,
  guestTitle,
  guestOrg,
  segments,
  flow,
  mediaUrl,
}: Props) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: assets = [], isLoading } = usePosShowAssets();
  const upload = useUploadShowAsset();
  const remove = useDeleteShowAsset();
  const save = useSaveShowFlow(projectId);

  const [uploadingKind, setUploadingKind] = useState<PosAssetKind | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const [creatingOpeningCue, setCreatingOpeningCue] = useState(false);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});

  const [draft, setDraft] = useState<PosShowFlow>(flow);
  useEffect(() => setDraft(flow), [flow]);

  const byKind = (kind: PosAssetKind) => assets.filter((a) => a.kind === kind);
  const commercials = useMemo(() => byKind("commercial"), [assets]);

  const boundaries = useMemo(
    () =>
      segments
        .filter((s) => !s.removed)
        .map((s) => Number(s.end_time))
        .filter((n) => Number.isFinite(n)),
    [segments],
  );

  const patch = (next: Partial<PosShowFlow>) => {
    const merged = { ...draft, ...next };
    setDraft(merged);
    save.mutate(next, {
      onError: (e) => toast({ title: "Could not save", description: (e as Error).message, variant: "destructive" }),
    });
  };

  // Cold open cuts: stored in cold_open_clips, with the legacy single start/end kept in sync.
  const coldClips = useMemo(() => {
    if (draft.cold_open_clips?.length) return draft.cold_open_clips;
    if (Number(draft.cold_open_end) > Number(draft.cold_open_start))
      return [{ start: Number(draft.cold_open_start), end: Number(draft.cold_open_end) }];
    return [] as { start: number; end: number }[];
  }, [draft.cold_open_clips, draft.cold_open_start, draft.cold_open_end]);

  const coldTotal = coldClips.reduce((sum, c) => sum + Math.max(0, c.end - c.start), 0);

  const commitColdClips = (next: { start: number; end: number }[], persist: boolean) => {
    const payload: Partial<PosShowFlow> = {
      cold_open_clips: next,
      cold_open_start: next[0]?.start ?? 0,
      cold_open_end: next[0]?.end ?? 0,
    };
    if (persist) patch(payload);
    else setDraft({ ...draft, ...payload });
  };

  const setColdClip = (index: number, values: Partial<{ start: number; end: number }>, persist: boolean) => {
    const next = coldClips.map((c, i) => (i === index ? { ...c, ...values } : c));
    commitColdClips(next, persist);
  };

  const addColdClip = () => {
    if (coldClips.length >= 3) return;
    const last = coldClips[coldClips.length - 1];
    const start = last ? Math.max(0, last.end + 30) : 0;
    commitColdClips([...coldClips, { start, end: start + 25 }], true);
  };

  const removeColdClip = (index: number) => {
    commitColdClips(coldClips.filter((_, i) => i !== index), true);
  };

  // Auto pick cold open cuts from the transcript, then wait for approval before saving.
  const [suggested, setSuggested] = useState<ColdOpenSuggestion[] | null>(null);
  const [hookCount, setHookCount] = useState(3);
  const [hookRange, setHookRange] = useState<[number, number]>([15, 40]);
  const [hookKeywords, setHookKeywords] = useState("");
  const [autoApprove, setAutoApprove] = useState(
    () => localStorage.getItem("pos-cold-open-auto-approve") === "1",
  );
  const [editingCold, setEditingCold] = useState(false);

  useEffect(() => {
    localStorage.setItem("pos-cold-open-auto-approve", autoApprove ? "1" : "0");
  }, [autoApprove]);

  const saveColdClips = (clips: { start: number; end: number }[]) => {
    commitColdClips(
      clips.map((c) => ({ start: Number(c.start.toFixed(1)), end: Number(c.end.toFixed(1)) })),
      true,
    );
    if (!draft.cold_open_enabled) patch({ cold_open_enabled: true });
  };

  const runSuggest = (regenerate = false) => {
    const picks = suggestColdOpenCuts(segments, {
      count: hookCount,
      minLen: hookRange[0],
      maxLen: hookRange[1],
      keywords: hookKeywords.split(",").filter(Boolean),
      exclude: regenerate ? (suggested ?? []).map((s) => ({ start: s.start, end: s.end })) : [],
    });
    if (!picks.length) {
      toast({
        title: regenerate ? "No other cuts found" : "No cuts found",
        description: regenerate
          ? "Widen the hook length or clear the keywords, then try again."
          : "Transcribe the episode first, then try again.",
        variant: "destructive",
      });
      return;
    }
    if (autoApprove) {
      saveColdClips(picks);
      setSuggested(null);
      toast({ title: "Cold open cuts saved", description: "Auto approve is on." });
      return;
    }
    setSuggested(picks);
  };

  const approveSuggested = () => {
    if (!suggested?.length) return;
    saveColdClips(suggested);
    setSuggested(null);
    toast({ title: "Cold open cuts approved", description: "Saved to this episode." });
  };

  const quitEditing = () => {
    setSuggested(null);
    setEditingCold(false);
    setDraft(flow);
  };

  const pickFile = async (kind: PosAssetKind, file: File | null) => {
    if (!file) return;
    setUploadingKind(kind);
    setUploadPct(0);
    try {
      const asset = await upload.mutateAsync({
        file,
        kind,
        brandId,
        onProgress: (f) => setUploadPct(Math.round(f * 100)),
      });
      if (kind === "intro") patch({ intro_asset_id: asset.id });
      if (kind === "outro") patch({ outro_asset_id: asset.id });
      toast({ title: `${KIND_COPY[kind].label} uploaded` });
    } catch (e) {
      toast({ title: "Upload failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setUploadingKind(null);
    }
  };

  const createOpeningCue = async () => {
    setCreatingOpeningCue(true);
    try {
      const { data, error } = await supabase.functions.invoke("podcastos-voice-ad", {
        body: {
          script: "Today on the podcast.",
          name: "Today on the podcast",
          purpose: "opening_highlights",
          brand_id: brandId ?? null,
        },
      });
      if (error) throw error;
      const assetId = (data as { asset?: { id?: string } })?.asset?.id;
      if (!assetId) throw new Error("The voiceover was created without an audio file.");
      patch({
        highlight_voiceover_asset_id: assetId,
        highlight_voiceover_gap_seconds: 2,
        intro_to_episode_gap_seconds: 2,
        intro_overlap_seconds: 0,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["pos-show-assets"] }),
        queryClient.invalidateQueries({ queryKey: ["pos-showflow-preview", projectId] }),
      ]);
      toast({ title: "Opening voiceover ready", description: "Two-second pauses are locked into the opening sequence." });
    } catch (e) {
      toast({ title: "Could not create voiceover", description: (e as Error).message, variant: "destructive" });
    } finally {
      setCreatingOpeningCue(false);
    }
  };

  const addLowerThird = (role: "host" | "guest") => {
    const next: PosLowerThird = {
      id: crypto.randomUUID(),
      role,
      name: role === "guest" ? guestName ?? "" : draft.host_name ?? "Dr. Lyman Montgomery",
      subtitle: role === "guest" ? [guestTitle, guestOrg].filter(Boolean).join(", ") : "Host",
      start: role === "host" ? 5 : 20,
      duration: 6,
      transition: "fade",
      template: role === "guest" ? "glass" : "bar",
      accent: DEFAULT_ACCENT[role],
    };
    patch({ lower_thirds: [...draft.lower_thirds, next] });
  };

  const updateLowerThird = (id: string, changes: Partial<PosLowerThird>) =>
    patch({ lower_thirds: draft.lower_thirds.map((l) => (l.id === id ? { ...l, ...changes } : l)) });

  const addAdBreak = () => {
    if (!commercials.length) {
      toast({ title: "Upload a commercial first", variant: "destructive" });
      return;
    }
    const mid = boundaries.length ? boundaries[Math.floor(boundaries.length / 2)] : 0;
    const next: PosAdBreak = {
      id: crypto.randomUUID(),
      asset_id: commercials[0].id,
      at_seconds: mid,
      label: "Mid-roll",
    };
    patch({ ad_breaks: [...draft.ad_breaks, next].sort((a, b) => a.at_seconds - b.at_seconds) });
  };

  const updateAdBreak = (id: string, changes: Partial<PosAdBreak>) =>
    patch({
      ad_breaks: draft.ad_breaks
        .map((a) => (a.id === id ? { ...a, ...changes } : a))
        .sort((a, b) => a.at_seconds - b.at_seconds),
    });

  const uploadRow = (kind: PosAssetKind) => (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{KIND_COPY[kind].label}</p>
          <p className="text-xs text-muted-foreground">{KIND_COPY[kind].hint}</p>
        </div>
        <Button
          size="sm"
          variant="outline"
          disabled={uploadingKind !== null}
          onClick={() => inputs.current[kind]?.click()}
        >
          {uploadingKind === kind ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {uploadPct}%
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" /> Upload
            </>
          )}
        </Button>
        <input
          ref={(el) => {
            inputs.current[kind] = el;
          }}
          type="file"
          accept="audio/*,video/*"
          className="hidden"
          onChange={(e) => {
            pickFile(kind, e.target.files?.[0] ?? null);
            e.currentTarget.value = "";
          }}
        />
      </div>

      {byKind(kind).length ? (
        <ul className="space-y-2">
          {byKind(kind).map((a) => {
            const selected =
              (kind === "intro" && draft.intro_asset_id === a.id) ||
              (kind === "outro" && draft.outro_asset_id === a.id);
            return (
              <li key={a.id} className="flex items-center justify-between gap-2 rounded-md bg-muted/40 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm">{a.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.duration ? formatTime(Number(a.duration)) : "Length unknown"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {(kind === "intro" || kind === "outro") &&
                    (selected ? (
                      <Badge>Using</Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          patch(kind === "intro" ? { intro_asset_id: a.id } : { outro_asset_id: a.id })
                        }
                      >
                        Use
                      </Button>
                    ))}
                  <Button size="icon" variant="ghost" onClick={() => remove.mutate(a)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-muted-foreground">Nothing uploaded yet.</p>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <VoiceAdsPanel brandId={brandId} />

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Music className="h-4 w-4 text-primary" /> Music and sound library
          </CardTitle>
          <CardDescription>
            Uploads are reused on every episode, so you only load your theme music once.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading your library.</p>
          ) : (
            <>
              {uploadRow("intro")}
              {uploadRow("outro")}
              {uploadRow("commercial")}
              {uploadRow("stinger")}
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Transitions and music levels</CardTitle>
          <CardDescription>
            Applied where music meets speech and at every ad break. These settings, and the intro and outro tracks you
            mark as Using, are saved for this episode only.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-3">
          <div className="space-y-2 md:col-span-3">
            <Label>Quick presets</Label>
            <div className="flex flex-wrap gap-2">
              {MUSIC_PRESETS.map((p) => {
                const active = isPresetActive(draft, p.values);
                return (
                  <Button
                    key={p.id}
                    size="sm"
                    variant={active ? "default" : "outline"}
                    onClick={() => {
                      patch(p.values);
                      toast({ title: `${p.label} applied` });
                    }}
                  >
                    {p.label}
                  </Button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              {MUSIC_PRESETS.map((p) => `${p.label}: ${p.hint}`).join(" · ")}
            </p>
          </div>

          <div className="space-y-2">
            <Label>Transition style</Label>
            <Select value={draft.transition_style} onValueChange={(v) => patch({ transition_style: v as never })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TRANSITIONS.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Transition length: {draft.transition_seconds.toFixed(1)}s</Label>
            <Slider
              min={0}
              max={4}
              step={0.1}
              value={[draft.transition_seconds]}
              onValueChange={([v]) => setDraft({ ...draft, transition_seconds: v })}
              onValueCommit={([v]) => patch({ transition_seconds: v })}
            />
          </div>
          <div className="space-y-2">
            <Label>Music under speech: {draft.music_duck_db} dB</Label>
            <Slider
              min={-30}
              max={0}
              step={1}
              value={[draft.music_duck_db]}
              onValueChange={([v]) => setDraft({ ...draft, music_duck_db: v })}
              onValueCommit={([v]) => patch({ music_duck_db: v })}
            />
          </div>
          <div className="space-y-2">
            <Label>Music fade in / out: {draft.music_fade_seconds.toFixed(1)}s</Label>
            <Slider
              min={0.2}
              max={6}
              step={0.1}
              value={[draft.music_fade_seconds]}
              onValueChange={([v]) => setDraft({ ...draft, music_fade_seconds: v })}
              onValueCommit={([v]) => patch({ music_fade_seconds: v })}
            />
            <p className="text-xs text-muted-foreground">
              Keeps intro and outro music from starting or stopping abruptly.
            </p>
          </div>
          <div className="space-y-2">
            <Label>Intro rides under first words: {draft.intro_overlap_seconds.toFixed(1)}s</Label>
            <Slider
              min={0}
              max={12}
              step={0.5}
              value={[draft.intro_overlap_seconds]}
              onValueChange={([v]) => setDraft({ ...draft, intro_overlap_seconds: v })}
              onValueCommit={([v]) => patch({ intro_overlap_seconds: v })}
            />
          </div>
          <div className="space-y-2">
            <Label>Outro rises under closing words: {draft.outro_overlap_seconds.toFixed(1)}s</Label>
            <Slider
              min={0}
              max={15}
              step={0.5}
              value={[draft.outro_overlap_seconds]}
              onValueChange={([v]) => setDraft({ ...draft, outro_overlap_seconds: v })}
              onValueCommit={([v]) => patch({ outro_overlap_seconds: v })}
            />
            <p className="text-xs text-muted-foreground">
              Audio masters blend the music bed under speech instead of playing it back to back.
            </p>
          </div>
          <div className="space-y-2 md:col-span-3 rounded-lg border p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label>Match loudness across episodes</Label>
                <p className="text-xs text-muted-foreground">
                  Measures the finished mix and your music beds, then lifts or lowers them to the same broadcast level
                  so no episode plays louder than another.
                </p>
              </div>
              <Button
                size="sm"
                variant={draft.normalize_loudness ? "default" : "outline"}
                onClick={() => patch({ normalize_loudness: !draft.normalize_loudness })}
              >
                {draft.normalize_loudness ? "On" : "Off"}
              </Button>
            </div>
            {draft.normalize_loudness && (
              <div className="grid gap-4 pt-2 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Episode target</Label>
                  <Select
                    value={String(draft.loudness_target_lufs)}
                    onValueChange={(v) => patch({ loudness_target_lufs: Number(v) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LOUDNESS_TARGETS.map((t) => (
                        <SelectItem key={t.value} value={String(t.value)}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Music bed target: {draft.music_target_lufs} LUFS</Label>
                  <Slider
                    min={-30}
                    max={-12}
                    step={1}
                    value={[draft.music_target_lufs]}
                    onValueChange={([v]) => setDraft({ ...draft, music_target_lufs: v })}
                    onValueCommit={([v]) => patch({ music_target_lufs: v })}
                  />
                  <p className="text-xs text-muted-foreground">
                    Keep this a few points below the episode target so theme music never overpowers your voice.
                  </p>
                </div>
              </div>
            )}
          </div>

        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Scissors className="h-4 w-4 text-primary" /> Cold open and intro sting
          </CardTitle>
          <CardDescription>
            Lead with your strongest clip, then a short music sting, so listeners are hooked in the first ten seconds.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="rounded-lg border p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Label>Highlights announcer</Label>
                <p className="text-xs text-muted-foreground">
                  Female voice: “Today on the podcast.” Then two seconds before the highlights.
                </p>
              </div>
              <Button size="sm" onClick={createOpeningCue} disabled={creatingOpeningCue}>
                {creatingOpeningCue ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mic2 className="mr-2 h-4 w-4" />}
                {draft.highlight_voiceover_asset_id ? "Refresh voiceover" : "Create voiceover"}
              </Button>
            </div>
            {draft.highlight_voiceover_asset_id && (
              <Badge variant="secondary">Voiceover on · 2s pause · highlights · intro · 2s pause · episode</Badge>
            )}
          </div>

          <div className="rounded-lg border p-4 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label>Cold open cuts</Label>
                <p className="text-xs text-muted-foreground">
                  Up to three clips play back to back before the intro music, then the show starts from the top.
                </p>
              </div>
              <Button
                size="sm"
                variant={draft.cold_open_enabled ? "default" : "outline"}
                onClick={() => patch({ cold_open_enabled: !draft.cold_open_enabled })}
              >
                {draft.cold_open_enabled ? "On" : "Off"}
              </Button>
            </div>

            <div className="rounded-md border border-dashed p-3 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm" variant="secondary" onClick={() => runSuggest(false)}>
                  Auto pick {hookCount} {hookCount === 1 ? "cut" : "cuts"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setEditingCold((v) => !v)}>
                  {editingCold ? "Hide hook controls" : "Hook controls"}
                </Button>
                <div className="flex items-center gap-2">
                  <Switch id="cold-auto-approve" checked={autoApprove} onCheckedChange={setAutoApprove} />
                  <Label htmlFor="cold-auto-approve" className="text-xs">
                    Auto approve
                  </Label>
                </div>
                {(editingCold || suggested) && (
                  <Button size="sm" variant="ghost" onClick={quitEditing}>
                    Quit editing
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Scans the transcript for the strongest hooks and spreads them across the episode. With auto approve off,
                nothing saves until you approve.
              </p>

              {editingCold && (
                <div className="grid gap-3 md:grid-cols-3 rounded border p-3">
                  <div className="space-y-2">
                    <Label className="text-xs">How many hooks</Label>
                    <Select value={String(hookCount)} onValueChange={(v) => setHookCount(Number(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3].map((n) => (
                          <SelectItem key={n} value={String(n)}>
                            {n} {n === 1 ? "cut" : "cuts"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">
                      Hook length: {hookRange[0]}s to {hookRange[1]}s
                    </Label>
                    <Slider
                      min={8}
                      max={60}
                      step={1}
                      value={hookRange}
                      onValueChange={(v) => setHookRange([v[0], v[1] ?? v[0] + 10])}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Must-have words (comma separated)</Label>
                    <Input
                      placeholder="burnout, clarity, profit"
                      value={hookKeywords}
                      onChange={(e) => setHookKeywords(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {suggested && (
                <div className="space-y-2">
                  {suggested.map((s, i) => (
                    <div key={i} className="rounded border p-2 text-xs space-y-2">
                      <div className="font-medium">
                        Suggested cut {i + 1} · {formatTime(s.start)} to {formatTime(s.end)} (
                        {(s.end - s.start).toFixed(1)}s)
                      </div>
                      <p className="text-muted-foreground line-clamp-3">{s.text || "No transcript text"}</p>
                      <ColdCutPlayer mediaUrl={mediaUrl} start={s.start} end={s.end} label={`Suggested ${i + 1}`} />
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={approveSuggested}>
                      Approve and save
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => runSuggest(true)}>
                      Regenerate
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setSuggested(null)}>
                      Discard
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {draft.cold_open_enabled && (
              <div className="space-y-4">
                {coldClips.map((clip, index) => (
                  <div key={index} className="rounded-md border p-3 space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                        Cut {index + 1} · {Math.max(0, clip.end - clip.start).toFixed(1)}s
                      </Label>
                      <Button size="sm" variant="ghost" onClick={() => removeColdClip(index)}>
                        Remove
                      </Button>
                    </div>
                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="space-y-2">
                        <Label>Start (seconds)</Label>
                        <Input
                          type="number"
                          min={0}
                          step={0.5}
                          value={clip.start}
                          onChange={(e) => setColdClip(index, { start: Number(e.target.value) }, false)}
                          onBlur={(e) => setColdClip(index, { start: Math.max(0, Number(e.target.value) || 0) }, true)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>End (seconds)</Label>
                        <Input
                          type="number"
                          min={0}
                          step={0.5}
                          value={clip.end}
                          onChange={(e) => setColdClip(index, { end: Number(e.target.value) }, false)}
                          onBlur={(e) => setColdClip(index, { end: Math.max(0, Number(e.target.value) || 0) }, true)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Or pick a segment</Label>
                        <Select
                          value=""
                          onValueChange={(v) => {
                            const seg = segments.find((s) => s.id === v);
                            if (!seg) return;
                            setColdClip(index, { start: Number(seg.start_time), end: Number(seg.end_time) }, true);
                            toast({ title: `Cut ${index + 1} set from segment` });
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a spoken segment" />
                          </SelectTrigger>
                          <SelectContent>
                            {segments
                              .filter((s) => !s.removed)
                              .slice(0, 60)
                              .map((s) => (
                                <SelectItem key={s.id} value={s.id}>
                                  {formatTime(Number(s.start_time))} · {(s.text ?? "").slice(0, 60) || "Segment"}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <ColdCutPlayer
                      mediaUrl={mediaUrl}
                      start={Number(clip.start) || 0}
                      end={Number(clip.end) || 0}
                      label={`Cut ${index + 1}`}
                    />
                  </div>
                ))}

                <div className="flex flex-wrap items-center gap-3">
                  <Button size="sm" variant="outline" onClick={addColdClip} disabled={coldClips.length >= 3}>
                    Add cut ({coldClips.length}/3)
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Total cold open: {coldTotal.toFixed(1)}s. Aim for 15 to 45 seconds per cut. Three cuts suit episodes
                    over 60 minutes.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Pause between cuts and before music: {draft.cold_open_gap_seconds.toFixed(1)}s</Label>
                  <Slider
                    min={0}
                    max={3}
                    step={0.1}
                    value={[draft.cold_open_gap_seconds]}
                    onValueChange={([v]) => setDraft({ ...draft, cold_open_gap_seconds: v })}
                    onValueCommit={([v]) => patch({ cold_open_gap_seconds: v })}
                  />
                </div>
              </div>
            )}

          </div>

          <div className="rounded-lg border p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Label>
                  Intro sting length:{" "}
                  {draft.intro_trim_seconds > 0.2 ? `${draft.intro_trim_seconds.toFixed(0)}s` : "full track"}
                </Label>
                <p className="text-xs text-muted-foreground">
                  Trims your theme music at render time. The full track stays in the library for video and trailers.
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                   patch({ intro_trim_seconds: 8, ...MUSIC_PRESETS[2].values, intro_overlap_seconds: 0, intro_to_episode_gap_seconds: 2 });
                  toast({ title: "8 second sting applied", description: "Radio Ramp overlap preset set." });
                }}
              >
                Trim to 8 second sting
              </Button>
            </div>
            <Slider
              min={0}
              max={30}
              step={1}
              value={[draft.intro_trim_seconds]}
              onValueChange={([v]) => setDraft({ ...draft, intro_trim_seconds: v })}
              onValueCommit={([v]) => patch({ intro_trim_seconds: v })}
            />
            <p className="text-xs text-muted-foreground">Set to 0 to play the whole intro track.</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Captions className="h-4 w-4 text-primary" /> Lower thirds
          </CardTitle>
          <CardDescription>Name cards burned into the video export for the host and the guest.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => addLowerThird("host")}>
              <Plus className="mr-2 h-4 w-4" /> Host card
            </Button>
            <Button size="sm" variant="outline" onClick={() => addLowerThird("guest")}>
              <Plus className="mr-2 h-4 w-4" /> Guest card
            </Button>
          </div>

          {draft.lower_thirds.length ? (
            <div className="space-y-3">
              {draft.lower_thirds.map((l) => (
                <div key={l.id} className="space-y-4 rounded-lg border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className="capitalize">
                      {l.role} card
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatTime(l.start)} for {l.duration}s
                    </span>
                  </div>
                  <LowerThirdDesigner card={l} onChange={(changes) => updateLowerThird(l.id, changes)} />
                  <div className="grid gap-3 md:grid-cols-5">
                  <div className="space-y-1">
                    <Label className="text-xs">Name</Label>
                    <Input
                      value={l.name}
                      onChange={(e) => setDraft({ ...draft, lower_thirds: draft.lower_thirds.map((x) => (x.id === l.id ? { ...x, name: e.target.value } : x)) })}
                      onBlur={(e) => updateLowerThird(l.id, { name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Title line</Label>
                    <Input
                      value={l.subtitle}
                      onChange={(e) => setDraft({ ...draft, lower_thirds: draft.lower_thirds.map((x) => (x.id === l.id ? { ...x, subtitle: e.target.value } : x)) })}
                      onBlur={(e) => updateLowerThird(l.id, { subtitle: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Starts at (s)</Label>
                    <Input
                      type="number"
                      min={0}
                      value={l.start}
                      onChange={(e) => updateLowerThird(l.id, { start: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Seconds on screen</Label>
                    <Input
                      type="number"
                      min={1}
                      value={l.duration}
                      onChange={(e) => updateLowerThird(l.id, { duration: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Transition</Label>
                    <div className="flex gap-2">
                      <Select value={l.transition} onValueChange={(v) => updateLowerThird(l.id, { transition: v as never })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LOWER_THIRD_TRANSITIONS.map((t) => (
                            <SelectItem key={t.value} value={t.value}>
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => patch({ lower_thirds: draft.lower_thirds.filter((x) => x.id !== l.id) })}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No name cards yet.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Megaphone className="h-4 w-4 text-primary" /> Ad breaks
          </CardTitle>
          <CardDescription>
            Commercials are stitched in at the segment boundary you choose, with the same transition style.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button size="sm" variant="outline" onClick={addAdBreak}>
            <Plus className="mr-2 h-4 w-4" /> Add ad break
          </Button>

          {draft.ad_breaks.length ? (
            <div className="space-y-3">
              {draft.ad_breaks.map((a) => (
                <div key={a.id} className="grid gap-3 rounded-lg border p-3 md:grid-cols-4">
                  <div className="space-y-1">
                    <Label className="text-xs">Label</Label>
                    <Input
                      value={a.label}
                      onChange={(e) => updateAdBreak(a.id, { label: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Commercial</Label>
                    <Select value={a.asset_id} onValueChange={(v) => updateAdBreak(a.id, { asset_id: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {commercials.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Insert after</Label>
                    <Select
                      value={String(a.at_seconds)}
                      onValueChange={(v) => updateAdBreak(a.id, { at_seconds: Number(v) })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pick a spot" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Start of episode (pre-roll)</SelectItem>
                        {boundaries.map((b, i) => (
                          <SelectItem key={`${b}-${i}`} value={String(b)}>
                            {formatTime(b)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="ghost"
                      onClick={() => patch({ ad_breaks: draft.ad_breaks.filter((x) => x.id !== a.id) })}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No commercials scheduled for this episode.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
