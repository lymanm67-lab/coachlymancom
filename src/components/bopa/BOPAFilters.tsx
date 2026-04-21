import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PLATFORM_TYPES, STAGES, STAGE_LABELS, type BrandLane } from "./types";

export type BOPAFilterState = {
  q: string;
  platform_type: string;
  stage: string;
  brand_lane_id: string;
  warm: string;
  min_score: number;
  location: string;
};

export const defaultFilters: BOPAFilterState = {
  q: "", platform_type: "all", stage: "all", brand_lane_id: "all", warm: "all", min_score: 0, location: "",
};

export const BOPAFilters = ({ value, onChange, lanes }: {
  value: BOPAFilterState; onChange: (v: BOPAFilterState) => void; lanes: BrandLane[];
}) => {
  const set = (k: keyof BOPAFilterState, v: any) => onChange({ ...value, [k]: v });
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
      <Input placeholder="Search..." value={value.q} onChange={(e) => set("q", e.target.value)} className="col-span-2 lg:col-span-2" />
      <Select value={value.platform_type} onValueChange={(v) => set("platform_type", v)}>
        <SelectTrigger><SelectValue placeholder="Platform" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All platforms</SelectItem>
          {PLATFORM_TYPES.map((p) => <SelectItem key={p} value={p}>{p.replace(/_/g, " ")}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={value.stage} onValueChange={(v) => set("stage", v)}>
        <SelectTrigger><SelectValue placeholder="Stage" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All stages</SelectItem>
          {STAGES.map((s) => <SelectItem key={s} value={s}>{STAGE_LABELS[s]}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={value.brand_lane_id} onValueChange={(v) => set("brand_lane_id", v)}>
        <SelectTrigger><SelectValue placeholder="Brand" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All brands</SelectItem>
          {lanes.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={value.warm} onValueChange={(v) => set("warm", v)}>
        <SelectTrigger><SelectValue placeholder="Warm/Cold" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All leads</SelectItem>
          <SelectItem value="warm">Warm only</SelectItem>
          <SelectItem value="cold">Cold only</SelectItem>
        </SelectContent>
      </Select>
      <Input placeholder="Location" value={value.location} onChange={(e) => set("location", e.target.value)} />
    </div>
  );
};

export const applyFilters = (opps: any[], scores: Record<string, any>, f: BOPAFilterState) => {
  return opps.filter((o) => {
    if (f.q && !`${o.name} ${o.niche ?? ""} ${o.audience_description ?? ""}`.toLowerCase().includes(f.q.toLowerCase())) return false;
    if (f.platform_type !== "all" && o.platform_type !== f.platform_type) return false;
    if (f.stage !== "all" && o.stage !== f.stage) return false;
    if (f.brand_lane_id !== "all" && !(o.brand_lane_ids ?? []).includes(f.brand_lane_id)) return false;
    if (f.warm === "warm" && !o.is_warm) return false;
    if (f.warm === "cold" && o.is_warm) return false;
    if (f.location && !(o.location ?? "").toLowerCase().includes(f.location.toLowerCase())) return false;
    const total = scores[o.id]?.total ?? 0;
    if (total < f.min_score) return false;
    return true;
  });
};
