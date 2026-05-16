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

      {/* How it works — visual flow */}
      <section className="px-6 mt-20 max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            <Sparkles className="h-3.5 w-3.5" /> How it works
          </span>
          <h2 className="mt-4 text-3xl font-bold">From idea to shareable video in 4 clicks</h2>
          <p className="mt-3 text-slate-600">
            No software to install. No account to create. Just click Record above and follow the flow.
          </p>
        </div>

        <div className="mt-10 flex flex-col md:flex-row items-stretch md:items-center justify-center gap-3 md:gap-2">
          {[
            { icon: PlayCircle, title: "Click Record", body: "The big indigo button at the top of this page." },
            { icon: Monitor, title: "Pick a screen", body: "Your browser asks which tab, window, or full screen to share." },
            { icon: Square, title: "Talk, then Stop", body: "Your face shows in a circle on top of your screen." },
            { icon: Download, title: "Save or share", body: "Auto-saved to your Library. Download or share the link." },
          ].map(({ icon: Icon, title, body }, i, arr) => (
            <div key={i} className="flex md:flex-1 items-center gap-3">
              <div className="flex-1 rounded-2xl border border-slate-200 p-5 bg-white">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <Icon className="h-5 w-5 text-indigo-600" />
                </div>
                <h3 className="mt-3 font-semibold text-sm">{title}</h3>
                <p className="mt-1 text-xs text-slate-600 leading-snug">{body}</p>
              </div>
              {i < arr.length - 1 && (
                <ArrowRight className="hidden md:block h-5 w-5 text-slate-300 shrink-0" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Two paths to use it */}
      <section className="px-6 mt-20 max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold">How do you want to use it?</h2>
          <p className="mt-3 text-slate-600">Pick the path that fits you.</p>
        </div>

        <div className="mt-10 grid md:grid-cols-2 gap-6">
          {/* Path A: Use the link */}
          <div className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-6 flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold bg-indigo-600 text-white px-2 py-0.5 rounded">EASY</span>
              <span className="text-xs text-slate-500">No code. No setup.</span>
            </div>
            <h3 className="mt-3 text-xl font-bold">Just send people the link</h3>
            <p className="mt-2 text-sm text-slate-600 flex-1">
              This page <em>is</em> the recorder. Anyone who opens the link can record straight from
              their browser. Perfect for sharing with teammates, prospects, or customers.
            </p>

            <div className="mt-4 rounded-lg bg-white border border-slate-200 p-3 flex items-center gap-2">
              <Link2 className="h-4 w-4 text-slate-400 shrink-0" />
              <code className="text-xs text-slate-700 truncate flex-1">
                {typeof window !== "undefined" ? `${window.location.origin}/pitchloop` : "/pitchloop"}
              </code>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2 rounded-full transition-colors"
              >
                {linkCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {linkCopied ? "Link copied" : "Copy link"}
              </button>
              <button
                onClick={shareLink}
                className="inline-flex items-center gap-1.5 text-sm bg-white hover:bg-slate-50 text-slate-700 font-medium px-4 py-2 rounded-full border border-slate-200 transition-colors"
              >
                <Share2 className="h-4 w-4" /> Share
              </button>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Try it: send this link to your phone or another tab and start a recording.
            </p>
          </div>

          {/* Path B: Embed in your own page */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold bg-slate-900 text-white px-2 py-0.5 rounded">FOR DEVELOPERS</span>
              <span className="text-xs text-slate-500">Embed inside another page.</span>
            </div>
            <h3 className="mt-3 text-xl font-bold">Put the recorder inside a page you own</h3>
            <p className="mt-2 text-sm text-slate-600 flex-1">
              If you want the recorder to appear directly on your pricing, onboarding, or support page
              instead of sending users away, copy the snippet below into that page's file.
            </p>

            <button
              onClick={() => setShowCode((v) => !v)}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 self-start"
            >
              <Code2 className="h-4 w-4" />
              {showCode ? "Hide" : "Show"} the code snippet
              <ChevronDown className={`h-4 w-4 transition-transform ${showCode ? "rotate-180" : ""}`} />
            </button>

            {showCode && (
              <div className="mt-3 rounded-xl bg-slate-950 text-slate-100 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800">
                  <span className="text-xs text-slate-400">src/pages/YourPage.tsx</span>
                  <button
                    onClick={copy}
                    className="inline-flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-md transition-colors"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="p-4 text-xs overflow-x-auto leading-relaxed"><code>{`import LoomRecorder from "@/components/LoomRecorder";

export default function YourPage() {
  return (
    <main>
      <h1>Watch this 60-second walkthrough</h1>
      <LoomRecorder />
    </main>
  );
}`}</code></pre>
              </div>
            )}

            <p className="mt-4 text-xs text-slate-500">
              Recordings are saved locally in the visitor's browser. They keep full control.
            </p>
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section className="px-6 mt-16 max-w-5xl mx-auto">
        <h3 className="text-center text-lg font-semibold text-slate-900">Common ways people use Pitchloop</h3>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { title: "Sales pitch", body: "60-second walkthrough above the buy button." },
            { title: "Customer onboarding", body: "Welcome video showing the first 3 features." },
            { title: "Bug reports", body: "Customers record what broke instead of writing it." },
            { title: "Team updates", body: "Async status video instead of a meeting." },
          ].map((c) => (
            <div key={c.title} className="rounded-xl border border-slate-200 p-4">
              <p className="font-semibold text-sm text-slate-900">{c.title}</p>
              <p className="mt-1 text-xs text-slate-600">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 mt-16 mb-24 max-w-3xl mx-auto text-center text-sm text-slate-500">
        <p>
          Works in modern Chromium browsers. Recording needs screen share and microphone permission.
          Files are kept locally in your browser until you download or share them.
        </p>
      </section>
    </main>
  );
}
