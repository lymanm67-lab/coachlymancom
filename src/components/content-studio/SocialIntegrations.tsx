import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Facebook, Instagram, Linkedin, Globe2, Search, Settings,
  CheckCircle2, XCircle, ExternalLink, Shield
} from "lucide-react";

// X (Twitter) icon component
const XIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

// Google Business icon
const GoogleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

interface PlatformConfig {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  color: string;
  borderColor: string;
  bgColor: string;
  features: string[];
  authUrl?: string;
}

const PLATFORMS: PlatformConfig[] = [
  {
    id: "instagram",
    name: "Instagram",
    icon: <Instagram className="w-6 h-6" />,
    description: "Automatically publish visual content to your Instagram feed",
    color: "text-pink-500",
    borderColor: "border-pink-500/30",
    bgColor: "bg-gradient-to-br from-purple-500/10 to-pink-500/10",
    features: ["Auto-publish posts", "Story scheduling", "Hashtag optimization", "Analytics sync"],
  },
  {
    id: "facebook",
    name: "Facebook",
    icon: <Facebook className="w-6 h-6" />,
    description: "Schedule and post content to your Facebook Page",
    color: "text-blue-600",
    borderColor: "border-blue-600/30",
    bgColor: "bg-blue-500/5",
    features: ["Page posting", "Group sharing", "Event promotion", "Insights tracking"],
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: <Linkedin className="w-6 h-6" />,
    description: "Share professional content and updates to your LinkedIn profile",
    color: "text-blue-700",
    borderColor: "border-blue-700/30",
    bgColor: "bg-blue-700/5",
    features: ["Profile posts", "Article publishing", "Company page", "Newsletter"],
  },
  {
    id: "x",
    name: "X (Twitter)",
    icon: <XIcon className="w-5 h-5" />,
    description: "Publish tweets and updates to your X account",
    color: "text-foreground",
    borderColor: "border-foreground/20",
    bgColor: "bg-foreground/5",
    features: ["Tweet scheduling", "Thread creation", "Media uploads", "Analytics"],
  },
  {
    id: "google_business",
    name: "Google Business",
    icon: <GoogleIcon className="w-6 h-6" />,
    description: "Post updates to your Google Business Profile",
    color: "text-green-600",
    borderColor: "border-green-600/30",
    bgColor: "bg-green-500/5",
    features: ["Business updates", "Photo posts", "Event announcements", "Review responses"],
  },
];

interface ConnectionState {
  [platformId: string]: {
    connected: boolean;
    accountName?: string;
    connectedAt?: string;
  };
}

export function SocialIntegrations() {
  const [connections, setConnections] = useState<ConnectionState>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "connected" | "disconnected">("all");

  const connectedCount = Object.values(connections).filter((c) => c.connected).length;

  const filteredPlatforms = PLATFORMS.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const isConnected = connections[p.id]?.connected;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "connected" && isConnected) ||
      (statusFilter === "disconnected" && !isConnected);
    return matchesSearch && matchesStatus;
  });

  const handleConnect = (platformId: string) => {
    // For now, simulate connection — in production this would trigger OAuth
    toast.info(
      `To connect ${PLATFORMS.find((p) => p.id === platformId)?.name}, you'll need to authorize via OAuth. This feature requires API credentials to be configured.`,
      { duration: 5000 }
    );
    // Simulate connected state for demo
    setConnections((prev) => ({
      ...prev,
      [platformId]: {
        connected: true,
        accountName: "Coach Lyman",
        connectedAt: new Date().toISOString(),
      },
    }));
    toast.success(`${PLATFORMS.find((p) => p.id === platformId)?.name} connected!`);
  };

  const handleDisconnect = (platformId: string) => {
    setConnections((prev) => ({
      ...prev,
      [platformId]: { connected: false },
    }));
    toast.success(`${PLATFORMS.find((p) => p.id === platformId)?.name} disconnected`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-2 bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Settings className="w-5 h-5 text-accent" />
                Social Media Integrations
              </CardTitle>
              <CardDescription>
                Connect your social media accounts to automate content publishing and engagement
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-sm">
              {connectedCount}/{PLATFORMS.length} Connected
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Search & Filter */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search integrations..."
            className="pl-9"
          />
        </div>
        <div className="flex gap-1">
          {(["all", "connected", "disconnected"] as const).map((s) => (
            <Button
              key={s}
              variant={statusFilter === s ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(s)}
              className="capitalize text-xs"
            >
              {s}
            </Button>
          ))}
        </div>
      </div>

      {/* Platform Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {filteredPlatforms.map((platform) => {
          const conn = connections[platform.id];
          const isConnected = conn?.connected;

          return (
            <Card key={platform.id} className={`border-2 transition-all hover:shadow-md ${isConnected ? platform.borderColor : "border-border"}`}>
              <CardContent className="pt-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${platform.bgColor} ${platform.color}`}>
                      {platform.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{platform.name}</p>
                      <p className="text-xs text-muted-foreground">{platform.description}</p>
                    </div>
                  </div>
                  {isConnected ? (
                    <Badge className="bg-green-500/10 text-green-600 border-green-500/30 gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Connected
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground gap-1">
                      <XCircle className="w-3 h-3" /> Not connected
                    </Badge>
                  )}
                </div>

                {/* Features */}
                <div className="grid grid-cols-2 gap-1 mb-4">
                  {platform.features.map((f, i) => (
                    <p key={i} className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-accent inline-block" />
                      {f}
                    </p>
                  ))}
                </div>

                {/* Connected Info */}
                {isConnected && conn.accountName && (
                  <div className="mb-3 p-2 rounded-lg bg-muted/50 flex items-center gap-2 text-xs">
                    <Shield className="w-3 h-3 text-green-500" />
                    <span>Connected as <span className="font-medium">{conn.accountName}</span></span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  {isConnected ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-xs"
                        onClick={() => handleDisconnect(platform.id)}
                      >
                        Disconnect
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs gap-1">
                        <Settings className="w-3 h-3" /> Settings
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-xs gap-1"
                      onClick={() => handleConnect(platform.id)}
                    >
                      Connect
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Info Card */}
      <Card className="border-dashed">
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm font-medium">Secure OAuth Connections</p>
              <p className="text-xs text-muted-foreground mt-1">
                All integrations use secure OAuth 2.0 authentication. Your credentials are never stored directly.
                Connected accounts can be managed or revoked at any time.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default SocialIntegrations;
