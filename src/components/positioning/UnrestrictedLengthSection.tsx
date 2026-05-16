import { Card } from "@/components/ui/card";
import { Clock, Sparkles, Film } from "lucide-react";

export function UnrestrictedLengthSection({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-sm">No 60-second cap.</p>
          <p className="text-xs text-muted-foreground">
            Other tools give you 60-second clips. We give you full VSLs that close.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Card className="bg-dark-section border-accent/30 p-6 md:p-8">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-accent/15 shrink-0">
              <Film className="w-7 h-7 text-accent" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2">
                Unrestricted length
              </p>
              <h3 className="text-2xl md:text-3xl font-display font-bold text-white mb-3">
                Other tools give you 60-second clips. We give you full VSLs that close.
              </h3>
              <ul className="space-y-2 text-white/80">
                <li className="flex items-start gap-2"><Clock className="w-4 h-4 text-accent mt-1 shrink-0" /><span>No time caps. Run a 3-minute hook reel or a 22-minute VSL, your call.</span></li>
                <li className="flex items-start gap-2"><Clock className="w-4 h-4 text-accent mt-1 shrink-0" /><span>Full sales arc: hook, story, offer, close. Not just a punchy snippet.</span></li>
                <li className="flex items-start gap-2"><Clock className="w-4 h-4 text-accent mt-1 shrink-0" /><span>Multi-scene photorealistic delivery, your trained voice, your offer.</span></li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}

export default UnrestrictedLengthSection;
