import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Shield, Check, Star, Calendar, Users, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal } from "@/lib/motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const SITE_URL = "https://coachlyman.com";

const SERVICE_TYPES = [
  "Adult Day Support",
  "Residential Services",
  "Homemaker/Personal Care",
  "Non-Medical Transportation",
  "Vocational Habilitation",
  "Remote Support Services",
  "Respite Services",
  "Community Integration",
];

const ConsultingApplication = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    agency_name: "",
    years_operating: "",
    employee_count: "",
    service_types: [] as string[],
    current_challenges: "",
    monthly_revenue_range: "",
    investment_readiness: "",
  });

  const updateField = (field: string, value: any) => setForm((prev) => ({ ...prev, [field]: value }));

  const toggleService = (service: string) => {
    setForm((prev) => ({
      ...prev,
      service_types: prev.service_types.includes(service)
        ? prev.service_types.filter((s) => s !== service)
        : [...prev.service_types, service],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.agency_name) {
      toast({ title: "Please fill in required fields", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await (supabase.from("consulting_applications" as any) as any).insert({
        name: form.name,
        email: form.email,
        phone: form.phone || null,
        agency_name: form.agency_name,
        years_operating: form.years_operating || null,
        employee_count: form.employee_count || null,
        service_types: form.service_types.length ? form.service_types : null,
        current_challenges: form.current_challenges || null,
        monthly_revenue_range: form.monthly_revenue_range || null,
        investment_readiness: form.investment_readiness || null,
      }).select("id").single();
      if (error) throw error;

      // Add to broadcast contacts
      await supabase.from("broadcast_contacts" as any).upsert(
        { email: form.email, name: form.name, agency_name: form.agency_name, source: "consulting_application", tags: ["applicant", "high-ticket"] },
        { onConflict: "email" }
      );

      // Trigger notification (fire and forget)
      if (data?.id) {
        supabase.functions.invoke("notify-application", {
          body: { applicationId: data.id },
        }).catch(() => {});
      }

      setSubmitted(true);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <>
        <Helmet><title>Application Received | Coach Lyman</title></Helmet>
        <section className="min-h-screen flex items-center" style={{ background: "linear-gradient(135deg, hsl(215 40% 12%), hsl(215 45% 8%))" }}>
          <div className="container mx-auto px-4 py-16">
            <motion.div variants={staggerContainer(0.12)} initial="hidden" animate="visible" className="max-w-lg mx-auto text-center">
              <motion.div variants={fadeUp} className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-green-400" />
              </motion.div>
              <motion.h1 variants={textReveal} className="font-heading text-3xl font-bold text-white mb-4">Application Received!</motion.h1>
              <motion.p variants={fadeUp} className="text-white/70 font-body mb-8">
                Thank you, {form.name}. Our team will review your application within 48 hours. Qualified applicants will receive an email to schedule a complimentary strategy session with Dr. Montgomery.
              </motion.p>
              <motion.div variants={fadeUp} className="space-y-3">
                <Card className="border-amber-500/20 bg-amber-500/5">
                  <CardContent className="p-5">
                    <h3 className="font-heading font-bold text-white mb-2">📅 What Happens Next</h3>
                    <ol className="text-sm text-white/70 font-body space-y-1 text-left list-decimal list-inside">
                      <li>Application reviewed by our consulting team</li>
                      <li>Qualified applicants receive strategy call invitation</li>
                      <li>30-minute consultation with Dr. Montgomery</li>
                      <li>Custom implementation plan presented</li>
                    </ol>
                  </CardContent>
                </Card>
                <div className="flex gap-3 justify-center pt-4">
                  <Button onClick={() => navigate("/compliance-scorecard")} variant="outline" className="border-white/20 text-white hover:bg-white/10">
                    Take the Compliance Scorecard
                  </Button>
                  <Button onClick={() => navigate("/")} variant="ghost" className="text-white/60">
                    Return Home
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Apply — Focused Driven Compliance Accelerator | Coach Lyman</title>
        <meta name="description" content="Apply for the Focused Driven Compliance Accelerator consulting program. Limited to 10 agencies per cohort." />
        <link rel="canonical" href={`${SITE_URL}/apply`} />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <section className="min-h-screen py-16" style={{ background: "linear-gradient(135deg, hsl(215 40% 12%), hsl(215 45% 8%))" }}>
        <div className="container mx-auto px-4">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-4xl mx-auto">
            <div className="grid lg:grid-cols-5 gap-10">
              {/* Left - Info */}
              <motion.div variants={fadeUp} className="lg:col-span-2">
                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 mb-4">APPLICATION</Badge>
                <h1 className="font-heading text-3xl font-bold text-white mb-4">Compliance Accelerator Application</h1>
                <p className="text-white/60 font-body mb-8">
                  This application helps us understand your agency's current challenges and determine if the Accelerator program is the right fit for your goals.
                </p>

                <div className="space-y-4 mb-8">
                  {[
                    { icon: Shield, text: "6-month expert consulting engagement" },
                    { icon: Users, text: "Limited to 10 agencies per cohort" },
                    { icon: Calendar, text: "Applications reviewed within 48 hours" },
                    { icon: Award, text: "Led by Dr. Lyman Montgomery" },
                  ].map(({ icon: Icon, text }) => (
                    <div key={text} className="flex items-center gap-3 text-sm font-body text-white/70">
                      <Icon className="w-5 h-5 text-amber-400 flex-shrink-0" />
                      {text}
                    </div>
                  ))}
                </div>

                {/* Testimonial */}
                <Card className="border-white/10 bg-white/5">
                  <CardContent className="p-5">
                    <div className="flex gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />)}
                    </div>
                    <p className="text-white/70 text-xs font-body italic mb-2">
                      "The consulting program paid for itself in the first month through billing accuracy improvements alone."
                    </p>
                    <p className="text-white/50 text-xs font-body">— Agency Owner, Ohio</p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Right - Form */}
              <motion.div variants={fadeUp} className="lg:col-span-3">
                <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
                  <CardContent className="p-6 md:p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-white/70 text-xs">Full Name *</Label>
                          <Input value={form.name} onChange={(e) => updateField("name", e.target.value)} className="mt-1 bg-white/10 border-white/20 text-white placeholder:text-white/30" placeholder="Dr. Jane Smith" required />
                        </div>
                        <div>
                          <Label className="text-white/70 text-xs">Work Email *</Label>
                          <Input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} className="mt-1 bg-white/10 border-white/20 text-white placeholder:text-white/30" placeholder="jane@agency.com" required />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-white/70 text-xs">Phone</Label>
                          <Input value={form.phone} onChange={(e) => updateField("phone", e.target.value)} className="mt-1 bg-white/10 border-white/20 text-white placeholder:text-white/30" placeholder="(555) 123-4567" />
                        </div>
                        <div>
                          <Label className="text-white/70 text-xs">Agency Name *</Label>
                          <Input value={form.agency_name} onChange={(e) => updateField("agency_name", e.target.value)} className="mt-1 bg-white/10 border-white/20 text-white placeholder:text-white/30" placeholder="ABC Provider Services" required />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-white/70 text-xs">Years in Operation</Label>
                          <Select value={form.years_operating} onValueChange={(v) => updateField("years_operating", v)}>
                            <SelectTrigger className="mt-1 bg-white/10 border-white/20 text-white"><SelectValue placeholder="Select" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="less-than-1">Less than 1 year</SelectItem>
                              <SelectItem value="1-3">1-3 years</SelectItem>
                              <SelectItem value="3-5">3-5 years</SelectItem>
                              <SelectItem value="5-10">5-10 years</SelectItem>
                              <SelectItem value="10+">10+ years</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-white/70 text-xs">Number of Employees</Label>
                          <Select value={form.employee_count} onValueChange={(v) => updateField("employee_count", v)}>
                            <SelectTrigger className="mt-1 bg-white/10 border-white/20 text-white"><SelectValue placeholder="Select" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1-10">1-10</SelectItem>
                              <SelectItem value="11-25">11-25</SelectItem>
                              <SelectItem value="26-50">26-50</SelectItem>
                              <SelectItem value="51-100">51-100</SelectItem>
                              <SelectItem value="100+">100+</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label className="text-white/70 text-xs mb-2 block">Service Types (select all that apply)</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {SERVICE_TYPES.map((st) => (
                            <label key={st} className="flex items-center gap-2 text-xs text-white/70 font-body cursor-pointer p-1.5 rounded hover:bg-white/5">
                              <Checkbox checked={form.service_types.includes(st)} onCheckedChange={() => toggleService(st)} />
                              {st}
                            </label>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label className="text-white/70 text-xs">Monthly Revenue Range</Label>
                        <Select value={form.monthly_revenue_range} onValueChange={(v) => updateField("monthly_revenue_range", v)}>
                          <SelectTrigger className="mt-1 bg-white/10 border-white/20 text-white"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="under-25k">Under $25,000</SelectItem>
                            <SelectItem value="25k-50k">$25,000 - $50,000</SelectItem>
                            <SelectItem value="50k-100k">$50,000 - $100,000</SelectItem>
                            <SelectItem value="100k-250k">$100,000 - $250,000</SelectItem>
                            <SelectItem value="250k+">$250,000+</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-white/70 text-xs">What are your biggest compliance or operational challenges right now?</Label>
                        <Textarea value={form.current_challenges} onChange={(e) => updateField("current_challenges", e.target.value)} className="mt-1 bg-white/10 border-white/20 text-white placeholder:text-white/30" rows={4} placeholder="Describe your current challenges..." />
                      </div>

                      <div>
                        <Label className="text-white/70 text-xs">Are you ready to invest $3,000-$5,000/month for expert consulting services?</Label>
                        <Select value={form.investment_readiness} onValueChange={(v) => updateField("investment_readiness", v)}>
                          <SelectTrigger className="mt-1 bg-white/10 border-white/20 text-white"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes-immediately">Yes, I'm ready to start immediately</SelectItem>
                            <SelectItem value="yes-within-30">Yes, within the next 30 days</SelectItem>
                            <SelectItem value="exploring">I'm exploring options</SelectItem>
                            <SelectItem value="need-info">I need more information first</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Button type="submit" disabled={submitting} className="w-full h-14 text-lg font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-lg">
                        {submitting ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>Submit Application <ArrowRight className="w-5 h-5 ml-2" /></>
                        )}
                      </Button>
                      <p className="text-xs text-center text-white/30 font-body">🔒 Your information is confidential and will only be used to evaluate your application.</p>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default ConsultingApplication;
