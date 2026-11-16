import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import EBNShell from "@/components/ebn/EBNShell";
import { Button } from "@/components/ui/button";
import { EBN_THEME } from "@/lib/ebnLinks";

const { GOLD, CARD } = EBN_THEME;

/** Shrinks a photo to a web-friendly JPEG and returns it as base64. */
async function toJpegBase64(file: File, max = 1600): Promise<string> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.88);
}

// Private upload page linked from the T-BAR headshot request emails (?t=<personal link key>).
export default function EBNHeadshot() {
  const [params] = useSearchParams();
  const token = params.get("t") ?? "";
  const [name, setName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) { setError("This link is missing its personal code. Please use the link from your email."); return; }
    supabase.functions.invoke("ebn-headshots", { body: { action: "info", token } }).then(({ data }) => {
      if (data?.ok) { setName(data.name); setDone(!!data.received); } else setError("This link isn't valid. Please use the link from your email, or reply to that email with your photo.");
    });
  }, [token]);

  const pick = async (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError("Please choose a photo file.");
    setError(null);
    try { setPreview(await toJpegBase64(f)); } catch { setError("That photo couldn't be opened. Please try a JPG or PNG."); }
  };

  const send = async () => {
    if (!preview) return;
    setBusy(true);
    const { data } = await supabase.functions.invoke("ebn-headshots", { body: { action: "upload", token, image: preview } });
    setBusy(false);
    if (data?.ok) { setDone(true); setPreview(null); } else setError(data?.error ?? "The upload didn't go through. Please try again.");
  };

  return (
    <EBNShell title="Your T-BAR committee photo">
      <div className="mx-auto max-w-xl rounded-2xl border border-emerald-700 p-6" style={{ backgroundColor: CARD }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>T-BAR 2028 Committee</p>
        <h1 className="mt-1 text-2xl font-extrabold">{name ? `Thanks, ${name}` : "Your committee photo"}</h1>
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-950/60 p-3 text-sm text-red-100">{error}</p>}
        {name && done && !preview && (
          <div className="mt-4 flex items-start gap-3 text-emerald-100">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" style={{ color: GOLD }} />
            <p>We have your photo. It will appear on the T-BAR page once it is reviewed. You can send a different one below if you like.</p>
          </div>
        )}
        {name && (
          <>
            <p className="mt-4 text-emerald-100">Choose a clear photo of your face and shoulders, facing the camera, in good light. A phone photo is fine.</p>
            <label htmlFor="headshot-file" className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-500 p-6 text-emerald-100 hover:bg-emerald-900/30">
              <Upload className="h-5 w-5" /> {preview ? "Choose a different photo" : "Choose a photo"}
            </label>
            <input id="headshot-file" type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
            {preview && (
              <div className="mt-4 text-center">
                <img src={preview} alt="Your photo preview" className="mx-auto h-48 w-48 rounded-full object-cover object-top ring-2" style={{ ["--tw-ring-color" as string]: GOLD }} />
                <Button className="mt-4" onClick={send} disabled={busy}>{busy ? "Sending..." : "Send my photo"}</Button>
              </div>
            )}
            <p className="mt-6 text-sm text-emerald-300">Prefer email? Reply to the email we sent you with your photo attached.</p>
          </>
        )}
      </div>
    </EBNShell>
  );
}
