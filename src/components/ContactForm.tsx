import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Send, Calendar, Mail, Phone, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";

const CALENDLY_URL = "https://calendly.com/coachlyman";

const ContactForm = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("send-contact-email", {
        body: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone || undefined,
          message: formData.message,
          website: honeypot || undefined,
        },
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
    <section id="contact" className="py-0 overflow-hidden">
      <div className="grid lg:grid-cols-2 min-h-[600px]">
        {/* Left — accent panel with contact info */}
        <div className="bg-gradient-to-br from-accent/10 via-accent/5 to-background flex items-center px-8 lg:px-16 xl:px-24 py-16 relative">
          <div className="absolute top-0 left-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative z-10 max-w-md"
          >
            <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
            <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Get In Touch
            </h2>
            <p className="text-lg text-muted-foreground font-body leading-relaxed mb-10">
              Ready to take the next step? Reach out and let's discuss how we can work together.
            </p>

            {/* Calendly CTA */}
            <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="block mb-8">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold w-full group">
                <Calendar className="w-5 h-5 mr-2" />
                Book Free Consultation
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
              </Button>
            </a>

            {/* Contact details */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <Mail className="w-4 h-4 text-accent" />
                </div>
                <a href="mailto:info@coachlyman.com" className="text-muted-foreground hover:text-accent transition-colors font-body">
                  info@coachlyman.com
                </a>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <Phone className="w-4 h-4 text-accent" />
                </div>
                <span className="text-muted-foreground font-body">Schedule a call to connect</span>
              </div>
            </div>

            {/* Who I work with */}
            <div className="mt-10 pt-8 border-t border-border/50">
              <p className="text-sm font-bold uppercase tracking-[0.15em] text-foreground/60 mb-4 font-body">Who I Work With</p>
              <ul className="space-y-2 text-sm text-muted-foreground font-body">
                <li>• DODD agency owners facing reviews</li>
                <li>• Believers wrestling with Greek life and faith</li>
                <li>• High performers tired of wearing a mask</li>
                <li>• Leaders responsible for people, money, or mission</li>
              </ul>
            </div>
          </motion.div>
        </div>

        {/* Right — form */}
        <div className="flex items-center bg-card px-8 lg:px-16 xl:px-24 py-16">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="w-full max-w-md"
          >
            <h3 className="font-heading text-2xl font-bold mb-2">Send a Message</h3>
            <p className="text-muted-foreground mb-8 font-body">
              Fill out the form below and we'll respond within 24-48 hours.
            </p>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="font-body">Full Name</Label>
                <Input id="name" name="name" value={formData.name} onChange={handleChange} placeholder="Your full name" required maxLength={100} className="h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="font-body">Email Address</Label>
                <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="your@email.com" required maxLength={255} className="h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="font-body">Phone Number (Optional)</Label>
                <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="(555) 123-4567" maxLength={20} className="h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message" className="font-body">Your Message</Label>
                <Textarea id="message" name="message" value={formData.message} onChange={handleChange} placeholder="Tell us about your situation..." rows={5} required maxLength={1000} />
              </div>
              {/* Honeypot */}
              <div className="absolute opacity-0 pointer-events-none h-0 overflow-hidden" aria-hidden="true" tabIndex={-1}>
                <Label htmlFor="website">Website</Label>
                <Input id="website" name="website" type="text" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
              </div>
              <Button type="submit" className="w-full h-12 bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold text-base" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : (<><Send className="w-4 h-4 mr-2" /> Send Message</>)}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
