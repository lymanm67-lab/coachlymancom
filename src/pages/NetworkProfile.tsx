import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Camera, Loader2, Save, X } from "lucide-react";

const INTEREST_OPTIONS = [
  "Leadership", "Faith & Identity", "Coaching", "Compliance", "Personal Growth",
  "Public Speaking", "Greek Life", "Entrepreneurship", "Ministry", "HR & Legal",
  "Author/Writing", "Community Building",
];

const FOCUS_OPTIONS = [
  "Executive Leadership", "Team Building", "Strategic Planning", "Culture Development",
  "Faith-Driven Leadership", "Organizational Growth", "Compliance & Risk", "Youth Mentoring",
];

const NetworkProfile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [userId, setUserId] = useState<string>("");
  const [form, setForm] = useState({
    display_name: "",
    bio: "",
    professional_background: "",
    location: "",
    website: "",
    linkedin_url: "",
    avatar_url: "",
    interests: [] as string[],
    leadership_focus: [] as string[],
  });

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/login"); return; }
      setUserId(user.id);
      const { data } = await supabase.from("profiles").select("*").eq("user_id", user.id).single();
      if (data) {
        setForm({
          display_name: data.display_name || "",
          bio: data.bio || "",
          professional_background: data.professional_background || "",
          location: data.location || "",
          website: data.website || "",
          linkedin_url: data.linkedin_url || "",
          avatar_url: data.avatar_url || "",
          interests: data.interests || [],
          leadership_focus: data.leadership_focus || [],
        });
      }
      setLoading(false);
    };
    load();
  }, [navigate]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 2MB", variant: "destructive" });
      return;
    }
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${userId}/avatar.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setUploading(false);
      return;
    }
    const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(path);
    setForm(prev => ({ ...prev, avatar_url: publicUrl + "?t=" + Date.now() }));
    setUploading(false);
    toast({ title: "Photo uploaded" });
  };

  const toggleTag = (key: "interests" | "leadership_focus", value: string) => {
    setForm(prev => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter(v => v !== value)
        : [...prev[key], value],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: form.display_name,
        bio: form.bio,
        professional_background: form.professional_background,
        location: form.location,
        website: form.website,
        linkedin_url: form.linkedin_url,
        avatar_url: form.avatar_url,
        interests: form.interests,
        leadership_focus: form.leadership_focus,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);
    setSaving(false);
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Profile updated" });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Edit Profile | Coach Lyman Leadership Network</title>
      </Helmet>
      <Header />

      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4 py-8 max-w-2xl space-y-6">
          <h1 className="text-2xl font-heading font-bold text-foreground">Edit Profile</h1>

          {/* Avatar */}
          <Card>
            <CardContent className="py-6 flex items-center gap-6">
              <div className="relative group">
                <Avatar className="w-24 h-24 border-2 border-border">
                  <AvatarImage src={form.avatar_url} />
                  <AvatarFallback className="text-2xl font-heading bg-accent/20 text-accent">
                    {(form.display_name || "U").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  disabled={uploading}
                >
                  {uploading ? (
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  ) : (
                    <Camera className="w-5 h-5 text-white" />
                  )}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </div>
              <div>
                <p className="font-semibold text-foreground">{form.display_name || "Your Name"}</p>
                <p className="text-sm text-muted-foreground">Click photo to upload (max 2MB)</p>
              </div>
            </CardContent>
          </Card>

          {/* Basic Info */}
          <Card>
            <CardHeader><CardTitle className="text-lg font-heading">Basic Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Display Name</Label>
                <Input value={form.display_name} onChange={e => setForm(p => ({ ...p, display_name: e.target.value }))} maxLength={100} />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="City, State" maxLength={100} />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input value={form.website} onChange={e => setForm(p => ({ ...p, website: e.target.value }))} placeholder="https://..." maxLength={200} />
              </div>
              <div className="space-y-2">
                <Label>LinkedIn</Label>
                <Input value={form.linkedin_url} onChange={e => setForm(p => ({ ...p, linkedin_url: e.target.value }))} placeholder="https://linkedin.com/in/..." maxLength={200} />
              </div>
            </CardContent>
          </Card>

          {/* Bio & Background */}
          <Card>
            <CardHeader><CardTitle className="text-lg font-heading">About You</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Biography</Label>
                <Textarea
                  value={form.bio}
                  onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                  placeholder="Tell the community about yourself..."
                  className="min-h-[100px]"
                  maxLength={1000}
                />
                <p className="text-xs text-muted-foreground text-right">{form.bio.length}/1000</p>
              </div>
              <div className="space-y-2">
                <Label>Professional Background</Label>
                <Textarea
                  value={form.professional_background}
                  onChange={e => setForm(p => ({ ...p, professional_background: e.target.value }))}
                  placeholder="Your professional experience and expertise..."
                  className="min-h-[80px]"
                  maxLength={1000}
                />
              </div>
            </CardContent>
          </Card>

          {/* Interests */}
          <Card>
            <CardHeader><CardTitle className="text-lg font-heading">Interests</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map(tag => (
                  <Badge
                    key={tag}
                    variant={form.interests.includes(tag) ? "default" : "outline"}
                    className="cursor-pointer select-none transition-colors"
                    onClick={() => toggleTag("interests", tag)}
                  >
                    {tag}
                    {form.interests.includes(tag) && <X className="w-3 h-3 ml-1" />}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Leadership Focus */}
          <Card>
            <CardHeader><CardTitle className="text-lg font-heading">Leadership Focus Areas</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {FOCUS_OPTIONS.map(tag => (
                  <Badge
                    key={tag}
                    variant={form.leadership_focus.includes(tag) ? "default" : "outline"}
                    className="cursor-pointer select-none transition-colors"
                    onClick={() => toggleTag("leadership_focus", tag)}
                  >
                    {tag}
                    {form.leadership_focus.includes(tag) && <X className="w-3 h-3 ml-1" />}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleSave} disabled={saving} className="w-full gap-2" size="lg">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Profile
          </Button>
        </div>
      </main>
    </div>
  );
};

export default NetworkProfile;
