import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useAutomationStates } from "@/hooks/useAutomationStates";
import {
  Zap, Share2, MapPin, Star, Building2, PenTool, Youtube, CalendarClock,
  Settings, CheckCircle2, Loader2
} from "lucide-react";

interface AutomationCard {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
  borderColor: string;
  features: string[];
  status: "active" | "inactive" | "coming_soon";
}

const AUTOMATIONS: AutomationCard[] = [
  {
    id: "social-ai",
    name: "Social AI",
    description: "Your social media on autopilot. AI creates brand-aligned posts with custom images and videos, then publishes them across all your platforms.",
    icon: <Share2 className="w-7 h-7" />,
    gradient: "from-violet-500/20 to-fuchsia-500/20",
    borderColor: "border-violet-500/30",
    features: ["Auto-generate posts", "Multi-platform publishing", "Brand voice matching", "Image & video creation"],
    status: "inactive",
  },
  {
    id: "listings-ai",
    name: "Listings AI",
    description: "Keeps your business info updated across directories and ensures your listings stay consistent everywhere.",
    icon: <MapPin className="w-7 h-7" />,
    gradient: "from-sky-500/20 to-cyan-500/20",
    borderColor: "border-sky-500/30",
    features: ["Directory sync", "NAP consistency", "Duplicate detection", "Listing optimization"],
    status: "inactive",
  },
  {
    id: "reviews-ai",
    name: "Reviews AI",
    description: "Check, connect, and sync review platforms. Respond to Google, Facebook, and more reviews from one place.",
    icon: <Star className="w-7 h-7" />,
    gradient: "from-amber-500/20 to-orange-500/20",
    borderColor: "border-amber-500/30",
    features: ["Review monitoring", "AI auto-responses", "Sentiment analysis", "Multi-platform sync"],
    status: "inactive",
  },
  {
    id: "google-business-ai",
    name: "Google Business AI",
    description: "Optimize your Google Business Profile automatically. Post updates, respond to Q&A, and boost local SEO.",
    icon: <Building2 className="w-7 h-7" />,
    gradient: "from-emerald-500/20 to-teal-500/20",
    borderColor: "border-emerald-500/30",
    features: ["GBP post automation", "Q&A management", "Photo optimization", "Local SEO insights"],
    status: "inactive",
  },
  {
    id: "blogging-ai",
    name: "Blogging AI",
    description: "Performs SEO research, writes optimized articles with images, and publishes them to your site on autopilot.",
    icon: <PenTool className="w-7 h-7" />,
    gradient: "from-rose-500/20 to-pink-500/20",
    borderColor: "border-rose-500/30",
    features: ["SEO keyword research", "Long-form article generation", "Auto image creation", "Scheduled publishing"],
    status: "inactive",
  },
  {
    id: "youtube-ai",
    name: "YouTube AI",
    description: "Auto-publish videos, optimize titles and descriptions, generate thumbnails, and track channel analytics.",
    icon: <Youtube className="w-7 h-7" />,
    gradient: "from-red-500/20 to-rose-500/20",
    borderColor: "border-red-500/30",
    features: ["Video auto-upload", "Title & description optimization", "Thumbnail generation", "Analytics tracking"],
    status: "inactive",
  },
  {
    id: "social-scheduler",
    name: "Social Scheduler",
    description: "Queue and schedule posts across all connected platforms with AI-powered optimal timing and a visual content calendar.",
    icon: <CalendarClock className="w-7 h-7" />,
    gradient: "from-indigo-500/20 to-blue-500/20",
    borderColor: "border-indigo-500/30",
    features: ["Visual content calendar", "Optimal send times", "Cross-platform queue", "Bulk scheduling"],
    status: "inactive",
  },
];

export function AIAutomations() {
  const [automationStates, setAutomationStates] = useState<Record<string, boolean>>({});
  const [settingUp, setSettingUp] = useState<string | null>(null);

  const handleToggle = (id: string) => {
    if (AUTOMATIONS.find(a => a.id === id)?.status === "coming_soon") {
      toast.info("This automation is coming soon!");
      return;
    }
    setAutomationStates(prev => {
      const newState = !prev[id];
      toast.success(`${AUTOMATIONS.find(a => a.id === id)?.name} ${newState ? "activated" : "deactivated"}`);
      return { ...prev, [id]: newState };
    });
  };

  const handleSetup = (id: string) => {
    setSettingUp(id);
    setTimeout(() => {
      setSettingUp(null);
      setAutomationStates(prev => ({ ...prev, [id]: true }));
      toast.success(`${AUTOMATIONS.find(a => a.id === id)?.name} has been configured!`);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/20">
          <Zap className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">AI Automations</h2>
          <p className="text-muted-foreground text-sm">AI-powered workflows that run your marketing activities automatically</p>
        </div>
      </div>

      {/* Automation Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {AUTOMATIONS.map((automation) => {
          const isActive = automationStates[automation.id] || false;
          const isComingSoon = automation.status === "coming_soon";

          return (
            <Card
              key={automation.id}
              className={`relative overflow-hidden border ${automation.borderColor} bg-gradient-to-br ${automation.gradient} backdrop-blur-sm transition-all hover:shadow-lg hover:shadow-primary/5`}
            >
              <CardContent className="p-5 space-y-4">
                {/* Status Badge + Toggle */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-background/50 border border-border/50">
                      {automation.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{automation.name}</h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isComingSoon ? (
                      <Badge variant="outline" className="text-amber-400 border-amber-400/30 bg-amber-400/10 text-xs">
                        Coming Soon
                      </Badge>
                    ) : isActive ? (
                      <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Active
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground border-border text-xs">
                        Inactive
                      </Badge>
                    )}
                    {!isComingSoon && (
                      <Switch
                        checked={isActive}
                        onCheckedChange={() => handleToggle(automation.id)}
                        className="data-[state=checked]:bg-emerald-500"
                      />
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-muted-foreground leading-relaxed">{automation.description}</p>

                {/* Features */}
                <div className="flex flex-wrap gap-1.5">
                  {automation.features.map((feature) => (
                    <Badge key={feature} variant="secondary" className="text-xs bg-background/40 border-border/30">
                      {feature}
                    </Badge>
                  ))}
                </div>

                {/* Action Button */}
                <div>
                  {isComingSoon ? (
                    <Button variant="outline" size="sm" disabled className="opacity-50">
                      Coming Soon
                    </Button>
                  ) : !isActive ? (
                    <Button
                      size="sm"
                      onClick={() => handleSetup(automation.id)}
                      disabled={settingUp === automation.id}
                      className="gap-1.5"
                    >
                      {settingUp === automation.id ? (
                        <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Setting up...</>
                      ) : (
                        <><Settings className="w-3.5 h-3.5" /> Setup</>
                      )}
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" className="gap-1.5">
                      <Settings className="w-3.5 h-3.5" /> Configure
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default AIAutomations;
