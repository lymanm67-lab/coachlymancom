import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const CTA_KEY = "ceo_primary";

const DashboardCTASettings = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assignedUsers, setAssignedUsers] = useState("");
  const [form, setForm] = useState({ title: "", description: "", button_text: "", url: "" });

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("dashboard_cta_settings")
        .select("title, description, button_text, url, assigned_user_ids")
        .eq("key", CTA_KEY)
        .maybeSingle();
      if (data) {
        setForm({ title: data.title, description: data.description, button_text: data.button_text, url: data.url });
        setAssignedUsers(data.assigned_user_ids.join("\n"));
      }
      setLoading(false);
    })();
  }, []);

  const handleSave = async () => {
    const assigned_user_ids = [...new Set(assignedUsers.split(/[\s,]+/).filter(Boolean))];
    if (assigned_user_ids.some(id => !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))) {
      toast({ title: "Invalid user ID", description: "Enter valid user IDs, one per line.", variant: "destructive" });
      return;
    }
    if (!form.url || !/^https?:\/\//i.test(form.url)) {
      toast({ title: "Invalid URL", description: "URL must start with http:// or https://", variant: "destructive" });
      return;
    }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("dashboard_cta_settings")
      .update({ ...form, assigned_user_ids, updated_by: user?.id })
      .eq("key", CTA_KEY);
    setSaving(false);
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "CTA Updated", description: "Dashboard CTA saved successfully." });
    }
  };

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="text-base">Dashboard CTA</CardTitle>
        <CardDescription>Configure the primary call-to-action shown on the CEO dashboard.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : (
          <>
            <div>
              <Label>Title</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="mt-1.5"
                maxLength={120}
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="mt-1.5"
                rows={2}
                maxLength={240}
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Button Text</Label>
                <Input
                  value={form.button_text}
                  onChange={(e) => setForm((p) => ({ ...p, button_text: e.target.value }))}
                  className="mt-1.5"
                  maxLength={40}
                />
              </div>
              <div>
                <Label>Funnel URL</Label>
                <Input
                  value={form.url}
                  onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
                  className="mt-1.5"
                  placeholder="https://..."
                />
              </div>
            </div>
            <div>
              <Label htmlFor="promotion-assigned-users">Assigned user IDs</Label>
              <Textarea id="promotion-assigned-users" value={assignedUsers} onChange={e => setAssignedUsers(e.target.value)} rows={3} className="mt-1.5" />
            </div>
            <Button onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4 mr-1.5" />
              {saving ? "Saving..." : "Save CTA"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default DashboardCTASettings;
