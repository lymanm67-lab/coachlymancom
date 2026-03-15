import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Palette, Plus, Save, Trash2, Star, CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface VoiceProfile {
  id: string;
  name: string;
  tone: string;
  styleNotes: string;
  vocabularyPreferences: string;
  audienceDescription: string;
  examplePhrases: string[];
  isDefault: boolean;
}

const TONES = [
  { value: "professional", label: "Professional", emoji: "💼" },
  { value: "casual", label: "Casual & Friendly", emoji: "😊" },
  { value: "inspirational", label: "Inspirational", emoji: "✨" },
  { value: "authoritative", label: "Authoritative", emoji: "🎓" },
  { value: "conversational", label: "Conversational", emoji: "💬" },
  { value: "empathetic", label: "Empathetic & Supportive", emoji: "🤗" },
  { value: "bold", label: "Bold & Direct", emoji: "🔥" },
  { value: "educational", label: "Educational", emoji: "📚" },
];

const STORAGE_KEY = "brand-voice-profiles";

function createEmptyProfile(): VoiceProfile {
  return {
    id: crypto.randomUUID(),
    name: "",
    tone: "professional",
    styleNotes: "",
    vocabularyPreferences: "",
    audienceDescription: "",
    examplePhrases: [],
    isDefault: false,
  };
}

