import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, Download, Loader2, Play, Sparkles, Truck, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
import cover from "@/assets/from-i-cant-to-i-will-cover.png.asset.json";
import trailer from "@/assets/i-will-trailer-60s-v3.mp4.asset.json";
import poster from "@/assets/i-will-trailer-60s-poster.jpg.asset.json";
import { downloadFile } from "@/lib/downloadFile";
import FreeGuideDialog from "@/components/books/FreeGuideDialog";

const PILLARS = [
  { title: "Intention", copy: "Name the outcome before you negotiate with the excuse." },
  { title: "Worth", copy: "Price, ask, and stand in the number without flinching." },
  { title: "Integrity", copy: "Close the gap between what you said and what you do." },
  { title: "Learning", copy: "Turn every rejection into usable data, not identity." },
  { title: "Leverage", copy: "Build systems so the win repeats without you present." },
];

const BONUSES = [
  "Digital I WILL workbook the day you reserve",
  "Invitation to the book launch call with Dr. Montgomery",
  "First access to bulk pricing for teams and agencies",
];

const FORMAT_PRICES = {
  paperback: { cents: 1499, label: "Paperback" },
  hardcover: { cents: 2499, label: "Hardcover" },
} as const;

type FormatKey = keyof typeof FORMAT_PRICES;

