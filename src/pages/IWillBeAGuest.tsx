import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle2, ArrowLeft, Mic } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import coverImg from "@/assets/podcast/iwill-cover.png";

const schema = z.object({
  name: z.string().trim().min(2, "Name required").max(200),
  email: z.string().trim().email("Valid email required").max(320),
  phone: z.string().trim().max(50).optional(),
  company: z.string().trim().max(200).optional(),
  website: z.string().trim().max(500).optional(),
  topic_pitch: z.string().trim().min(20, "Tell us more about your topic pitch").max(5000),
  bio: z.string().trim().min(20, "A short bio is required").max(2000),
  linkedin: z.string().trim().max(500).optional(),
  twitter: z.string().trim().max(500).optional(),
  why_you: z.string().trim().min(20, "Tell us why now and why you").max(2000),
  transformation_story: z.string().trim().min(20, "Share your I CAN'T to I WILL story").max(3000),
});

export default function IWillBeAGuest() {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", company: "", website: "",
    topic_pitch: "", bio: "", linkedin: "", twitter: "", why_you: "", transformation_story: "",
  });

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({ title: "Check the form", description: parsed.error.issues[0].message, variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const { linkedin, twitter, ...rest } = parsed.data;
    const { data: newId, error } = await (supabase as any).rpc("submit_guest_application", {
      _payload: {
        ...rest,
        social_links: { linkedin: linkedin || null, twitter: twitter || null },
        source: typeof window !== "undefined" ? window.location.href : null,
      },
    });
    setSubmitting(false);
    if (error) {
      toast({ title: "Submission failed", description: error.message, variant: "destructive" });
      return;
    }
    if (newId) {
      supabase.functions.invoke("podcast-notify-guest", {
        body: { application_id: newId, kind: "received" },
      }).catch(() => {});
    }
    setDone(true);
  };

  if (done) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
        <Card className="bg-card text-card-foreground border-border max-w-lg w-full">
          <CardContent className="p-10 text-center">
            <CheckCircle2 className="w-14 h-14 text-primary mx-auto mb-4" />
            <h1 className="font-heading text-2xl font-black mb-3">Application received</h1>
            <p className="text-muted-foreground mb-6">
              Thank you. We review every application personally. If your story fits, you'll hear from us within seven business days with next steps and a Riverside studio link.
            </p>
            <Link to="/podcast/i-cant-to-i-will">
              <Button variant="outline" className="border-border text-foreground hover:bg-muted">Back to the show</Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Be a Guest | From I CANT to I WILL Podcast</title>
        <meta name="description" content="Apply to be a guest on the From I CANT to I WILL Podcast with Dr. Lyman A. Montgomery." />
        <link rel="canonical" href="https://www.coachlyman.com/podcast/i-cant-to-i-will/be-a-guest" />
      </Helmet>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Link to="/podcast/i-cant-to-i-will" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to the show
        </Link>

        <div className="grid md:grid-cols-[1fr_2fr] gap-8 items-start">
          <div>
            <img src={coverImg} alt="Podcast cover" className="rounded-xl shadow-2xl mb-4" />
            <div className="space-y-3 text-sm text-muted-foreground">
              <p className="flex gap-2"><Mic className="w-4 h-4 text-primary shrink-0 mt-0.5" /> Recorded on Riverside in studio quality.</p>
              <p className="flex gap-2"><Mic className="w-4 h-4 text-primary shrink-0 mt-0.5" /> 30 to 45 minute conversation.</p>
              <p className="flex gap-2"><Mic className="w-4 h-4 text-primary shrink-0 mt-0.5" /> Distributed on Apple, Spotify, YouTube.</p>
            </div>
          </div>

          <Card className="bg-card text-card-foreground border-border">
            <CardContent className="p-6 md:p-8">
              <h1 className="font-heading text-3xl font-black mb-2">Apply to be a guest</h1>
              <p className="text-muted-foreground mb-6 font-body">Founders, coaches, operators with a real 'I can't to I will' story.</p>

              <form onSubmit={onSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full name *</Label>
                    <Input id="name" required value={form.name} onChange={update("name")} className="bg-background text-foreground border-input placeholder:text-muted-foreground mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" required value={form.email} onChange={update("email")} className="bg-background text-foreground border-input placeholder:text-muted-foreground mt-1" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" value={form.phone} onChange={update("phone")} className="bg-background text-foreground border-input placeholder:text-muted-foreground mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="company">Company / role</Label>
                    <Input id="company" value={form.company} onChange={update("company")} className="bg-background text-foreground border-input placeholder:text-muted-foreground mt-1" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="website">Website</Label>
                  <Input id="website" value={form.website} onChange={update("website")} className="bg-background text-foreground border-input placeholder:text-muted-foreground mt-1" placeholder="https://" />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input id="linkedin" value={form.linkedin} onChange={update("linkedin")} className="bg-background text-foreground border-input placeholder:text-muted-foreground mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="twitter">X / Twitter / IG</Label>
                    <Input id="twitter" value={form.twitter} onChange={update("twitter")} className="bg-background text-foreground border-input placeholder:text-muted-foreground mt-1" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="topic_pitch">Your topic pitch *</Label>
                  <Textarea id="topic_pitch" required rows={4} value={form.topic_pitch} onChange={update("topic_pitch")} className="bg-background text-foreground border-input placeholder:text-muted-foreground mt-1" placeholder="What 'I can't to I will' shift will listeners learn from you?" />
                </div>
                <div>
                  <Label htmlFor="bio">Short bio *</Label>
                  <Textarea id="bio" required rows={3} value={form.bio} onChange={update("bio")} className="bg-background text-foreground border-input placeholder:text-muted-foreground mt-1" placeholder="Who you are, what you do, key credentials." />
                </div>
                <div>
                  <Label htmlFor="why_you">Why now, why you *</Label>
                  <Textarea id="why_you" required rows={3} value={form.why_you} onChange={update("why_you")} className="bg-background text-foreground border-input placeholder:text-muted-foreground mt-1" placeholder="Why is this the right moment for your story, and why are you the right person to tell it?" />
                </div>
                <div>
                  <Label htmlFor="transformation_story">Your I CAN'T to I WILL story *</Label>
                  <Textarea id="transformation_story" required rows={4} value={form.transformation_story} onChange={update("transformation_story")} className="bg-background text-foreground border-input placeholder:text-muted-foreground mt-1" placeholder="How did you personally move from 'I can't' to 'I will', or how do you help clients make that shift? Share a specific moment or method." />
                </div>

                <Button type="submit" disabled={submitting} size="lg" className="w-full font-bold">
                  {submitting ? "Submitting..." : "Submit Application"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
