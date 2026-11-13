import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { MailX, CheckCircle, ArrowLeft, Heart } from "lucide-react";

const EMAIL_CATEGORIES = [
  { id: "newsletters", label: "Weekly Newsletters & Tips", description: "Compliance insights, coaching strategies, and leadership content" },
  { id: "promotions", label: "Product Launches & Offers", description: "New courses, books, and special discounts" },
  { id: "webinars", label: "Webinar Invitations", description: "Live training sessions and Q&A events" },
  { id: "sequences", label: "Educational Sequences", description: "Multi-day email courses and drip campaigns" },
  { id: "updates", label: "Important Updates", description: "Policy changes, platform updates, and announcements" },
];

export default function EmailUnsubscribe() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") || "";
  const k = searchParams.get("k") || "";
  const [step, setStep] = useState<"preferences" | "confirm" | "done" | "resubscribed" | "needLink" | "linkSent">("preferences");
  const [preferences, setPreferences] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(EMAIL_CATEGORIES.map(c => [c.id, true]))
  );
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!email) return;
    // Load existing preferences
    supabase.from("email_preferences" as any)
      .select("category, opted_in")
      .eq("email", email)
      .then(({ data }) => {
        if (data && (data as any[]).length > 0) {
          const prefs = { ...preferences };
          (data as any[]).forEach((p: any) => { prefs[p.category] = p.opted_in; });
          setPreferences(prefs);
        }
      });
  }, [email]);

  const handleUpdatePreferences = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.functions.invoke("email-track", {
        body: {
          action: "update_preferences",
          email,
          k,
          preferences: Object.entries(preferences).map(([category, opted_in]) => ({ category, opted_in })),
        },
      });
      if (error) throw error;
      toast.success("Preferences updated");
      setStep("done");
    } catch { setStep("needLink"); }
    setLoading(false);
  };

  const handleUnsubscribeAll = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.functions.invoke("email-track", {
        body: { action: "unsubscribe", email, k, reason },
      });
      if (error) throw error;
      setStep("done");
    } catch { setStep("needLink"); }
    setLoading(false);
  };

  const handleResubscribe = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.functions.invoke("email-track", {
        body: { action: "resubscribe", email, k },
      });
      if (error) throw error;
      setStep("resubscribed");
    } catch {
      setStep("needLink");
    }
    setLoading(false);
  };

  // Older links have no private key: send a fresh one to the inbox itself.
  const handleSendLink = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.functions.invoke("email-track", {
        body: { action: "send_link", email },
      });
      if (error) throw error;
      setStep("linkSent");
    } catch { toast.error("Could not send the link. Please try again."); }
    setLoading(false);
  };

  if (!email) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <MailX className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Invalid unsubscribe link. Please use the link from your email.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <Helmet><title>Email Preferences | Coach Lyman</title></Helmet>
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-background p-4">
        <Card className="max-w-lg w-full">
          {step === "preferences" && (
            <>
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <MailX className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">Email Preferences</CardTitle>
                <CardDescription>
                  Managing preferences for <strong>{email}</strong>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Choose what you'd like to receive
                  </Label>
                  {EMAIL_CATEGORIES.map(cat => (
                    <div key={cat.id} className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                      <Checkbox
                        id={cat.id}
                        checked={preferences[cat.id]}
                        onCheckedChange={(v) => setPreferences(p => ({ ...p, [cat.id]: !!v }))}
                      />
                      <div className="flex-1">
                        <label htmlFor={cat.id} className="text-sm font-medium cursor-pointer">{cat.label}</label>
                        <p className="text-xs text-muted-foreground mt-0.5">{cat.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Button onClick={handleUpdatePreferences} disabled={loading} className="w-full">
                  {loading ? "Saving..." : "Save Preferences"}
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                  <div className="relative flex justify-center text-xs"><span className="bg-card px-2 text-muted-foreground">or</span></div>
                </div>

                <Button variant="ghost" className="w-full text-destructive hover:text-destructive" onClick={() => setStep("confirm")}>
                  Unsubscribe from all emails
                </Button>
              </CardContent>
            </>
          )}

          {step === "confirm" && (
            <>
              <CardHeader className="text-center">
                <CardTitle>We're sorry to see you go</CardTitle>
                <CardDescription>You'll no longer receive any emails from Coach Lyman.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm">Help us improve — why are you unsubscribing?</Label>
                  <Textarea
                    placeholder="Optional feedback..."
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <Button variant="destructive" onClick={handleUnsubscribeAll} disabled={loading} className="w-full">
                  {loading ? "Processing..." : "Confirm Unsubscribe"}
                </Button>
                <Button variant="outline" onClick={() => setStep("preferences")} className="w-full">
                  <ArrowLeft className="h-4 w-4 mr-2" /> Go back to preferences
                </Button>
              </CardContent>
            </>
          )}

          {step === "done" && (
            <CardContent className="pt-8 pb-8 text-center space-y-4">
              <CheckCircle className="h-16 w-16 mx-auto text-green-500" />
              <h2 className="text-xl font-bold">You're all set!</h2>
              <p className="text-muted-foreground">
                Your email preferences have been updated.
              </p>
              <Button variant="outline" onClick={handleResubscribe}>
                <Heart className="h-4 w-4 mr-2" /> Changed your mind? Resubscribe
              </Button>
            </CardContent>
          )}

          {step === "needLink" && (
            <CardContent className="pt-8 pb-8 text-center space-y-4">
              <MailX className="h-12 w-12 mx-auto text-primary" />
              <h2 className="text-xl font-bold">Let's confirm it's you</h2>
              <p className="text-muted-foreground">
                To protect your inbox, changes need the private link from one of our recent emails.
                We can email a fresh link to <strong>{email}</strong> right now.
              </p>
              <Button onClick={handleSendLink} disabled={loading} className="w-full">
                {loading ? "Sending..." : "Email me a secure link"}
              </Button>
            </CardContent>
          )}

          {step === "linkSent" && (
            <CardContent className="pt-8 pb-8 text-center space-y-4">
              <CheckCircle className="h-16 w-16 mx-auto text-primary" />
              <h2 className="text-xl font-bold">Check your inbox</h2>
              <p className="text-muted-foreground">
                If <strong>{email}</strong> is on our list, a link to manage your emails is on its way. It can take a few minutes.
              </p>
            </CardContent>
          )}

          {step === "resubscribed" && (
            <CardContent className="pt-8 pb-8 text-center space-y-4">
              <Heart className="h-16 w-16 mx-auto text-primary" />
              <h2 className="text-xl font-bold">Welcome back!</h2>
              <p className="text-muted-foreground">You've been resubscribed to all emails.</p>
            </CardContent>
          )}
        </Card>

        <Card className="max-w-lg w-full">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Before you go</CardTitle>
            <CardDescription>Free tools and ideas from Dr. Lyman Montgomery</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {[
              { to: "/clarity-score", label: "Take the free Clarity Score", hint: "See where you stand in 2 minutes" },
              { to: "/podcast", label: "Listen to the latest podcast", hint: "Real talk for founders and leaders" },
              { to: "/blog", label: "Read the blog", hint: "Practical leadership and growth tips" },
            ].map((l) => (
              <Link key={l.to} to={l.to} className="block p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                <span className="text-sm font-medium">{l.label}</span>
                <span className="block text-xs text-muted-foreground">{l.hint}</span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
