import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, LogIn } from "lucide-react";
import { isPasswordLeaked } from "@/lib/password-check";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

const Login = () => {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(() => searchParams.get("email") || localStorage.getItem("remembered_email") || "");
  const isMobile = useIsMobile();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(() => searchParams.get("signup") === "true");
  const [isForgot, setIsForgot] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => !!localStorage.getItem("remembered_email"));
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({ title: "Please enter your email", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Check your email", description: "A password reset link has been sent." });
    setIsForgot(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isSignUp) {
      if (password.length < 8) {
        toast({ title: "Password too short", description: "Password must be at least 8 characters.", variant: "destructive" });
        setLoading(false);
        return;
      }
      const leaked = await isPasswordLeaked(password);
      if (leaked) {
        toast({ title: "Compromised password", description: "This password has appeared in a known data breach. Please choose a different password.", variant: "destructive" });
        setLoading(false);
        return;
      }
      const { data: signUpData, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        toast({ title: "Sign up failed", description: error.message, variant: "destructive" });
        setLoading(false);
        return;
      }

      // Track referral if ref code exists
      const refCode = searchParams.get("ref");
      if (refCode && signUpData.user) {
        try {
          // Look up referrer by code via SECURITY DEFINER RPC (RLS-safe)
          const { data: referrerId } = await supabase.rpc(
            "lookup_referrer_by_code" as any,
            { _code: refCode }
          );
          const codeRow = referrerId ? { user_id: referrerId as string } : null;

          if (codeRow && codeRow.user_id !== signUpData.user.id) {
            await supabase.from("referrals").insert({
              referrer_id: codeRow.user_id,
              referred_user_id: signUpData.user.id,
              status: "signed_up",
            });
          }
        } catch {
          // Silently fail — don't block signup
        }
      }

      // Send welcome email (fire-and-forget)
      supabase.functions.invoke("send-welcome-email", {
        body: { email, name: email.split("@")[0] },
      }).catch(() => {});

      toast({ title: "Account created! You can now sign in." });
      setIsSignUp(false);
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast({ title: "Login failed", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    if (rememberMe) {
      localStorage.setItem("remembered_email", email);
    } else {
      localStorage.removeItem("remembered_email");
    }

    // Check if user is admin — if so go to admin, otherwise go to network dashboard
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", (await supabase.auth.getUser()).data.user?.id ?? "")
      .eq("role", "admin")
      .maybeSingle();

    toast({ title: "Signed in successfully" });
    const redirectTo = searchParams.get("redirect");
    navigate(redirectTo || (roleData ? "/admin" : "/network"), { replace: true });
  };

  if (isForgot) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        {isMobile && <Header />}
        <Helmet>
          <title>Reset Password | Coach Lyman</title>
        </Helmet>
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Reset Password</CardTitle>
            <CardDescription>Enter your email to receive a reset link</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-email">Email</Label>
                <Input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Send Reset Link
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              <button onClick={() => setIsForgot(false)} className="text-primary underline">
                Back to Sign In
              </button>
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      {isMobile && <Header />}
      <Helmet>
        <title>Sign In | Coach Lyman Leadership Network</title>
      </Helmet>
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-heading">{isSignUp ? "Join the Network" : "Sign In"}</CardTitle>
          <CardDescription>{isSignUp ? "Create your Coach Lyman Leadership Network account" : "Access the Coach Lyman Leadership Network"}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            {!isSignUp && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked === true)}
                  />
                  <Label htmlFor="remember" className="text-sm font-normal cursor-pointer">
                    Remember me
                  </Label>
                </div>
                <button
                  type="button"
                  onClick={() => setIsForgot(true)}
                  className="text-sm text-primary underline"
                >
                  Forgot password?
                </button>
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <LogIn className="w-4 h-4 mr-2" />}
              {isSignUp ? "Sign Up" : "Sign In"}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-4">
            {isSignUp ? "Already have an account?" : "Need an account?"}{" "}
            <button onClick={() => setIsSignUp(!isSignUp)} className="text-primary underline">
              {isSignUp ? "Sign In" : "Sign Up"}
            </button>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