export function BrandVoiceControls() {
  const [profiles, setProfiles] = useState<VoiceProfile[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
    return [
      {
        ...createEmptyProfile(),
        name: "Dr. Lyman - Coach",
        tone: "inspirational",
        styleNotes: "Warm, faith-centered, empowering. Speaks with authority from lived experience. References Greek organizations and fraternity/sorority life naturally.",
        vocabularyPreferences: "transformation, purpose-driven, legacy, excellence, focused driven, brotherhood, sisterhood, accountability",
        audienceDescription: "Black professionals, NPHC Greeks, agency owners, coaches, and faith-driven leaders",
        examplePhrases: ["Your purpose is bigger than your problems.", "Excellence isn't accidental — it's intentional.", "Lead from where you stand."],
        isDefault: true,
      },
    ];
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newPhrase, setNewPhrase] = useState("");

  const save = (updated: VoiceProfile[]) => {
    setProfiles(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const addProfile = () => {
    const p = createEmptyProfile();
    save([...profiles, p]);
    setEditingId(p.id);
    toast.success("New voice profile created");
  };

  const removeProfile = (id: string) => {
    save(profiles.filter(p => p.id !== id));
    if (editingId === id) setEditingId(null);
    toast.success("Profile removed");
  };

  const updateProfile = (id: string, field: keyof VoiceProfile, value: any) => {
    save(profiles.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const setDefault = (id: string) => {
    save(profiles.map(p => ({ ...p, isDefault: p.id === id })));
    toast.success("Default voice profile updated");
  };

  const addPhrase = (id: string) => {
    if (!newPhrase.trim()) return;
    const profile = profiles.find(p => p.id === id);
    if (!profile) return;
    updateProfile(id, "examplePhrases", [...profile.examplePhrases, newPhrase.trim()]);
    setNewPhrase("");
  };

  const removePhrase = (id: string, phraseIndex: number) => {
    const profile = profiles.find(p => p.id === id);
    if (!profile) return;
    updateProfile(id, "examplePhrases", profile.examplePhrases.filter((_, i) => i !== phraseIndex));
  };

  const defaultProfile = profiles.find(p => p.isDefault);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Palette className="w-5 h-5 text-primary" /> Brand Voice & Tone
        </CardTitle>
        <CardDescription>
          Define tone profiles for consistent AI-generated content across all channels.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Active profile indicator */}
        {defaultProfile && (
          <div className="p-3 rounded-lg border border-primary/20 bg-primary/5">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium">Active Voice:</span>
              <Badge variant="outline" className="text-xs">{defaultProfile.name}</Badge>
              <Badge variant="secondary" className="text-[9px]">
                {TONES.find(t => t.value === defaultProfile.tone)?.emoji} {defaultProfile.tone}
              </Badge>
            </div>
          </div>
        )}

        {/* Profiles */}
        {profiles.map(profile => {
          const isEditing = editingId === profile.id;
          return (
            <Card key={profile.id} className={`border ${profile.isDefault ? "border-primary/30" : "border-border"}`}>
              <CardContent className="pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {profile.isDefault && <Star className="w-4 h-4 text-primary fill-primary" />}
                    <span className="text-sm font-semibold">{profile.name || "Untitled Profile"}</span>
                    <Badge variant="secondary" className="text-[9px]">
                      {TONES.find(t => t.value === profile.tone)?.emoji} {profile.tone}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    {!profile.isDefault && (
                      <Button variant="ghost" size="sm" className="h-6 text-[10px]" onClick={() => setDefault(profile.id)}>
                        Set Default
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[10px]"
                      onClick={() => setEditingId(isEditing ? null : profile.id)}
                    >
                      {isEditing ? "Close" : "Edit"}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => removeProfile(profile.id)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                {isEditing && (
                  <div className="space-y-3 pt-2 border-t">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Profile Name</Label>
                        <Input value={profile.name} onChange={e => updateProfile(profile.id, "name", e.target.value)} className="h-8 text-xs" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Tone</Label>
                        <Select value={profile.tone} onValueChange={v => updateProfile(profile.id, "tone", v)}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {TONES.map(t => (
                              <SelectItem key={t.value} value={t.value} className="text-xs">{t.emoji} {t.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs">Style Notes</Label>
                      <Textarea
                        value={profile.styleNotes}
                        onChange={e => updateProfile(profile.id, "styleNotes", e.target.value)}
                        className="text-xs min-h-[60px]"
                        placeholder="Describe the writing style, personality, and approach..."
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs">Target Audience</Label>
                      <Input
                        value={profile.audienceDescription}
                        onChange={e => updateProfile(profile.id, "audienceDescription", e.target.value)}
                        className="h-8 text-xs"
                        placeholder="Who is this voice for?"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs">Key Vocabulary & Phrases</Label>
                      <Input
                        value={profile.vocabularyPreferences}
                        onChange={e => updateProfile(profile.id, "vocabularyPreferences", e.target.value)}
                        className="h-8 text-xs"
                        placeholder="Comma-separated words and phrases to use often"
                      />
                    </div>

                    {/* Example phrases */}
                    <div className="space-y-1">
                      <Label className="text-xs">Signature Phrases</Label>
                      <div className="flex flex-wrap gap-1 mb-1">
                        {profile.examplePhrases.map((phrase, i) => (
                          <Badge key={i} variant="secondary" className="text-[10px] gap-1">
                            "{phrase}"
                            <button className="ml-1 text-muted-foreground hover:text-foreground" onClick={() => removePhrase(profile.id, i)}>×</button>
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-1">
                        <Input
                          value={newPhrase}
                          onChange={e => setNewPhrase(e.target.value)}
                          onKeyDown={e => e.key === "Enter" && addPhrase(profile.id)}
                          className="h-7 text-xs"
                          placeholder="Add a signature phrase..."
                        />
                        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => addPhrase(profile.id)}>
                          Add
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {!isEditing && profile.styleNotes && (
                  <p className="text-[11px] text-muted-foreground">{profile.styleNotes.substring(0, 120)}...</p>
                )}
              </CardContent>
            </Card>
          );
        })}

        <Button variant="outline" size="sm" onClick={addProfile} className="w-full text-xs gap-1">
          <Plus className="w-3 h-3" /> Add Voice Profile
        </Button>
      </CardContent>
    </Card>
  );
}

/** Get the active brand voice prompt instructions */
export function getActiveBrandVoicePrompt(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return "";
    const profiles: VoiceProfile[] = JSON.parse(stored);
    const active = profiles.find(p => p.isDefault) || profiles[0];
    if (!active) return "";
    return `\nBRAND VOICE: Tone: ${active.tone}. ${active.styleNotes}. Audience: ${active.audienceDescription}. Key vocabulary: ${active.vocabularyPreferences}. ${active.examplePhrases.length > 0 ? `Example phrases: "${active.examplePhrases.join('", "')}"` : ""}`;
  } catch {
    return "";
  }
}
