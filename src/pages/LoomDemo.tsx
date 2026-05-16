import { useState } from "react";
import { Copy, Check, Video, MousePointer2, Download, Sparkles, Link2, Share2, Code2, ChevronDown, ArrowRight, Monitor, Square, PlayCircle } from "lucide-react";
import LoomRecorder from "@/components/LoomRecorder";

const SNIPPET = `import LoomRecorder from "@/components/LoomRecorder";

<LoomRecorder />`;

export default function LoomDemo() {
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const copyLink = async () => {
    const url = typeof window !== "undefined" ? `${window.location.origin}/pitchloop` : "/pitchloop";
    await navigator.clipboard.writeText(url);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 1500);
  };
  const shareLink = async () => {
    const url = typeof window !== "undefined" ? `${window.location.origin}/pitchloop` : "/pitchloop";
    if (navigator.share) {
      try {
        await navigator.share({ title: "Pitchloop Recorder", text: "Record a screen + face video here:", url });
      } catch {}
    } else {
      await copyLink();
    }
  };

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Top bar */}
      <header className="border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-white text-sm">P</span>
            Pitchloop Recorder
          </div>
          <a href="/admin/ai-settings" className="text-sm text-slate-500 hover:text-slate-900">
            Back to AI Settings
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="px-6 pt-12 pb-8 text-center max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
          Record your first Pitchloop
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          One click. Pick a screen. Your face shows up in a circle. Stop and download.
        </p>
      </section>

      {/* Recorder stage */}
      <section className="px-6">
        <div className="max-w-5xl mx-auto">
          <LoomRecorder />
        </div>
      </section>

      {/* Three steps */}
      <section className="px-6 mt-20 max-w-5xl mx-auto">
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { icon: Video, title: "Click Record", body: "Browser asks which screen, window, or tab to share. Mic is on by default." },
            { icon: MousePointer2, title: "Drag your face", body: "Your webcam appears in a draggable circle. Move it anywhere on the stage." },
            { icon: Download, title: "Stop and download", body: "Hit Stop to preview, then download a .webm you can post anywhere." },
          ].map(({ icon: Icon, title, body }, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 p-6 hover:shadow-lg transition-shadow text-center">
              <div className="mx-auto h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center">
                <Icon className="h-5 w-5 text-indigo-600" />
              </div>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Embed explainer */}
      <section className="px-6 mt-20 max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            <Sparkles className="h-3.5 w-3.5" /> Reusable on any page
          </span>
          <h2 className="mt-4 text-3xl font-bold">Add the recorder to any page in 3 lines</h2>
          <p className="mt-3 text-slate-600">
            Pitchloop is a React component. Import it once, drop the tag wherever you want, and your
            visitors get the full recorder you see above. No setup, no API keys.
          </p>
        </div>

        {/* 3-step walkthrough */}
        <div className="mt-10 grid md:grid-cols-3 gap-4">
          {[
            { n: "1", icon: FileCode2, title: "Open the page file", body: "Pick any page in src/pages, for example src/pages/Pricing.tsx." },
            { n: "2", icon: Copy, title: "Paste the snippet", body: "Add the import at the top, then drop <LoomRecorder /> inside the JSX." },
            { n: "3", icon: MousePointerClick, title: "Ship the page", body: "Save. The recorder shows up on that page exactly like the demo above." },
          ].map(({ n, icon: Icon, title, body }) => (
            <div key={n} className="rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center gap-3">
                <span className="h-7 w-7 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">{n}</span>
                <Icon className="h-5 w-5 text-indigo-600" />
              </div>
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{body}</p>
            </div>
          ))}
        </div>

        {/* Code + preview side by side */}
        <div className="mt-8 grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="h-3 w-3 rounded-full bg-red-500/80" />
                <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
                <span className="h-3 w-3 rounded-full bg-green-500/80" />
                <span className="ml-3">src/pages/Pricing.tsx</span>
              </div>
              <button
                onClick={copy}
                className="inline-flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy snippet"}
              </button>
            </div>
            <pre className="p-5 text-xs md:text-sm overflow-x-auto leading-relaxed"><code>{`import LoomRecorder from "@/components/LoomRecorder";

export default function Pricing() {
  return (
    <main className="p-10">
      <h1 className="text-3xl font-bold">Our pricing</h1>
      <p className="mt-2 text-slate-600">
        Record a quick walkthrough for your prospects:
      </p>

      {/* The recorder lives right here */}
      <LoomRecorder />
    </main>
  );
}`}</code></pre>
          </div>

          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
            <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <span className="h-3 w-3 rounded-full bg-red-500/80" />
              <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
              <span className="h-3 w-3 rounded-full bg-green-500/80" />
              <span className="ml-3 truncate">yoursite.com/pricing</span>
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-bold">Our pricing</h3>
              <p className="mt-1 text-sm text-slate-600">Record a quick walkthrough for your prospects:</p>
              <div className="mt-5 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-4">
                <p className="text-[11px] uppercase tracking-wide font-semibold text-indigo-600 mb-3">
                  &lt;LoomRecorder /&gt; renders here
                </p>
                <div className="aspect-video rounded-lg bg-slate-950 flex flex-col items-center justify-center text-center text-slate-300 p-4">
                  <div className="h-10 w-10 rounded-full bg-indigo-500/20 flex items-center justify-center mb-2">
                    <Video className="h-5 w-5 text-indigo-300" />
                  </div>
                  <p className="text-xs font-medium">Recorder appears live on the page</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-slate-50 border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-900">Good places to drop it</h3>
          <ul className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-slate-600">
            <li>Sales pages: record a 60-second pitch above the buy button</li>
            <li>Onboarding screens: walk a new user through their first task</li>
            <li>Internal admin tools: leave a video note instead of a long ticket</li>
            <li>Support pages: let customers send you a recording of their bug</li>
          </ul>
        </div>
      </section>

      <section className="px-6 mt-12 mb-24 max-w-3xl mx-auto text-center text-sm text-slate-500">
        <p>
          Works in modern Chromium browsers. Recording requires screen share and microphone
          permission. Files are kept locally in your browser until you download them.
        </p>
      </section>
    </main>
  );
}
