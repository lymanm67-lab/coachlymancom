import { Button } from "@/components/ui/button";
import { ArrowRight, Heart, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { fadeUp, staggerContainer, textReveal, lineGrow, buttonSpring } from "@/lib/motion";
import pathwayIdentityImg from "@/assets/pathway-identity.jpg";
import pathwaySystemsImg from "@/assets/pathway-systems.jpg";

const MotionButton = motion.create(Button);

const PathwayBlock = ({
  img, alt, icon: Icon, iconBg, label, labelColor, title, description, to, cta, reversed,
}: {
  img: string; alt: string; icon: typeof Heart; iconBg: string; label: string; labelColor: string;
  title: string; description: string; to: string; cta: string; reversed?: boolean;
}) => {
  const ref = useRef<HTMLDivElement>(null!);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.15, 1]);

  return (
    <div ref={ref} className="grid lg:grid-cols-2 min-h-[500px]">
      <div className={`relative h-72 lg:h-auto overflow-hidden ${reversed ? "order-1 lg:order-2" : ""}`}>
        <motion.img
          src={img}
          alt={alt}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ scale: imgScale }}
          loading="lazy"
          width={1200}
          height={800}
        />
        <div className={`absolute inset-0 ${reversed ? "bg-gradient-to-l" : "bg-gradient-to-r"} from-transparent to-dark-section/30 lg:bg-none`} />
      </div>

      <div className={`flex items-center bg-dark-section px-8 lg:px-16 xl:px-24 py-16 ${reversed ? "order-2 lg:order-1" : ""}`}>
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-lg"
        >
          <motion.div variants={fadeUp} className={`w-14 h-14 rounded-full ${iconBg} flex items-center justify-center mb-6`}>
            <Icon className={`w-7 h-7 ${labelColor}`} />
          </motion.div>
          <motion.p variants={fadeUp} className={`text-xs font-bold uppercase tracking-[0.2em] ${labelColor} mb-3 font-body`}>
            {label}
          </motion.p>
          <motion.h3 variants={textReveal} className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground mb-6">
            {title}
          </motion.h3>
          <motion.p variants={fadeUp} className="text-dark-section-foreground/60 font-body text-lg leading-relaxed mb-8">
            {description}
          </motion.p>
          <motion.div variants={fadeUp}>
            <Link to={to}>
              <MotionButton
                size="lg"
                {...buttonSpring}
                className={`${iconBg.replace("/15", "")} hover:opacity-90 text-dark-section-foreground font-semibold group/btn bg-secondary hover:bg-secondary/90 text-secondary-foreground`}
              >
                {cta}
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </MotionButton>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

const Pathways = () => {
  return (
    <section className="py-0 bg-dark-section">
      <div className="container mx-auto px-4 pt-24 pb-16">
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-3xl"
        >
          <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
          <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold mb-6 text-dark-section-foreground">
            Choose Your Pathway
          </motion.h2>
          <motion.p variants={fadeUp} className="text-xl text-dark-section-foreground/60 font-body leading-relaxed">
            Whether you need to align your identity or your operations, there is a clear path forward.
          </motion.p>
        </motion.div>
      </div>

      <PathwayBlock
        img={pathwayIdentityImg}
        alt="Leaders collaborating on identity and faith alignment"
        icon={Heart}
        iconBg="bg-secondary/15"
        label="Pathway One"
        labelColor="text-secondary"
        title="Equip Your Ministry for Greek Life"
        description="For pastors, youth leaders, and universities seeking training, speaking, and resources to engage Greek members with biblical clarity and cultural understanding."
        to="/sacred-greeks"
        cta="Explore Sacred Greeks™ Training"
      />

      <PathwayBlock
        img={pathwaySystemsImg}
        alt="Team working on systems and compliance strategy"
        icon={Shield}
        iconBg="bg-accent/15"
        label="Pathway Two"
        labelColor="text-accent"
        title="Lead with Systems & Sustainability"
        description="For agency owners and executives who need compliant, scalable, and profitable operations. Build systems that protect what you have built."
        to="/focused-driven-compliance"
        cta="Explore FocusOS™ & Compliance"
        reversed
      />
    </section>
  );
};

export default Pathways;
