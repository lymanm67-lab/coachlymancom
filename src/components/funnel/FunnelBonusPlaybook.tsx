import { Check, Rocket, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";

/**
 * Bonus callout card for the Ad Launch Playbook™.
 * Used on funnel landing pages to increase perceived value.
 */
export function FunnelBonusPlaybook() {
  return (
    <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
      <Card className="border-accent/40 bg-accent/5 overflow-hidden">
        <div className="bg-accent/10 border-b border-accent/20 px-4 py-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-accent font-body uppercase tracking-wider flex items-center gap-1.5">
            <Rocket className="w-3.5 h-3.5" />
            🎁 FREE Bonus Included
          </span>
          <Badge variant="outline" className="text-[10px] border-accent/30 text-accent">
            $47 Value
          </Badge>
        </div>
        <CardContent className="p-5">
          <h3 className="font-heading text-lg font-bold mb-1">Ad Launch Playbook™</h3>
          <p className="text-xs text-muted-foreground font-body mb-3">
            Printable step-by-step setup cards for launching live Meta, Google & LinkedIn ad campaigns. 
            Follow along in the real ad platform — never miss a setting.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              "8 Meta Ads setup cards",
              "8 Google Ads setup cards",
              "7 LinkedIn Ads setup cards",
              "Pre-filled from your data",
              "Print & check off steps",
              "Pro tips at every step",
            ].map((b) => (
              <div key={b} className="flex items-center gap-1.5 text-[11px] font-body text-muted-foreground">
                <Check className="w-3 h-3 text-accent flex-shrink-0" />
                {b}
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 text-[10px] text-accent font-medium">
            <Printer className="w-3 h-3" />
            Printable cards included free with your purchase
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
