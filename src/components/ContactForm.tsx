import { useState } from "react";
import TrustBadges from "@/components/TrustBadges";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Send, Calendar, Mail, Phone, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, fadeLeft, fadeRight, lineGrow, textReveal, buttonSpring } from "@/lib/motion";

const MotionButton = motion.create(Button);
const CALENDLY_URL = "https://koalendar.com/e/meet-with-lyman-montgomery";

const ContactForm = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", message: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("send-contact-email", {
        body: { name: formData.name, email: formData.email, phone: formData.phone || undefined, message: formData.message, website: honeypot || undefined },
      });
      if (error) throw error;
      toast({ title: "Message Sent!", description: "We'll get back to you within 24-48 hours." });
      setFormData({ name: "", email: "", phone: "", message: "" });
    } catch (error: any) {
      console.error("Error sending message:", error);
      toast({ title: "Error", description: "Failed to send. Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <section id="contact" className="py-0 overflow-hidden" aria-label="Contact form">
      <div className="grid lg:grid-cols-2 min-h-[420px] lg:min-h-[600px]">
        {/* Left panel */}
        <div className="bg-gradient-to-br from-accent/10 via-accent/5 to-background flex items-start lg:items-center px-8 lg:px-16 xl:px-24 py-10 lg:py-16 relative">
          <div className="absolute top-0 left-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="relative z-10 max-w-md"
          >
            <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
            <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Get In Touch
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-muted-foreground font-body leading-relaxed mb-10">
              Ready to take the next step? Reach out and let's discuss how we can work together.
            </motion.p>

            <motion.a variants={fadeUp} href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="block mb-8">
              <MotionButton size="lg" {...buttonSpring} className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold w-full group">
                <Calendar className="w-5 h-5 mr-2" />
                Book Free Consultation
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
              </MotionButton>
            </motion.a>

            <motion.div variants={staggerContainer(0.08)} className="space-y-4">
              {[
                { icon: Mail, content: <a href="mailto:info@focuseddriven.com" className="text-muted-foreground hover:text-accent transition-colors font-body">info@focuseddriven.com</a> },
                { icon: Phone, content: <a href="tel:330-305-2639" className="text-muted-foreground hover:text-accent transition-colors font-body">330-305-2639</a> },
              ].map((item, i) => (
                <motion.div key={i} variants={fadeUp} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                    <item.icon className="w-4 h-4 text-accent" />
                  </div>
                  {item.content}
                </motion.div>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} className="mt-10 pt-8 border-t border-border/50">
              <p className="text-sm font-bold uppercase tracking-[0.15em] text-foreground/60 mb-4 font-body">Who I Work With</p>
              <ul className="space-y-2 text-sm text-muted-foreground font-body">
                <li>• DODD agency owners facing reviews</li>
                <li>• Believers wrestling with Greek life and faith</li>
                <li>• High performers tired of wearing a mask</li>
                <li>• Leaders responsible for people, money, or mission</li>
              </ul>
            </motion.div>
          </motion.div>
        </div>

        {/* Right — form */}
        <div className="flex items-start lg:items-center bg-card px-8 lg:px-16 xl:px-24 py-10 lg:py-16">
          <motion.div
            variants={staggerContainer(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="w-full max-w-md"
          >
            <motion.h3 variants={textReveal} className="font-heading text-2xl font-bold mb-2">Send a Message</motion.h3>
            <motion.p variants={fadeUp} className="text-muted-foreground mb-8 font-body">
              Fill out the form below and we'll respond within 24-48 hours.
            </motion.p>
            <form onSubmit={handleSubmit} className="space-y-5">
              {[
                { id: "name", label: "Full Name", type: "text", placeholder: "Your full name", required: true, maxLength: 100, autoComplete: "name" },
                { id: "email", label: "Email Address", type: "email", placeholder: "your@email.com", required: true, maxLength: 255, autoComplete: "email" },
                { id: "phone", label: "Phone Number (Optional)", type: "tel", placeholder: "(555) 123-4567", required: false, maxLength: 20, autoComplete: "tel" },
              ].map((field) => (
                <motion.div key={field.id} variants={fadeUp} className="space-y-2">
                  <Label htmlFor={field.id} className="font-body">{field.label}</Label>
                  <Input id={field.id} name={field.id} type={field.type} value={(formData as any)[field.id]} onChange={handleChange} placeholder={field.placeholder} required={field.required} maxLength={field.maxLength} autoComplete={field.autoComplete} className="h-12" />
                </motion.div>
              ))}
              <motion.div variants={fadeUp} className="space-y-2">
                <Label htmlFor="message" className="font-body">Your Message</Label>
                <Textarea id="message" name="message" value={formData.message} onChange={handleChange} placeholder="Tell us about your situation..." rows={5} required maxLength={1000} />
              </motion.div>
              <div className="absolute opacity-0 pointer-events-none h-0 overflow-hidden" aria-hidden="true" tabIndex={-1}>
                <Label htmlFor="website">Website</Label>
                <Input id="website" name="website" type="text" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
              </div>
              <motion.div variants={fadeUp}>
                <MotionButton type="submit" {...buttonSpring} className="w-full h-12 bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold text-base" disabled={isSubmitting}>
                  {isSubmitting ? "Sending..." : (<><Send className="w-4 h-4 mr-2" /> Send Message</>)}
                </MotionButton>
              </motion.div>
              <TrustBadges variant="compact" className="justify-center pt-2" />
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
