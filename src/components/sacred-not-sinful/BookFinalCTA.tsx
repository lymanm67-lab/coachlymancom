import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const BookFinalCTA = () => (
  <>
    <section className="relative py-28 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground/95 to-foreground/90" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          className="max-w-4xl mx-auto text-center space-y-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-background">
            Don't Miss This Movement
          </h2>
          <p className="text-xl text-background/60 leading-relaxed max-w-2xl mx-auto">
            Whether you're a BGLO member, pastor, parent, or simply curious, this resource equips 
            you to discern wisely, live faithfully, and shine as salt and light in cultural spaces.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button 
              size="lg"
              className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold text-xl px-12 py-8 shadow-[var(--shadow-glow)] transition-all"
              onClick={() => window.open('https://buy.stripe.com/5kQ7sLf5F1skbaK6Wy3ZK00', '_blank')}
            >
              Pre-Order Now
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-2 border-background/30 text-background hover:bg-background/10 font-bold text-xl px-12 py-8"
              onClick={() => window.open('https://www.skool.com/sacred-greeks-2049/about?ref=afdfd84242c144708a807b4296f6b0d5', '_blank')}
            >
              Join Community
            </Button>
          </div>
        </motion.div>
      </div>
    </section>

    <footer className="border-t border-border py-8 bg-background">
      <div className="container mx-auto px-4 text-center">
        <p className="text-muted-foreground">
          © {new Date().getFullYear()} Dr. Lyman A. Montgomery, III. All rights reserved.
        </p>
      </div>
    </footer>
  </>
);

export default BookFinalCTA;
