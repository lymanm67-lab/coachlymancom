import { useState } from "react";
import { z } from "zod";
import { Download, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import guideAsset from "@/assets/i-cant-to-i-will-six-chapter-guide.pdf.asset.json";

const GUIDE_FILENAME = "From_I_CANT_to_I_WILL_Six_Chapter_Guide.pdf";

export const freeGuideSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100, "Name must be under 100 characters"),
  email: z.string().trim().email("Please enter a valid email").max(255, "Email must be under 255 characters"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone must be under 30 characters")
    .refine((v) => v === "" || /^[+()\d\s.-]{7,30}$/.test(v), "Please enter a valid phone number")
    .optional(),
});

function triggerDownload(url: string, fileName: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

type FreeGuideDialogProps = {
  triggerClassName?: string;
  /** Custom trigger element (rendered via asChild). */
  trigger?: React.ReactNode;
  title?: string;
  description?: string;
  submitLabel?: string;
  fileUrl?: string;
  fileName?: string;
  /** For files built in the browser: called after details are saved instead of downloading fileUrl. */
  onUnlocked?: () => void;
};

/** Every free download on the site goes through this form: name and email required, phone optional. */
export default function FreeGuideDialog({
  triggerClassName,
  trigger,
  title = "Get the free Six-Chapter Guide",
  description = "From I CAN'T to I WILL™. Tell us where to reach you and your download starts right away.",
  submitLabel = "Send me the guide",
  fileUrl = guideAsset.url,
  fileName = GUIDE_FILENAME,
  onUnlocked,
}: FreeGuideDialogProps) {
  const deliver = () => (onUnlocked ? onUnlocked() : triggerDownload(fileUrl, fileName));
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    const parsed = freeGuideSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.issues.forEach((i) => (next[String(i.path[0])] = i.message));
      setErrors(next);
      return;
    }
    setErrors({});
    setSaving(true);
    const { error } = await supabase.from("ebook_downloads").insert({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone ? parsed.data.phone : null,
      source_page: window.location.pathname,
    });
    setSaving(false);
    if (error) {
      setSubmitError("Something went wrong saving your details. Please try again.");
      return;
    }
    setDone(true);
    deliver();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setSubmitError("");
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
        <button
          type="button"
          className={
            triggerClassName ??
            "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm font-body btn-premium justify-center"
          }
        >
          Download Free eBook
          <Download className="w-4 h-4" />
        </button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading">{title}</DialogTitle>
          <DialogDescription className="font-body">
            {description}
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="space-y-4 font-body">
            <p className="text-foreground">
              Thank you, {form.name.trim().split(" ")[0]}! Your download is starting now.
            </p>
            <a
              href={onUnlocked ? undefined : fileUrl}
              download={onUnlocked ? undefined : fileName}
              onClick={onUnlocked ? (e) => { e.preventDefault(); onUnlocked(); } : undefined}
              role="button"
              className="inline-flex w-full items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm btn-premium justify-center"
            >
              Download didn't start? Click here
              <Download className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4 font-body" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="guide-name">Name</Label>
              <Input
                id="guide-name"
                autoComplete="name"
                value={form.name}
                maxLength={100}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                aria-invalid={!!errors.name}
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="guide-email">Email</Label>
              <Input
                id="guide-email"
                type="email"
                autoComplete="email"
                value={form.email}
                maxLength={255}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                aria-invalid={!!errors.email}
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="guide-phone">
                Phone <span className="text-muted-foreground font-normal">(optional)</span>
              </Label>
              <Input
                id="guide-phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                maxLength={30}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                aria-invalid={!!errors.phone}
              />
              {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
            </div>
            {submitError && <p className="text-sm text-destructive">{submitError}</p>}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm btn-premium justify-center disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {saving ? "Saving..." : submitLabel}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
