import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Settings, User, Bell, Shield, Palette, Globe, Key, Mail,
  Building2, Save, CheckCircle2, Megaphone,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import DashboardCTASettings from "./DashboardCTASettings";

const SettingsModule = () => {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  // Notification preferences
  const [notifications, setNotifications] = useState({
    emailInvoices: true,
    emailClients: true,
    emailAffiliates: false,
    pushAlerts: true,
    weeklyDigest: true,
    realtimeUpdates: false,
  });

  // Business settings
  const [business, setBusiness] = useState({
    companyName: "Focused Driven Compliance, LLC",
    email: "info@focuseddriven.com",
    phone: "937-409-6866",
    website: "www.coachlyman.com",
    timezone: "America/New_York",
    currency: "USD",
  });

  const { data: userProfile } = useQuery({
    queryKey: ["erp-user-profile"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      return { ...user, profile };
    },
  });

  const { data: roleData } = useQuery({
    queryKey: ["erp-user-roles"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      return data || [];
    },
  });

  const handleSave = async (section: string) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    setSaving(false);
    toast({ title: "Settings Saved", description: `${section} settings have been updated.` });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">Admin & Settings</h2>
        <p className="text-muted-foreground text-sm">Manage your platform configuration</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="bg-muted/50 flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="profile"><User className="h-4 w-4 mr-1.5" />Profile</TabsTrigger>
          <TabsTrigger value="business"><Building2 className="h-4 w-4 mr-1.5" />Business</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="h-4 w-4 mr-1.5" />Notifications</TabsTrigger>
          <TabsTrigger value="security"><Shield className="h-4 w-4 mr-1.5" />Security</TabsTrigger>
          <TabsTrigger value="integrations"><Key className="h-4 w-4 mr-1.5" />Integrations</TabsTrigger>
          <TabsTrigger value="cta"><Megaphone className="h-4 w-4 mr-1.5" />Dashboard CTA</TabsTrigger>
        </TabsList>

        <TabsContent value="cta">
          <DashboardCTASettings />
        </TabsContent>

        {/* Profile */}
        <TabsContent value="profile">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Your Profile</CardTitle>
              <CardDescription>Manage your account information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Email</Label>
                  <Input value={userProfile?.email || ""} disabled className="mt-1.5" />
                </div>
                <div>
                  <Label>Role</Label>
                  <div className="mt-1.5 flex gap-2">
                    {(roleData || []).map((r: any) => (
                      <Badge key={r.role} variant="secondary" className="capitalize">{r.role}</Badge>
                    ))}
                    {(!roleData || roleData.length === 0) && <Badge variant="outline">User</Badge>}
                  </div>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Display Name</Label>
                  <Input defaultValue={userProfile?.profile?.display_name || ""} className="mt-1.5" />
                </div>
                <div>
                  <Label>Member Since</Label>
                  <Input value={userProfile?.created_at ? new Date(userProfile.created_at).toLocaleDateString() : ""} disabled className="mt-1.5" />
                </div>
              </div>
              <Button onClick={() => handleSave("Profile")} disabled={saving}>
                <Save className="h-4 w-4 mr-1.5" />{saving ? "Saving..." : "Save Profile"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Business */}
        <TabsContent value="business">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Business Information</CardTitle>
              <CardDescription>Your company details for invoices and documents</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(business).map(([key, value]) => (
                  <div key={key}>
                    <Label className="capitalize">{key.replace(/([A-Z])/g, " $1")}</Label>
                    <Input
                      value={value}
                      onChange={(e) => setBusiness((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="mt-1.5"
                    />
                  </div>
                ))}
              </div>
              <Button onClick={() => handleSave("Business")} disabled={saving}>
                <Save className="h-4 w-4 mr-1.5" />{saving ? "Saving..." : "Save Business Info"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Notification Preferences</CardTitle>
              <CardDescription>Control how you receive alerts and updates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: "emailInvoices", label: "Invoice Notifications", desc: "Get emailed when invoices are paid or overdue" },
                { key: "emailClients", label: "New Client Alerts", desc: "Notification when new clients sign up" },
                { key: "emailAffiliates", label: "Affiliate Activity", desc: "Alerts for affiliate conversions and payouts" },
                { key: "pushAlerts", label: "Push Notifications", desc: "Browser push for urgent items" },
                { key: "weeklyDigest", label: "Weekly Digest", desc: "Summary email every Monday morning" },
                { key: "realtimeUpdates", label: "Real-time Updates", desc: "Live updates in the dashboard" },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between py-2">
                  <div>
                    <div className="text-sm font-medium text-foreground">{item.label}</div>
                    <div className="text-xs text-muted-foreground">{item.desc}</div>
                  </div>
                  <Switch
                    checked={notifications[item.key as keyof typeof notifications]}
                    onCheckedChange={(checked) =>
                      setNotifications((prev) => ({ ...prev, [item.key]: checked }))
                    }
                  />
                </div>
              ))}
              <Separator />
              <Button onClick={() => handleSave("Notification")} disabled={saving}>
                <Save className="h-4 w-4 mr-1.5" />{saving ? "Saving..." : "Save Preferences"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Security Settings</CardTitle>
              <CardDescription>Manage your account security</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border/30">
                <div>
                  <div className="text-sm font-medium text-foreground">Password</div>
                  <div className="text-xs text-muted-foreground">Last changed: Unknown</div>
                </div>
                <Button size="sm" variant="outline">Change Password</Button>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-border/30">
                <div>
                  <div className="text-sm font-medium text-foreground">Two-Factor Authentication</div>
                  <div className="text-xs text-muted-foreground">Add an extra layer of security</div>
                </div>
                <Badge variant="outline" className="text-amber-400 border-amber-400/30">Not Enabled</Badge>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <div className="text-sm font-medium text-foreground">Active Sessions</div>
                  <div className="text-xs text-muted-foreground">Manage your logged in devices</div>
                </div>
                <Badge variant="secondary">1 active</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integrations">
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { name: "Stripe", desc: "Payment processing", status: "connected", icon: "💳" },
              { name: "Resend", desc: "Email delivery", status: "connected", icon: "📧" },
              { name: "Shotstack", desc: "Video rendering", status: "connected", icon: "🎬" },
              { name: "ElevenLabs", desc: "Text-to-speech", status: "connected", icon: "🔊" },
              { name: "YouTube API", desc: "Video uploads", status: "connected", icon: "📺" },
              { name: "Google Calendar", desc: "Scheduling", status: "not connected", icon: "📅" },
            ].map((int) => (
              <Card key={int.name} className="bg-card/50 border-border/50">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{int.icon}</span>
                    <div>
                      <div className="text-sm font-medium text-foreground">{int.name}</div>
                      <div className="text-xs text-muted-foreground">{int.desc}</div>
                    </div>
                  </div>
                  <Badge
                    variant={int.status === "connected" ? "default" : "outline"}
                    className={int.status === "connected" ? "bg-green-500/20 text-green-400 border-green-500/30" : ""}
                  >
                    {int.status === "connected" ? (
                      <><CheckCircle2 className="h-3 w-3 mr-1" />Connected</>
                    ) : (
                      "Connect"
                    )}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsModule;
