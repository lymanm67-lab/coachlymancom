import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, CheckCircle2, Sparkles } from "lucide-react";
import bookCover from "@/assets/sacred-not-sinful-book-cover.jpg";

const schema = z.object({
  first_name: z.string().trim().min(1, "Required").max(60),
  last_name: z.string().trim().min(1, "Required").max(60),
  email: z.string().trim().email("Invalid email").max(200),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  chapter: z.string().trim().min(1, "Chapter required").max(120),
  line_name: z.string().trim().max(120).optional().or(z.literal("")),
  crossing_year: z.string().trim().max(10).optional().or(z.literal("")),
  address_line1: z.string().trim().min(1, "Required").max(200),
  address_line2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(1, "Required").max(80),
  state: z.string().trim().min(2, "Required").max(60),
  postal_code: z.string().trim().min(3, "Required").max(20),
  country: z.string().trim().min(2).max(60).default("US"),
  post_url: z.string().trim().max(500).optional().or(z.literal("")),
  post_platform: z.string().trim().optional().or(z.literal("")),
  testimonial: z.string().trim().max(1500).optional().or(z.literal("")),
});

const PLATFORMS = ["Instagram", "Facebook", "LinkedIn", "X / Twitter", "TikTok", "YouTube"];

export default function SigmaNashvilleGiveaway() {
  const [claimed, setClaimed] = useState<number>(0);
  const [loadingCount, setLoadingCount] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ slot: number | null; status: string } | null>(null);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    chapter: "",
    line_name: "",
    crossing_year: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "US",
    post_url: "",
    post_platform: "Instagram",
    testimonial: "",
  });

  const remaining = Math.max(0, 20 - claimed);
  const soldOut = claimed >= 20;

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.rpc("get_sigma_claim_count");
      setClaimed(Number(data ?? 0));
      setLoadingCount(false);
    };
    load();
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check your entries");
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc("claim_sigma_slot", {
        _first_name: parsed.data.first_name,
        _last_name: parsed.data.last_name,
        _email: parsed.data.email,
        _phone: parsed.data.phone || null,
        _chapter: parsed.data.chapter,
        _line_name: parsed.data.line_name || null,
        _crossing_year: parsed.data.crossing_year || null,
        _address_line1: parsed.data.address_line1,
        _address_line2: parsed.data.address_line2 || null,
        _city: parsed.data.city,
        _state: parsed.data.state,
        _postal_code: parsed.data.postal_code,
        _country: parsed.data.country || "US",
        _post_url: parsed.data.post_url || "",
        _post_platform: parsed.data.post_platform || "",
        _ip_address: null,
        _user_agent: navigator.userAgent.slice(0, 300),
        _testimonial: parsed.data.testimonial || null,
      } as any);
      if (error) {
        if (error.message.includes("duplicate_email")) {
          toast.error("This email has already claimed a copy.");
        } else {
          toast.error(error.message || "Submission failed");
        }
        return;
      }
      const row = Array.isArray(data) ? data[0] : data;
      setResult({ slot: row?.slot_number ?? null, status: row?.status ?? "submitted" });
      const { data: countData } = await supabase.rpc("get_sigma_claim_count");
      setClaimed(Number(countData ?? 0));
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    const won = result.slot !== null;
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-950 via-slate-900 to-black text-white flex items-center justify-center px-4 py-16">
        <Helmet>
          <meta name="robots" content="noindex,nofollow" />
          <title>Claim Confirmed — Sigma Nashville Giveaway</title>
        </Helmet>
        <Card className="max-w-lg w-full p-8 bg-white/5 border-white/10 text-center backdrop-blur">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
          {won ? (
            <>
              <h1 className="mt-4 text-3xl font-bold">You're #{result.slot} of 20!</h1>
              <p className="mt-3 text-white/80">
                Your claim is submitted and pending verification of your social post. Once verified, your signed copy of
                <span className="font-semibold"> Sacred Not Sinful</span> ships to the address you provided.
              </p>
            </>
          ) : (
            <>
              <h1 className="mt-4 text-3xl font-bold">You're on the waitlist</h1>
              <p className="mt-3 text-white/80">
                All 20 copies were claimed. If any of the first 20 fail verification, we'll move up the waitlist and email you.
              </p>
            </>
          )}
          <p className="mt-4 text-sm text-white/60">Check the email you submitted for confirmation. Questions? Reply to that email.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-slate-900 to-black text-white">
      <Helmet>
        <meta name="robots" content="noindex,nofollow" />
        <title>Phi Beta Sigma Nashville Giveaway — Sacred Not Sinful</title>
        <meta name="description" content="Private giveaway for Phi Beta Sigma brothers who attended Dr. Lyman Montgomery's Nashville presentation." />
      </Helmet>

      <div className="max-w-5xl mx-auto px-4 py-12 md:py-20">
        <div className="grid md:grid-cols-2 gap-10 items-center mb-10">
          <div>
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40 mb-4">
              <Sparkles className="w-3 h-3 mr-1" /> Blue & White Brothers Only
            </Badge>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
              First 20 Sigmas Get a <span className="text-amber-400">FREE Signed</span> Copy
            </h1>
            <p className="mt-4 text-lg text-white/80">
              For brothers of Phi Beta Sigma who attended my presentation in Nashville. Share what you learned, tag me, and claim your copy of
              <em> Sacred Not Sinful</em>.
            </p>
            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-6xl font-black text-amber-400">{loadingCount ? "…" : remaining}</span>
              <span className="text-white/70">of 20 copies remaining</span>
            </div>
            <div className="mt-4 h-2 w-full bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all"
                style={{ width: `${(claimed / 20) * 100}%` }}
              />
            </div>
          </div>
          <div className="flex justify-center">
            <img src={bookCover} alt="Sacred Not Sinful book cover" className="max-h-96 rounded-lg shadow-2xl" />
          </div>
        </div>

        <Card className="p-6 md:p-8 bg-white/5 border-white/10 backdrop-blur">
          <h2 className="text-2xl font-bold mb-2">How to Qualify</h2>
          <ol className="list-decimal list-inside text-white/80 space-y-1 mb-6">
            <li>Post on social media sharing one thing you learned in Nashville.</li>
            <li>Tag <span className="font-semibold text-amber-300">@focuseddriven_coach</span> and use <span className="font-semibold text-amber-300">#SacredNotSinful</span>.</li>
            <li>Paste the link to your post below along with your mailing info.</li>
            <li>First 20 verified brothers receive a signed copy shipped free (US).</li>
          </ol>

          <form onSubmit={onSubmit} className="grid md:grid-cols-2 gap-4 [&_input]:bg-white [&_input]:text-slate-900 [&_input]:border-white/20 [&_input::placeholder]:text-slate-400" noValidate>
            <Field label="First Name" required><Input value={form.first_name} onChange={set("first_name")} maxLength={60} /></Field>
            <Field label="Last Name" required><Input value={form.last_name} onChange={set("last_name")} maxLength={60} /></Field>
            <Field label="Email" required><Input type="email" value={form.email} onChange={set("email")} maxLength={200} /></Field>
            <Field label="Phone (for shipping updates)"><Input value={form.phone} onChange={set("phone")} maxLength={30} /></Field>
            <Field label="Chapter" required><Input placeholder="e.g. Alpha Kappa Sigma" value={form.chapter} onChange={set("chapter")} /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Line Name"><Input value={form.line_name} onChange={set("line_name")} /></Field>
              <Field label="Crossing Year"><Input placeholder="2015" value={form.crossing_year} onChange={set("crossing_year")} maxLength={10} /></Field>
            </div>

            <div className="md:col-span-2 border-t border-white/10 pt-4">
              <h3 className="font-semibold mb-3">Shipping Address (US)</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Address Line 1" required><Input value={form.address_line1} onChange={set("address_line1")} /></Field>
                <Field label="Address Line 2"><Input value={form.address_line2} onChange={set("address_line2")} /></Field>
                <Field label="City" required><Input value={form.city} onChange={set("city")} /></Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="State" required><Input value={form.state} onChange={set("state")} maxLength={60} /></Field>
                  <Field label="ZIP" required><Input value={form.postal_code} onChange={set("postal_code")} maxLength={20} /></Field>
                </div>
              </div>
            </div>

            <div className="md:col-span-2 border-t border-white/10 pt-4">
              <h3 className="font-semibold mb-3">Your Social Post</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <Field label="Link to your post" required>
                    <Input placeholder="https://…" value={form.post_url} onChange={set("post_url")} />
                  </Field>
                </div>
                <div>
                  <Label className="text-white/80 text-sm">Platform</Label>
                  <select
                    className="mt-2 flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white"
                    value={form.post_platform}
                    onChange={set("post_platform") as any}
                  >
                    {PLATFORMS.map((p) => <option key={p} value={p} className="bg-slate-900">{p}</option>)}
                  </select>
            </div>

            <div className="md:col-span-2 border-t border-white/10 pt-4">
              <h3 className="font-semibold mb-3">Your Testimonial</h3>
              <p className="text-sm text-white/70 mb-3">
                Share (in your own words) what stood out from the Nashville presentation or how it impacted you as a Sigma. We may feature it (with your name & chapter) on future promotions.
              </p>
              <Textarea
                value={form.testimonial}
                onChange={set("testimonial")}
                maxLength={1500}
                rows={5}
                placeholder="What did you learn? How will you apply it? Share your Sigma story…"
                className="bg-white text-slate-900 border-white/20 placeholder:text-slate-400"
              />
              <div className="text-xs text-white/50 mt-1 text-right">{form.testimonial.length}/1500</div>
            </div>

              </div>
            </div>

            <div className="md:col-span-2 flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-4">
              <p className="text-xs text-white/60">
                By submitting you confirm you are a member of Phi Beta Sigma and attended the Nashville presentation.
                Copies ship after verification of your post.
              </p>
              <Button
                type="submit"
                disabled={submitting || soldOut}
                size="lg"
                className="bg-amber-500 hover:bg-amber-600 text-black font-bold"
              >
                {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {soldOut ? "Join the Waitlist" : "Claim My Copy"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-white/80 text-sm">
        {label}{required && <span className="text-amber-400"> *</span>}
      </Label>
      <div className="mt-2">{children}</div>
    </div>
  );
}
