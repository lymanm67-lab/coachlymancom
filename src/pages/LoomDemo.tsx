import LoomOverlay from "@/components/LoomOverlay";
import product from "@/assets/loom/sample-product.png";
import video from "@/assets/loom/sample-overlay-video.mp4";

/**
 * Demo + usage guide for <LoomOverlay />.
 *
 * HOW TO USE on any page:
 *
 *   import LoomOverlay from "@/components/LoomOverlay";
 *   import product from "@/assets/loom/sample-product.png";
 *   import video from "@/assets/loom/sample-overlay-video.mp4";
 *
 *   <LoomOverlay productImage={product} videoSrc={video} />
 *
 * Props:
 *   productImage   (required) background image url/import
 *   videoSrc       (required) looping video url/import (mp4/webm)
 *   size           bubble diameter in px (default 160)
 *   initialCorner  "bottom-right" | "bottom-left" | "top-right" | "top-left"
 *   className      extra Tailwind classes on the wrapper
 *
 * Behavior:
 *   - Autoplays muted, loops, plays inline (works on iOS)
 *   - Drag the bubble anywhere over the product
 *   - Hover bubble: unmute + expand to 16:9 card
 *   - Replace the sample assets in src/assets/loom/ with your real ones,
 *     or pass any URL string (e.g. Supabase storage public URL).
 */
export default function LoomDemo() {
  return (
    <main className="min-h-screen bg-background text-foreground p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl md:text-4xl font-bold">Loom Overlay Demo</h1>
          <p className="text-muted-foreground mt-2">
            Auto-playing, looping, draggable video bubble over a product image.
            Drag the circle. Hover for mute and expand controls.
          </p>
        </header>

        <LoomOverlay productImage={product} videoSrc={video} />

        <section className="rounded-xl border bg-card p-6 space-y-3">
          <h2 className="text-xl font-semibold">Drop-in snippet</h2>
          <pre className="text-sm overflow-x-auto bg-muted p-4 rounded-lg">
{`import LoomOverlay from "@/components/LoomOverlay";
import product from "@/assets/loom/sample-product.png";
import video from "@/assets/loom/sample-overlay-video.mp4";

<LoomOverlay productImage={product} videoSrc={video} />`}
          </pre>
          <p className="text-sm text-muted-foreground">
            Recommended pages: <code>/strategy-call</code>, any funnel OTM page,
            or <code>/pricing</code>. Replace the sample assets with a real
            product screenshot and a 15 to 30 second selfie video for best lift.
          </p>
        </section>
      </div>
    </main>
  );
}
