import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Loader2, ShieldCheck, Star, Bell, MessageSquare, Plus, Trash2, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  avatar?: string;
}

interface PurchaseNotification {
  id: string;
  name: string;
  product: string;
  location: string;
  timeAgo: string;
}

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  { id: "1", name: "Sarah M.", role: "Agency Owner", text: "Coach Lyman's compliance framework saved our agency from a critical audit finding. Worth every penny.", rating: 5 },
  { id: "2", name: "Marcus J.", role: "DODD Provider", text: "The Sacred Greeks leadership model completely transformed how I run my organization.", rating: 5 },
  { id: "3", name: "Patricia W.", role: "Home Care Director", text: "Went from surviving to thriving in 90 days. The coaching is unmatched.", rating: 5 },
];

const DEFAULT_NOTIFICATIONS: PurchaseNotification[] = [
  { id: "1", name: "David R.", product: "DODD Compliance Guide", location: "Columbus, OH", timeAgo: "2 min ago" },
  { id: "2", name: "Angela T.", product: "Leadership Accelerator", location: "Cleveland, OH", timeAgo: "5 min ago" },
  { id: "3", name: "James K.", product: "Sacred Greeks Assessment", location: "Cincinnati, OH", timeAgo: "12 min ago" },
];

const TRUST_BADGES = [
  { label: "50,000+ Leaders Coached", icon: "🎓" },
  { label: "42+ Organizations Transformed", icon: "🏢" },
  { label: "30+ Years Experience", icon: "⭐" },
  { label: "100% Satisfaction Guaranteed", icon: "✅" },
  { label: "Secure Checkout", icon: "🔒" },
  { label: "Money-Back Guarantee", icon: "💰" },
];

