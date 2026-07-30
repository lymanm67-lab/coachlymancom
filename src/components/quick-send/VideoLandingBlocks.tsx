import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Check, CheckCircle2, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { QsvPageConfig } from "./pageConfig";

const leadSchema = z.object({
  name: z.string().trim().max(200).optional(),
  email: z.string().trim().email({ message: "Enter a valid email" }).max(320),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().max(2000).optional(),
});

export function LeadForm({
  videoId,
  cfg,
  viewerToken,
  defaultEmail,
}: {
  videoId: string;
  cfg: NonNullable<QsvPageConfig["leadForm"]>;
  viewerToken: string;
  defaultEmail?: string | null;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState(defaultEmail ?? "");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    const parsed = leadSchema.safeParse({ name, email, phone, message });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your details");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("quick_send_leads").insert({
      video_id: videoId,
      name: parsed.data.name || null,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      message: parsed.data.message || null,
      viewer_token: viewerToken,
    });
    setSaving(false);
    if (error) {
      toast.error("Could not send that. Please try again.");
      return;
    }
    setDone(true);
  };

  if (done) {
    return (
      <div className="rounded-2xl border border-accent/40 bg-accent/5 p-6 text-center">
        <CheckCircle2 className="w-8 h-8 mx-auto text-accent mb-2" />
        <p className="font-semibold">Got it, thank you.</p>
        <p className="text-sm text-muted-foreground mt-1">You will hear back shortly.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-6 space-y-4">
      <div>
        <h2 className="font-heading text-xl font-bold">{cfg.heading || "Want the details?"}</h2>
        {cfg.subtext && <p className="text-sm text-muted-foreground mt-1">{cfg.subtext}</p>}
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <Label htmlFor="qsv-name">Name</Label>
          <Input id="qsv-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={200} />
        </div>
        <div>
          <Label htmlFor="qsv-email">Email</Label>
          <Input id="qsv-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={320} />
        </div>
        {cfg.askPhone && (
          <div>
            <Label htmlFor="qsv-phone">Phone</Label>
            <Input id="qsv-phone" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={40} />
          </div>
        )}
      </div>
      {cfg.askMessage && (
        <div>
          <Label htmlFor="qsv-message">Anything I should know?</Label>
          <Textarea id="qsv-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={2000} />
        </div>
      )}
      <Button onClick={submit} disabled={saving} className="w-full sm:w-auto">
        {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        {cfg.buttonLabel || "Send it to me"}
      </Button>
    </div>
  );
}

export function VideoLandingBlocks({
  cfg,
  videoId,
  viewerToken,
  recipientEmail,
  onCtaClick,
}: {
  cfg: QsvPageConfig;
  videoId: string;
  viewerToken: string;
  recipientEmail?: string | null;
  onCtaClick: () => void;
}) {
  const hasBullets = (cfg.bullets?.length ?? 0) > 0;
  const hasCtas = (cfg.ctas?.length ?? 0) > 0;
  const hasAttachments = (cfg.attachments?.length ?? 0) > 0;

  return (
    <div className="space-y-10">
      {(cfg.subheadline || hasBullets) && (
        <section className="space-y-4">
          {cfg.subheadline && (
            <p className="text-lg text-foreground/90 leading-relaxed">{cfg.subheadline}</p>
          )}
          {hasBullets && (
            <ul className="grid sm:grid-cols-2 gap-3">
              {cfg.bullets!.map((b, i) => (
                <li key={i} className="flex gap-3 items-start rounded-xl border border-border bg-card/40 p-4">
                  <Check className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <span className="text-sm leading-relaxed text-foreground/90">{b}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {hasCtas && (
        <section className="flex flex-wrap gap-3 justify-center">
          {cfg.ctas!.map((c, i) => (
            <Button
              key={i}
              asChild
              size="lg"
              variant={c.style === "secondary" ? "outline" : "default"}
              className={c.style === "secondary" ? "" : "bg-accent hover:bg-accent/90 text-accent-foreground"}
            >
              <a
                href={c.url}
                target={c.url.startsWith("http") ? "_blank" : "_self"}
                rel="noreferrer"
                onClick={onCtaClick}
              >
                {c.label}
              </a>
            </Button>
          ))}
        </section>
      )}

      {hasAttachments && (
        <section className="space-y-2">
          <h2 className="font-heading text-lg font-bold">Resources mentioned</h2>
          <div className="grid sm:grid-cols-2 gap-2">
            {cfg.attachments!.map((a, i) => (
              <a
                key={i}
                href={a.url}
                target="_blank"
                rel="noreferrer"
                onClick={onCtaClick}
                className="flex items-center gap-2 rounded-lg border border-border p-3 text-sm hover:border-accent transition-colors"
              >
                <Download className="w-4 h-4 text-accent shrink-0" />
                <span className="truncate">{a.label}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {cfg.bookingEmbedUrl && (
        <section className="space-y-3">
          <h2 className="font-heading text-xl font-bold text-center">
            {cfg.bookingHeading || "Grab a time that works for you"}
          </h2>
          <div className="rounded-2xl overflow-hidden border border-border bg-card">
            <iframe
              src={cfg.bookingEmbedUrl}
              title="Booking calendar"
              className="w-full h-[680px]"
              loading="lazy"
            />
          </div>
        </section>
      )}

      {cfg.leadForm?.enabled && (
        <LeadForm videoId={videoId} cfg={cfg.leadForm} viewerToken={viewerToken} defaultEmail={recipientEmail} />
      )}

      {cfg.closingNote && (
        <p className="text-center text-sm text-muted-foreground italic">{cfg.closingNote}</p>
      )}
    </div>
  );
}

export default VideoLandingBlocks;
