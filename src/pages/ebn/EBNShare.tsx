import EBNSeo from "@/components/ebn/EBNSeo";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { CalendarDays, Camera, CheckCircle2, Newspaper, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_THEME } from "@/lib/ebnLinks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const { GOLD, CARD } = EBN_THEME;
type Kind = "photo" | "event" | "news" | "spotlight";
const KINDS: { key: Kind; label: string; icon: any; hint: string; titleLabel: string }[] = [
  { key: "photo", label: "Photos", icon: Camera, hint: "Share pictures from a Bobcat event.", titleLabel: "What are the photos from?" },
  { key: "event", label: "Event", icon: CalendarDays, hint: "Tell us about an upcoming event for the calendar.", titleLabel: "Event name" },
  { key: "news", label: "News or story", icon: Newspaper, hint: "Share Bobcat news, a milestone or a story.", titleLabel: "Headline" },
  { key: "spotlight", label: "Spotlight nomination", icon: Star, hint: "Nominate a Bobcat for our Member Spotlight.", titleLabel: "Who are you nominating?" },
];

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email").max(255),
  title: z.string().trim().min(2, "Please add a title").max(200),
  description: z.string().trim().max(3000).optional(),
});

async function toDataUrl(file: File, max = 1600): Promise<string> {
  const img = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.85);
}

export default function EBNShare() {
  const [kind, setKind] = useState<Kind>("photo");
  const [f, setF] = useState({ name: "", email: "", title: "", description: "", starts_at: "", location: "", website: "" });
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const meta = KINDS.find((k) => k.key === kind)!;
  const set = (k: keyof typeof f) => (e: any) => setF((x) => ({ ...x, [k]: e.target.value }));

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = schema.safeParse(f);
    if (!p.success) return toast.error(p.error.issues[0].message);
    if (kind === "photo" && !files.length) return toast.error("Please add at least one photo.");
    if (kind === "event" && !f.starts_at) return toast.error("Please add the event date and time.");
    setBusy(true);
    try {
      const images = await Promise.all(files.slice(0, 4).map((x) => toDataUrl(x)));
      const { data, error } = await supabase.functions.invoke("ebn-public-submit", {
        body: { kind, ...p.data, starts_at: f.starts_at || undefined, location: f.location || undefined, website: f.website || undefined, images },
      });
      if (error || data?.error) throw new Error(data?.error || "Something went wrong. Please try again.");
      setDone(true);
    } catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  };

  return (
    <EBNShell title="Share with the Hub">
      <EBNSeo page="share" />
      <div className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-3xl font-bold">Share with the Akron-Canton Alumni Bulletin</h1>
        <p className="mt-2 opacity-80">Anyone can send photos, events, news or a Spotlight nomination. Our team reviews every post before it goes on the website.</p>
        {done ? (
          <div className="mt-8 rounded-2xl p-8 text-center" style={{ background: CARD }}>
            <CheckCircle2 className="mx-auto h-12 w-12" style={{ color: GOLD }} />
            <h2 className="mt-3 text-2xl font-bold">Thank you!</h2>
            <p className="mt-2 opacity-80">We got it. We'll email you once it's reviewed.</p>
            <Button className="mt-5" onClick={() => { setDone(false); setFiles([]); setF((x) => ({ ...x, title: "", description: "", starts_at: "", location: "" })); }}>Send another</Button>
          </div>
        ) : (
          <form onSubmit={send} className="mt-8 space-y-5 rounded-2xl p-6" style={{ background: CARD }}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {KINDS.map(({ key, label, icon: Icon }) => (
                <button type="button" key={key} onClick={() => setKind(key)}
                  className="flex flex-col items-center gap-1 rounded-xl border-2 p-3 text-sm font-semibold transition"
                  style={{ borderColor: kind === key ? GOLD : "transparent", background: "rgba(255,255,255,0.06)" }}>
                  <Icon className="h-5 w-5" style={{ color: GOLD }} />{label}
                </button>
              ))}
            </div>
            <p className="text-sm opacity-80">{meta.hint}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label>Your name</Label><Input className="mt-1 bg-white text-stone-900" value={f.name} onChange={set("name")} maxLength={120} /></div>
              <div><Label>Your email</Label><Input type="email" className="mt-1 bg-white text-stone-900" value={f.email} onChange={set("email")} maxLength={255} /></div>
            </div>
            <div><Label>{meta.titleLabel}</Label><Input className="mt-1 bg-white text-stone-900" value={f.title} onChange={set("title")} maxLength={200} /></div>
            {kind === "event" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label>Date and time</Label><Input type="datetime-local" className="mt-1 bg-white text-stone-900" value={f.starts_at} onChange={set("starts_at")} /></div>
                <div><Label>Location</Label><Input className="mt-1 bg-white text-stone-900" value={f.location} onChange={set("location")} maxLength={200} /></div>
              </div>
            )}
            <div><Label>{kind === "spotlight" ? "Why should we feature them?" : "Details"}</Label>
              <Textarea rows={5} className="mt-1 bg-white text-stone-900" value={f.description} onChange={set("description")} maxLength={3000} /></div>
            <div><Label>{kind === "photo" ? "Photos (up to 4)" : "Photo (optional, up to 4)"}</Label>
              <Input type="file" accept="image/jpeg,image/png,image/webp" multiple className="mt-1 bg-white text-stone-900"
                onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 4))} />
              {files.length > 0 && <p className="mt-1 text-xs opacity-70">{files.length} selected</p>}</div>
            <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={f.website} onChange={set("website")} />
            <Button type="submit" disabled={busy} className="w-full">{busy ? "Sending..." : "Send for review"}</Button>
            <p className="text-center text-xs opacity-70">Only send photos you took or have permission to share.</p>
          </form>
        )}
      </div>
    </EBNShell>
  );
}
