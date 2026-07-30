import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { buildEbnNewsletterHtml, EBN_DEFAULTS, type EbnSegmentKey } from "@/components/broadcast/EBNNewsletterTemplate";

export default function EBNNewsletterPreview() {
  const [variant, setVariant] = useState<EbnSegmentKey>("local");
  const html = useMemo(() => buildEbnNewsletterHtml(variant, EBN_DEFAULTS), [variant]);

  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <Helmet>
        <title>EBN Newsletter Preview | Coach Lyman</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="container mx-auto px-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-xl font-bold">EBN Akron/Canton Newsletter Preview</h1>
          <Button size="sm" variant={variant === "local" ? "default" : "outline"} onClick={() => setVariant("local")}>
            Akron / Canton members
          </Button>
          <Button size="sm" variant={variant === "outofstate" ? "default" : "outline"} onClick={() => setVariant("outofstate")}>
            Out of state members
          </Button>
        </div>
        <iframe
          title={`EBN newsletter preview ${variant}`}
          srcDoc={html}
          className="w-full h-[80vh] rounded-xl border bg-white"
        />
      </div>
    </div>
  );
}
