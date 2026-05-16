import { useState } from "react";
import { Copy, Check, Video, MousePointer2, Download, FileCode2, MousePointerClick, Sparkles } from "lucide-react";
import LoomRecorder from "@/components/LoomRecorder";

const SNIPPET = `import LoomRecorder from "@/components/LoomRecorder";

<LoomRecorder />`;

export default function LoomDemo() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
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

      {/* Snippet */}
      <section className="px-6 mt-16 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold text-center">Drop it on any page</h2>
        <div className="mt-6 rounded-2xl bg-slate-950 text-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="h-3 w-3 rounded-full bg-red-500/80" />
              <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
              <span className="h-3 w-3 rounded-full bg-green-500/80" />
              <span className="ml-3">YourPage.tsx</span>
            </div>
            <button
              onClick={copy}
              className="inline-flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="p-5 text-sm overflow-x-auto leading-relaxed">
            <code>{SNIPPET}</code>
          </pre>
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
