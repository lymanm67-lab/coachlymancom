import { useState, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  source?: string;
  variant?: "card" | "inline";
  className?: string;
}

const IWillLetterSignup = ({ source = "i-will-letter-page", variant = "card", className = "" }: Props) => {
  const [email, setEmail] = useState("");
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
      const { data, error } = await supabase.functions.invoke("iwill-letter-subscribe", {
        body: { email, source, company, utm },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      setStatus("success");
      setMessage("You're in. Check your inbox Thursday morning.");
      setEmail("");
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
          {/* Honeypot — hidden from humans */}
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