const SocialProofWidgets = () => {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { checking, isAdmin } = useRequireAdmin();

  const [testimonials, setTestimonials] = useState<Testimonial[]>(DEFAULT_TESTIMONIALS);
  const [notifications, setNotifications] = useState<PurchaseNotification[]>(DEFAULT_NOTIFICATIONS);
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [selectedBadges, setSelectedBadges] = useState<string[]>(["50,000+ Leaders Coached", "Secure Checkout", "Money-Back Guarantee"]);
  const [previewMode, setPreviewMode] = useState(false);
  const [activeNotif, setActiveNotif] = useState(0);

  const [newTestimonial, setNewTestimonial] = useState({ name: "", role: "", text: "", rating: 5 });

  const addTestimonial = () => {
    if (!newTestimonial.name || !newTestimonial.text) return;
    setTestimonials(prev => [...prev, { ...newTestimonial, id: crypto.randomUUID() }]);
    setNewTestimonial({ name: "", role: "", text: "", rating: 5 });
    toast({ title: "Testimonial added!" });
  };

  const toggleBadge = (label: string) => {
    setSelectedBadges(prev => prev.includes(label) ? prev.filter(b => b !== label) : [...prev, label]);
  };

  const copySnippet = (type: string) => {
    const snippets: Record<string, string> = {
      testimonials: `<TestimonialRotator testimonials={${JSON.stringify(testimonials.map(t => ({ name: t.name, role: t.role, text: t.text, rating: t.rating })), null, 2)}} />`,
      notifications: `<PurchaseNotifications enabled={${notifEnabled}} notifications={${JSON.stringify(notifications)}} />`,
      badges: `<TrustBadges badges={${JSON.stringify(selectedBadges)}} />`,
    };
    navigator.clipboard.writeText(snippets[type] || "");
    toast({ title: "Snippet copied!" });
  };

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Social Proof Widgets | Admin</title></Helmet>
      {isMobile && <Header />}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Star className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Social Proof Widgets</h1>
            <p className="text-muted-foreground">Purchase notifications, testimonials & trust badges for funnel pages</p>
          </div>
        </div>

        <Tabs defaultValue="testimonials">
          <TabsList className="mb-6">
            <TabsTrigger value="testimonials"><MessageSquare className="w-4 h-4 mr-2" />Testimonials</TabsTrigger>
            <TabsTrigger value="notifications"><Bell className="w-4 h-4 mr-2" />Purchase Popups</TabsTrigger>
            <TabsTrigger value="badges"><ShieldCheck className="w-4 h-4 mr-2" />Trust Badges</TabsTrigger>
          </TabsList>

          {/* Testimonials */}
          <TabsContent value="testimonials">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Add Testimonial</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Input placeholder="Name" value={newTestimonial.name} onChange={e => setNewTestimonial(p => ({ ...p, name: e.target.value }))} />
                    <Input placeholder="Role / Company" value={newTestimonial.role} onChange={e => setNewTestimonial(p => ({ ...p, role: e.target.value }))} />
                    <Textarea placeholder="Testimonial text..." value={newTestimonial.text} onChange={e => setNewTestimonial(p => ({ ...p, text: e.target.value }))} rows={3} />
                    <div className="flex items-center gap-2">
                      <Label>Rating:</Label>
                      {[1,2,3,4,5].map(r => (
                        <button key={r} onClick={() => setNewTestimonial(p => ({ ...p, rating: r }))} className={`text-lg ${r <= newTestimonial.rating ? 'text-yellow-500' : 'text-muted-foreground/30'}`}>★</button>
                      ))}
                    </div>
                    <Button onClick={addTestimonial} className="w-full"><Plus className="w-4 h-4 mr-2" />Add</Button>
                  </CardContent>
                </Card>
                <Button variant="outline" className="w-full" onClick={() => copySnippet("testimonials")}><Copy className="w-4 h-4 mr-2" />Copy Component Code</Button>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Preview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {testimonials.map(t => (
                    <div key={t.id} className="p-4 rounded-lg border bg-card">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">{t.name[0]}</div>
                          <div>
                            <p className="font-semibold text-sm">{t.name}</p>
                            <p className="text-xs text-muted-foreground">{t.role}</p>
                          </div>
                        </div>
                        <Button size="icon" variant="ghost" onClick={() => setTestimonials(prev => prev.filter(x => x.id !== t.id))}><Trash2 className="w-3 h-3" /></Button>
                      </div>
                      <div className="text-yellow-500 text-xs mb-1">{"★".repeat(t.rating)}{"☆".repeat(5 - t.rating)}</div>
                      <p className="text-sm text-muted-foreground italic">"{t.text}"</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Purchase Notifications */}
          <TabsContent value="notifications">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center justify-between">
                    Purchase Notifications
                    <div className="flex items-center gap-2">
                      <Label className="text-sm font-normal">Enabled</Label>
                      <Switch checked={notifEnabled} onCheckedChange={setNotifEnabled} />
                    </div>
                  </CardTitle>
                  <CardDescription>Show real-time purchase popups on funnel pages</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {notifications.map(n => (
                    <div key={n.id} className="flex items-center gap-2 p-2 rounded border">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{n.name}</p>
                        <p className="text-xs text-muted-foreground">{n.product} • {n.location}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">{n.timeAgo}</Badge>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full" onClick={() => copySnippet("notifications")}><Copy className="w-4 h-4 mr-2" />Copy Component Code</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="text-lg">Live Preview</CardTitle></CardHeader>
                <CardContent>
                  <div className="relative min-h-[200px] bg-muted/30 rounded-lg p-4">
                    <p className="text-center text-muted-foreground mb-8">Your funnel page content...</p>
                    {notifEnabled && (
                      <div className="fixed-preview animate-in slide-in-from-left bg-card border shadow-lg rounded-lg p-3 max-w-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs">🛒</div>
                          <div>
                            <p className="text-sm font-semibold">{notifications[activeNotif]?.name} just purchased</p>
                            <p className="text-xs text-muted-foreground">{notifications[activeNotif]?.product}</p>
                            <p className="text-xs text-muted-foreground">{notifications[activeNotif]?.location} • {notifications[activeNotif]?.timeAgo}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 mt-3">
                    {notifications.map((_, i) => (
                      <Button key={i} size="sm" variant={activeNotif === i ? "default" : "outline"} onClick={() => setActiveNotif(i)} className="text-xs">#{i + 1}</Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Trust Badges */}
          <TabsContent value="badges">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Select Trust Badges</CardTitle>
                  <CardDescription>Choose which badges to display on funnel pages</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {TRUST_BADGES.map(badge => (
                    <button
                      key={badge.label}
                      onClick={() => toggleBadge(badge.label)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors text-left ${selectedBadges.includes(badge.label) ? 'border-primary bg-primary/5' : 'border-border'}`}
                    >
                      <span className="text-xl">{badge.icon}</span>
                      <span className="text-sm font-medium">{badge.label}</span>
                      {selectedBadges.includes(badge.label) && <Badge className="ml-auto text-xs">Active</Badge>}
                    </button>
                  ))}
                  <Button variant="outline" className="w-full mt-4" onClick={() => copySnippet("badges")}><Copy className="w-4 h-4 mr-2" />Copy Component Code</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="text-lg">Badge Preview</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3 p-4 bg-muted/30 rounded-lg justify-center">
                    {selectedBadges.length === 0 ? (
                      <p className="text-muted-foreground text-sm">Select badges to preview</p>
                    ) : (
                      selectedBadges.map(label => {
                        const badge = TRUST_BADGES.find(b => b.label === label);
                        return (
                          <div key={label} className="flex items-center gap-2 bg-card border rounded-full px-4 py-2 shadow-sm">
                            <span>{badge?.icon}</span>
                            <span className="text-xs font-semibold">{label}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SocialProofWidgets;
