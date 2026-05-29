import { useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { UserCircle, Mail, Key } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { PortalUser } from "@/hooks/usePortalData";

export default function PortalAccount() {
  const { user } = useOutletContext<{ user: PortalUser }>();
  const [displayName, setDisplayName] = useState(user.displayName);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const save = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: displayName })
      .eq("user_id", user.id);
    setSaving(false);
    if (error) {
      toast({ title: "Could not save", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Saved" });
    }
  };

  const resetPassword = async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else toast({ title: "Password reset email sent", description: "Check your inbox." });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold mb-1 flex items-center gap-2"><UserCircle className="w-6 h-6" /> Account</h1>
        <p className="text-sm text-muted-foreground">Manage your profile and security settings.</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="email" className="text-xs"><Mail className="w-3 h-3 inline mr-1" /> Email</Label>
            <Input id="email" value={user.email} disabled className="mt-1" />
          </div>
          <div>
            <Label htmlFor="name" className="text-xs">Display name</Label>
            <Input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="mt-1" />
          </div>
          <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Security</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" onClick={resetPassword}><Key className="w-4 h-4 mr-2" /> Send password reset email</Button>
          <div>
            <Button variant="destructive" onClick={signOut}>Sign out</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
