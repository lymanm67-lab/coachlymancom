import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { ArrowRight, Calendar, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface Props {
  calendlyUrl?: string;
  ctaText?: string;
}

const FunnelStrategyCallCTA = ({ calendlyUrl, ctaText = "Book Your Strategy Call" }: Props) => {
  const navigate = useNavigate();

  return (
    <section className="py-16" style={{ background: "var(--gradient-dark)" }}>
      <div className="container mx-auto px-4">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 text-accent text-sm font-body font-semibold mb-6">
            <Phone className="w-4 h-4" />
            Limited Spots Available
          </div>
          <h2 className="font-heading text-3xl font-bold text-white mb-4">
            Ready to Transform Your Organization?
          </h2>
          <p className="text-white/70 font-body mb-8 max-w-lg mx-auto">
            Schedule a complimentary strategy session with Dr. Montgomery to assess your challenges and create a customized action plan.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold h-14 px-8"
              onClick={() => {
                if (calendlyUrl) {
                  window.open(calendlyUrl, "_blank");
                } else {
                  navigate("/strategy-call");
                }
              }}
            >
              <Calendar className="w-5 h-5 mr-2" />
              {ctaText}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 h-14 px-8"
              onClick={() => navigate("/apply")}
            >
              Apply for Consulting
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FunnelStrategyCallCTA;
