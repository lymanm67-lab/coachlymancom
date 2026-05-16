import { useState } from "react";
import { Copy, Check, MousePointer2, Volume2, Maximize2, Sparkles } from "lucide-react";
import LoomOverlay from "@/components/LoomOverlay";
import product from "@/assets/loom/sample-product.png";
import video from "@/assets/loom/sample-overlay-video.mp4";

const SNIPPET = `import LoomOverlay from "@/components/LoomOverlay";
import product from "@/assets/loom/sample-product.png";
import video from "@/assets/loom/sample-overlay-video.mp4";

<LoomOverlay productImage={product} videoSrc={video} />`;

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
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-white text-sm">L</span>
            Loom-style Overlay
          </div>
          <a
            href="/admin/ai-settings"
            className="text-sm text-slate-500 hover:text-slate-900"
          >
            Back to AI Settings
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="px-6 pt-16 pb-10 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 text-indigo-700 px-3 py-1 text-xs font-medium">
          <Sparkles className="h-3.5 w-3.5" /> Reusable component
        </span>
        <h1 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight">
          Show your face. Sell your product.
        </h1>
        <p className="mt-4 text-lg text-slate-600 max-w-xl mx-auto">
          A draggable, auto-playing video bubble overlaid on any product image.
          The same pattern that lifts Loom conversions, dropped into your site
          in three lines of code.
        </p>
      </section>

      {/* Player */}
      <section className="px-6">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-b from-indigo-50 to-white p-3 md:p-6 ring-1 ring-slate-200 shadow-2xl shadow-indigo-100">
          <div className="rounded-2xl overflow-hidden bg-white">
            <LoomOverlay productImage={product} videoSrc={video} size={180} />
          </div>
          <p className="text-center text-sm text-slate-500 mt-4">
            Drag the bubble anywhere. Hover for mute and expand controls.
          </p>
        </div>
      </section>

      {/* How to use */}
      <section className="px-6 mt-20 max-w-5xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-center">How to use it</h2>
        <p className="text-center text-slate-600 mt-2">Three steps. No setup.</p>

        <div className="grid md:grid-cols-3 gap-4 mt-10">
          {[
            {
              n: 1,
              icon: MousePointer2,
              title: "Drop the snippet",
              body: "Paste the three-line import and tag into any page.",
            },
            {
              n: 2,
              icon: Volume2,
              title: "Swap the assets",
              body: "Replace the sample image and mp4 with your real product and selfie video.",
            },
            {
              n: 3,
              icon: Maximize2,
              title: "Ship it",
              body: "Bubble auto-plays muted, loops, drags, expands. No config needed.",
            },
          ].map(({ n, icon: Icon, title, body }) => (
            <div key={n} className="rounded-2xl border border-slate-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white text-sm font-semibold">
                  {n}
                </span>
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
        <div className="rounded-2xl bg-slate-950 text-slate-100 overflow-hidden">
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

      {/* Props */}
      <section className="px-6 mt-16 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold">Props</h2>
        <div className="mt-4 rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="text-left px-5 py-3 font-medium">Prop</th>
                <th className="text-left px-5 py-3 font-medium">Type</th>
                <th className="text-left px-5 py-3 font-medium">Default</th>
                <th className="text-left px-5 py-3 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                ["productImage", "string", "required", "Background image URL or import"],
                ["videoSrc", "string", "required", "Looping video URL or import (mp4/webm)"],
                ["size", "number", "160", "Bubble diameter in px"],
                ["initialCorner", '"bottom-right" | …', '"bottom-right"', "Starting corner"],
                ["className", "string", "—", "Extra Tailwind classes on the wrapper"],
              ].map(([p, t, d, n]) => (
                <tr key={p}>
                  <td className="px-5 py-3 font-mono text-indigo-600">{p}</td>
                  <td className="px-5 py-3 font-mono text-slate-700">{t}</td>
                  <td className="px-5 py-3 font-mono text-slate-500">{d}</td>
                  <td className="px-5 py-3 text-slate-600">{n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Suggested pages */}
      <section className="px-6 mt-16 mb-24 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold">Where to put it</h2>
        <p className="text-slate-600 mt-1">Highest impact placements on this site:</p>
        <div className="grid md:grid-cols-3 gap-4 mt-6">
          {[
            { href: "/strategy-call", title: "Strategy Call", body: "Overlay a personal pitch on the calendar screenshot." },
            { href: "/pricing", title: "Pricing", body: "A 20 second walkthrough next to the tier cards." },
            { href: "/funnel-suite", title: "Funnel OTM pages", body: "Loop a value reminder over the offer image." },
          ].map((c) => (
            <a
              key={c.href}
              href={c.href}
              className="rounded-2xl border border-slate-200 p-5 hover:border-indigo-300 hover:shadow-md transition"
            >
              <div className="font-semibold">{c.title}</div>
              <div className="text-sm text-slate-600 mt-1">{c.body}</div>
              <div className="text-xs text-indigo-600 mt-3 font-mono">{c.href}</div>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
