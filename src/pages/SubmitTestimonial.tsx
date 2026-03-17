import { useState } from "react";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, CheckCircle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const SubmitTestimonial = () => {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    role: "",
    service_type: "coaching",
    rating: 5,
    testimonial: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.testimonial) {
      toast.error("Please fill in all required fields");
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.from("testimonial_submissions").insert({
        name: form.name,
        email: form.email,
        company: form.company || null,
        role: form.role || null,
        service_type: form.service_type,
        rating: form.rating,
        testimonial: form.testimonial,
        source: "website",
      });
      if (error) throw error;
      setSubmitted(true);
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Helmet>
          <title>Thank You | Dr. Lyman Montgomery</title>
          <meta name="description" content="Thank you for sharing your experience with Dr. Lyman Montgomery." />
        </Helmet>
        <Header />
        <main className="container mx-auto px-4 py-20 max-w-lg text-center">
          <CheckCircle className="w-16 h-16 mx-auto mb-6 text-accent" />
          <h1 className="font-heading text-2xl font-bold mb-3">Thank You!</h1>
          <p className="text-muted-foreground font-body">Your testimonial has been submitted and is awaiting review. We truly appreciate you taking the time to share your experience.</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Share Your Experience | Dr. Lyman Montgomery</title>
        <meta name="description" content="Share your coaching, training, or compliance experience with Dr. Lyman Montgomery. Your feedback helps others make informed decisions." />
      </Helmet>
      <Header />

      <main className="container mx-auto px-4 py-12 max-w-lg">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="font-heading text-2xl">Share Your Experience</CardTitle>
            <CardDescription className="font-body">Your story inspires others on their transformation journey. We'd love to hear about your experience.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Full Name *</Label>
                  <Input className="h-9" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
                </div>
                <div>
                  <Label className="text-xs">Email *</Label>
                  <Input className="h-9" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Company</Label>
                  <Input className="h-9" value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} />
                </div>
                <div>
                  <Label className="text-xs">Your Role</Label>
                  <Input className="h-9" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} placeholder="e.g. CEO, Pastor" />
                </div>
              </div>

              <div>
                <Label className="text-xs">Service You Used</Label>
                <Select value={form.service_type} onValueChange={v => setForm(p => ({ ...p, service_type: v }))}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="coaching">Focused Driven™ Coaching</SelectItem>
                    <SelectItem value="compliance">Compliance Training</SelectItem>
                    <SelectItem value="training">Leadership Training</SelectItem>
                    <SelectItem value="speaking">Speaking Engagement</SelectItem>
                    <SelectItem value="faith">Faith-Based Leadership</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Rating</Label>
                <div className="flex gap-1 mt-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} type="button" onClick={() => setForm(p => ({ ...p, rating: n }))} className="p-1">
                      <Star className={`w-6 h-6 transition-colors ${n <= form.rating ? "fill-amber-500 text-amber-500" : "text-muted-foreground/30"}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-xs">Your Testimonial *</Label>
                <Textarea
                  value={form.testimonial}
                  onChange={e => setForm(p => ({ ...p, testimonial: e.target.value }))}
                  placeholder="Tell us about your experience, the results you achieved, and what made the biggest impact..."
                  className="min-h-[120px]"
                  required
                />
              </div>

              <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                Submit Testimonial
              </Button>

              <p className="text-[10px] text-muted-foreground text-center">
                By submitting, you agree that your testimonial may be published on our website and marketing materials.
              </p>
            </form>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default SubmitTestimonial;
