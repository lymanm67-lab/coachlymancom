import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { buildNewsletterHtml, DEFAULTS } from "@/components/broadcast/WeeklyNewsletterTemplate";

export default function WeeklyNewsletterPreview() {
  const [variant, setVariant] = useState<"dodd" | "growth">("dodd");
  const previewDefaults = useMemo(
    () => ({
      ...DEFAULTS,
      doddCtaUrl: "/focused-driven-compliance",
      growthCtaUrl: "/preorder-i-will",
    }),
    []
  );
  const html = useMemo(() => buildNewsletterHtml(variant, previewDefaults, null), [variant, previewDefaults]);

  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <Helmet>
        <title>Weekly Newsletter Preview | Coach Lyman</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="container mx-auto px-4 space-y-4">
        <div className="flex items-center gap-3">
          <h1 className="font-heading text-xl font-bold">Weekly Newsletter Preview</h1>
          <Button size="sm" variant={variant === "dodd" ? "default" : "outline"} onClick={() => setVariant("dodd")}>
            DODD variant
          </Button>
          <Button size="sm" variant={variant === "growth" ? "default" : "outline"} onClick={() => setVariant("growth")}>
            Growth Tools variant
          </Button>
        </div>
        <iframe
          title={`Newsletter preview ${variant}`}
          srcDoc={html}
          className="w-full h-[80vh] rounded-xl border bg-white"
        />
      </div>
    </div>
  );
}
