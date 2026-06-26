import { useState, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Mail, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  source?: string;
  variant?: "card" | "inline";
  className?: string;
  /** Show first name + interest + challenge fields */
  expanded?: boolean;
}

export const INTEREST_OPTIONS = [
  { value: "coaching", label: "Coaching & personal growth" },
  { value: "leadership", label: "Leadership & business growth" },
  { value: "compliance", label: "Compliance & consulting" },
  { value: "sacred-greeks", label: "Sacred Greeks, faith & culture" },
  { value: "all", label: "All of the above" },
] as const;

const IWillLetterSignup = ({ source = "i-will-letter-page", variant = "card", className = "", expanded = false }: Props) => {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [interest, setInterest] = useState<string>("all");
  const [challenge, setChallenge] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setMessage("");
    try {
      const params = new URLSearchParams(window.location.search);
      const utm = {
        source: params.get("utm_source"),
        medium: params.get("utm_medium"),
        campaign: params.get("utm_campaign"),
        term: params.get("utm_term"),
        content: params.get("utm_content"),
      };
      const interests = interest === "all"
        ? ["coaching", "leadership", "compliance", "sacred-greeks"]
        : [interest];
      const { data, error } = await supabase.functions.invoke("iwill-letter-subscribe", {
        body: {
          email,
          first_name: firstName || undefined,
          interests,
          challenge: challenge || undefined,
          source,
          company,
          utm,
        },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      setStatus("success");
      setMessage("You're in. Check your inbox for your Starter Kit and trial code.");
      setEmail("");
      setFirstName("");
      setChallenge("");
    } catch (err: any) {
      setStatus("error");
      setMessage(err?.message || "Could not subscribe. Please try again.");
    }
  };

  const wrapperClass =
    variant === "card"
      ? `rounded-2xl border border-white/10 bg-dark-section/60 p-6 sm:p-8 shadow-xl ${className}`
      : className;

  return (
    <div className={wrapperClass}>
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        {expanded && (
          <div>
            <Label htmlFor={`iwl-fn-${source}`} className="sr-only">First name</Label>
            <Input
              id={`iwl-fn-${source}`}
              type="text"
              placeholder="First name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="h-12"
              maxLength={80}
              disabled={status === "loading" || status === "success"}
            />
          </div>
        )}
        <label htmlFor={`iwl-email-${source}`} className="sr-only">Email address</label>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id={`iwl-email-${source}`}
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-9 h-12"
              disabled={status === "loading" || status === "success"}
            />
          </div>
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            name="company"
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
            aria-hidden="true"
          />
          <Button type="submit" size="lg" className="h-12 px-6" disabled={status === "loading" || status === "success"}>
            {status === "loading" ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Subscribing</>) :
             status === "success" ? (<><CheckCircle2 className="h-4 w-4 mr-2" /> Subscribed</>) :
             "Get the Letter"}
          </Button>
        </div>

        {expanded && (
          <>
            <div>
              <Label htmlFor={`iwl-int-${source}`} className="text-xs text-white/70">Primary interest</Label>
              <select
                id={`iwl-int-${source}`}
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
                className="mt-1 w-full h-11 rounded-md border border-input bg-background px-3 text-sm"
                disabled={status === "loading" || status === "success"}
              >
                {INTEREST_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor={`iwl-ch-${source}`} className="text-xs text-white/70">
                What's your biggest "I can't" right now? <span className="text-white/40">(optional)</span>
              </Label>
              <Textarea
                id={`iwl-ch-${source}`}
                value={challenge}
                onChange={(e) => setChallenge(e.target.value)}
                placeholder="The one thing keeping you stuck this season…"
                rows={3}
                maxLength={500}
                disabled={status === "loading" || status === "success"}
              />
            </div>
          </>
        )}

        <p className="text-xs text-muted-foreground">
          One short read every Thursday. No spam. Unsubscribe anytime.
        </p>
        {message && (
          <p className={`text-sm ${status === "error" ? "text-destructive" : "text-emerald-400"}`}>
            {message}
          </p>
        )}
      </form>
    </div>
  );
};

export default IWillLetterSignup;