const IWillPreorder = () => {
  const [form, setForm] = useState({ full_name: "", email: "", quantity: 1, format: "paperback", note: "" });
  const [saving, setSaving] = useState(false);
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(false);
  const [payMode, setPayMode] = useState<"free" | "pay">("free");
  const [trailerPlaying, setTrailerPlaying] = useState(false);
  const [trailerMuted, setTrailerMuted] = useState(true);

  const qty = Math.max(1, Math.min(500, Number(form.quantity) || 1));
  const unit = FORMAT_PRICES[form.format as FormatKey] ?? FORMAT_PRICES.paperback;
  const total = (unit.cents * qty) / 100;

  const saveReservation = async (paid: boolean) => {
    const { error } = await supabase.from("book_preorders").insert({
      full_name: form.full_name.trim(),
      email: form.email.trim().toLowerCase(),
      quantity: qty,
      format: form.format,
      note: form.note.trim() || null,
      source: paid ? "preorder-page-paid" : "preorder-page",
    });
    if (error) throw error;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (payMode === "pay") return payNow();
    setSaving(true);
    try {
      await saveReservation(false);
      setDone(true);
      toast.success("Your copy is reserved");
    } catch (err: any) {
      toast.error(err.message || "Could not reserve your copy");
    } finally {
      setSaving(false);
    }
  };

  const payNow = async () => {
    if (!form.full_name.trim() || !form.email.trim()) {
      toast.error("Add your name and email first");
      return;
    }
    setPaying(true);
    try {
      await saveReservation(true);
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          item: { kind: "iwill_preorder", qty, format: form.format },
          customer_email: form.email.trim().toLowerCase(),
          mode: "payment",
          success_url: `${window.location.origin}/preorder-i-will?paid=1`,
          cancel_url: `${window.location.origin}/preorder-i-will`,
        },
      });
      if (error) throw error;
      if (!data?.url) throw new Error("Could not start checkout");
      window.location.href = data.url;
    } catch (err: any) {
      toast.error(err.message || "Could not start checkout");
      setPaying(false);
    }
  };

  // Arriving from "Reserve your copy" elsewhere (#reserve): jump straight to the order form.
  useEffect(() => {
    if (window.location.hash !== "#reserve") return;
    const t = window.setTimeout(() => {
      document.getElementById("reserve")?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("full_name")?.focus({ preventScroll: true });
    }, 150);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("paid") === "1") {
      setDone(true);
      toast.success("Payment received. Your copy is locked in.");
    }
  }, []);


  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Pre-Order From I CAN'T to I WILL | Dr. Lyman Montgomery</title>
        <meta
          name="description"
          content="Reserve your copy of From I CAN'T to I WILL by Dr. Lyman Montgomery. Releasing December 8, 2026. Pre-order now for launch bonuses and bulk team pricing."
        />
        <link rel="canonical" href="https://www.coachlyman.com/preorder-i-will" />
        <meta property="og:title" content="Pre-Order From I CAN'T to I WILL" />
        <meta property="og:description" content="Releasing December 8, 2026. Reserve your copy and get the launch bonuses." />
        <meta property="og:type" content="book" />
        <meta property="og:url" content="https://www.coachlyman.com/preorder-i-will" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Book",
            name: "From I CAN'T to I WILL",
            author: { "@type": "Person", name: "Dr. Lyman A. Montgomery, III" },
            datePublished: "2026-12-08",
            url: "https://www.coachlyman.com/preorder-i-will",
            workExample: { "@type": "Book", bookFormat: "https://schema.org/Paperback" },
          })}
        </script>
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Books", href: "/books" }, { label: "Pre-Order I WILL" }]} />

      <section className="relative overflow-hidden bg-dark-section text-dark-section-foreground py-20 md:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-accent/20 blur-[120px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-48 right-0 h-[30rem] w-[30rem] rounded-full bg-primary/25 blur-[130px]"
        />

        <div className="container relative mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/15 px-4 py-1.5 text-sm font-semibold text-accent">
              <Sparkles className="h-4 w-4" /> Coming December 8, 2026
            </span>
            <h1 className="mt-6 font-heading font-bold leading-[0.95]">
              <span className="block text-5xl md:text-7xl text-dark-section-foreground opacity-90 line-through decoration-accent decoration-[8px] [text-shadow:0_2px_18px_rgba(0,0,0,0.6)]">
                I CAN&apos;T
              </span>

              <span className="mt-2 block text-lg md:text-xl font-semibold tracking-[0.3em] uppercase text-accent">
                becomes
              </span>
              <span className="mt-2 block text-5xl md:text-7xl bg-gradient-to-r from-accent via-dark-section-foreground to-accent bg-clip-text text-transparent">
                I WILL
              </span>
            </h1>
          </motion.div>

          <motion.div
            id="trailer"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-10 mx-auto max-w-4xl scroll-mt-24"
          >
            <div className="relative overflow-hidden rounded-2xl border border-accent/40 shadow-2xl ring-1 ring-accent/20">
              <video
                id="i-will-trailer-video"
                src={trailer.url}
                poster={poster.url}
                controls
                autoPlay
                muted={trailerMuted}
                playsInline
                preload="auto"
                onPlay={() => setTrailerPlaying(true)}
                onPause={() => setTrailerPlaying(false)}
                className="w-full aspect-video bg-black"
              >
                Your browser does not support the video tag.
              </video>

              {!trailerPlaying && (
                <button
                  type="button"
                  aria-label="Play the 60 second book trailer"
                  onClick={() => {
                    const el = document.getElementById("i-will-trailer-video") as HTMLVideoElement | null;
                    el?.play();
                  }}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/40 backdrop-blur-[1px] transition hover:bg-background/25 group"
                >
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-2xl transition-transform group-hover:scale-110">
                    <Play className="h-9 w-9 translate-x-0.5 fill-current" />
                  </span>
                  <span className="rounded-full bg-background/80 px-4 py-1.5 text-sm font-semibold text-foreground">
                    Play the 60 second trailer
                  </span>
                </button>
              )}

              {trailerPlaying && trailerMuted && (
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("i-will-trailer-video") as HTMLVideoElement | null;
                    if (el) el.muted = false;
                    setTrailerMuted(false);
                  }}
                  className="absolute top-4 right-4 flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground shadow-lg hover:opacity-90"
                >
                  <Volume2 className="h-4 w-4" /> Tap for sound
                </button>
              )}
            </div>
            <p className="mt-4 text-center text-sm opacity-70">Sixty seconds on why this book exists.</p>
          </motion.div>

          <div className="mt-16 grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <p className="text-lg md:text-xl opacity-90 leading-relaxed max-w-xl">
                Two words separate the leader who stalls from the one who moves. This book is the five move
                playbook for closing that gap, written for the founder, the leader, and the caregiver who
                carries everyone else.
              </p>

              <ul className="mt-8 space-y-3">
                {BONUSES.map((b) => (
                  <li key={b} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-accent mt-0.5 shrink-0" />
                    <span className="opacity-90">{b}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Button size="lg" asChild className="text-base font-semibold">
                  <a href="#reserve">Reserve your copy</a>
                </Button>
              </div>

              <p className="mt-6 flex items-center gap-2 text-sm opacity-75">
                <Truck className="h-4 w-4" /> No charge today on the free reservation. We email you when the
                book ships at the December 8, 2026 release.
              </p>
            </div>

            <div className="mx-auto max-w-sm">
              <div className="relative">
                <div aria-hidden className="absolute -inset-6 rounded-[2rem] bg-accent/20 blur-3xl" />
                <img
                  src={cover.url}
                  alt="From I CAN'T to I WILL book cover by Dr. Lyman Montgomery"
                  className="relative w-full rounded-2xl shadow-2xl border border-white/10 rotate-[-2deg]"
                  width={600}
                  height={900}
                />
              </div>
            </div>
          </div>
        </div>
      </section>



      <section className="py-16 bg-background">

        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="font-heading text-3xl font-bold text-center">The five moves inside the book</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((p) => (
              <Card key={p.title} className="h-full">
                <CardContent className="p-6">
                  <BookOpen className="h-6 w-6 text-accent" />
                  <h3 className="mt-3 font-heading text-xl font-bold">{p.title}</h3>
                  <p className="mt-2 text-muted-foreground leading-relaxed">{p.copy}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-dark-section text-dark-section-foreground">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Free bonus, available now</p>
              <h2 className="mt-3 font-heading text-3xl font-bold md:text-4xl">
                The 28 page I WILL digital workbook
              </h2>
              <p className="mt-4 opacity-90 leading-relaxed">
                You do not have to wait until December 8 to start. The companion workbook gives you the full I WILL
                framework, twelve guided exercises, a 90 day roadmap, an accountability contract, and the trackers
                that make progress visible. Fill it in online or print it.
              </p>
              <ul className="mt-6 space-y-2">
                {[
                  "Twelve fill in exercises with room to write",
                  "90 day roadmap and week by week planner",
                  "Momentum tracker and the I WILL scorecard",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm opacity-90">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/workbook/i-will">
                    Start the workbook online <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <FreeGuideDialog title="Get the free 28 page workbook" description="From I CAN'T to I WILL™. Tell us where to reach you and your PDF downloads right away." submitLabel="Send me the workbook"
                  onUnlocked={() => downloadFile("/downloads/from-i-cant-to-i-will-workbook.pdf", "from-i-cant-to-i-will-workbook.pdf")}
                  trigger={<Button size="lg" variant="outline"><Download className="mr-2 h-4 w-4" /> Download the PDF</Button>} />
              </div>
            </div>
            <div className="rounded-2xl border border-primary/30 bg-background/5 p-6">
              <div className="grid grid-cols-3 gap-3">
                {["25", "12", "90"].map((n, i) => (
                  <div key={n} className="rounded-xl bg-background/10 p-4 text-center">
                    <div className="font-heading text-3xl font-bold text-primary">{n}</div>
                    <div className="mt-1 text-[11px] uppercase tracking-wide opacity-70">
                      {["Pages", "Exercises", "Day plan"][i]}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm opacity-80 leading-relaxed">
                "This is not a book you read. It is a book you fill in. The gap between I CAN'T and I WILL closes
                with ink, not intention."
              </p>
              <p className="mt-3 text-xs font-semibold opacity-70">Dr. Lyman Montgomery</p>
            </div>
          </div>
        </div>
      </section>


      <section id="reserve" className="py-16 bg-muted/40">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card>
            <CardContent className="p-8">
              {done ? (
                <div className="text-center space-y-4">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
                  <h2 className="font-heading text-2xl font-bold">Your copy is reserved</h2>
                  <p className="text-muted-foreground">
                    Watch your inbox for the digital workbook. We will email you before the December 8, 2026 release with
                    shipping details.
                  </p>
                </div>
              ) : (
                <>
                  <h2 className="font-heading text-2xl font-bold">Reserve your copy</h2>
                  <p className="mt-2 text-muted-foreground">Takes 30 seconds. Reserve free, or pay now to lock in your copy.</p>
                  <form onSubmit={submit} className="mt-6 space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="full_name">Full name</Label>
                      <Input
                        id="full_name"
                        required
                        maxLength={120}
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="quantity">How many copies</Label>
                        <Input
                          id="quantity"
                          type="number"
                          min={1}
                          max={500}
                          value={form.quantity}
                          onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="format">Preferred format</Label>
                        <select
                          id="format"
                          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                          value={form.format}
                          onChange={(e) => setForm({ ...form, format: e.target.value })}
                        >
                          <option value="paperback">Paperback, $14.99</option>
                          <option value="hardcover">Hardcover, $24.99</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="note">Anything I should know (optional)</Label>
                      <Textarea
                        id="note"
                        rows={3}
                        maxLength={1000}
                        placeholder="Team order, event, or the one I CAN'T you are ready to retire"
                        value={form.note}
                        onChange={(e) => setForm({ ...form, note: e.target.value })}
                      />
                    </div>
                    <fieldset className="space-y-2">
                      <legend className="text-sm font-medium">How would you like to reserve?</legend>
                      <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
                        {([
                          { value: "free", title: "Reserve free", sub: "No payment today" },
                          { value: "pay", title: `Pay $${total.toFixed(2)} now`, sub: "Lock in your copy" },
                        ] as const).map((o) => (
                          <button
                            key={o.value}
                            type="button"
                            role="radio"
                            aria-checked={payMode === o.value}
                            onClick={() => setPayMode(o.value)}
                            className={`rounded-md border p-3 text-left transition-colors ${
                              payMode === o.value
                                ? "border-primary bg-primary/10 ring-1 ring-primary"
                                : "border-input bg-background hover:bg-muted"
                            }`}
                          >
                            <span className="block text-sm font-semibold">{o.title}</span>
                            <span className="block text-xs text-muted-foreground">{o.sub}</span>
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <Button type="submit" size="lg" className="w-full font-semibold" disabled={saving || paying}>
                      {saving || paying ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      {payMode === "pay"
                        ? `Continue to secure checkout`
                        : "Reserve my copy"}
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">
                      Paperback $14.99, hardcover $24.99, plus shipping and handling chosen at checkout. Secure
                      checkout by Stripe. Ships at the December 8, 2026 release.
                    </p>

                  </form>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default IWillPreorder;
