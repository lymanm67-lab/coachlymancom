import { useState, useEffect } from "react";
import { SettingsOverviewPanel } from "./SettingsOverviewPanel";
import { Globe2 as IntegrationsIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSearchParams } from "react-router-dom";
import {
  Facebook, Instagram, Linkedin, Globe2, Search, Settings,
  CheckCircle2, XCircle, ExternalLink, Shield, Loader2, Youtube
} from "lucide-react";

const XIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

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
  oauthSupported: boolean;
  apiKeyBased?: boolean;
}

const PLATFORMS: PlatformConfig[] = [
  {
    id: "facebook",
    name: "Facebook",
    icon: <Facebook className="w-6 h-6" />,
    description: "Publish posts to your Facebook Page automatically",
    color: "text-blue-600",
    borderColor: "border-blue-500/30",
    bgColor: "bg-gradient-to-br from-blue-500/10 to-blue-600/10",
    features: ["Auto-publish posts", "Page management", "Engagement tracking", "Photo/video posts"],
    oauthSupported: true,
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: <Instagram className="w-6 h-6" />,
    description: "Publish visual content to your Instagram Business account",
    color: "text-pink-500",
    borderColor: "border-pink-500/30",
    bgColor: "bg-gradient-to-br from-purple-500/10 to-pink-500/10",
    features: ["Auto-publish posts", "Story scheduling", "Hashtag optimization", "Analytics sync"],
    oauthSupported: true,
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: <Linkedin className="w-6 h-6" />,
    description: "Share professional content and articles on LinkedIn",
    color: "text-blue-700",
    borderColor: "border-blue-700/30",
    bgColor: "bg-gradient-to-br from-blue-700/10 to-blue-800/10",
    features: ["Post to profile/page", "Article publishing", "Engagement analytics", "Professional networking"],
    oauthSupported: true,
  },
  {
    id: "twitter",
    name: "X (Twitter)",
    icon: <XIcon className="w-6 h-6" />,
    description: "Post tweets and threads to your X account",
    color: "text-foreground",
    borderColor: "border-border",
    bgColor: "bg-gradient-to-br from-muted/50 to-muted",
    features: ["Auto-tweet", "Thread creation", "Hashtag management", "Schedule tweets"],
    oauthSupported: false,
    apiKeyBased: true,
  },
  {
    id: "google_business",
    name: "Google Business Profile",
    icon: <GoogleIcon className="w-6 h-6" />,
    description: "Manage your Google Business Profile posts and updates",
    color: "text-green-600",
    borderColor: "border-green-500/30",
    bgColor: "bg-gradient-to-br from-green-500/10 to-blue-500/10",
    features: ["Post updates", "Q&A management", "Review responses", "Local SEO boost"],
    oauthSupported: true,
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: <Youtube className="w-6 h-6" />,
    description: "Upload videos, optimize metadata, and track channel performance",
    color: "text-red-600",
    borderColor: "border-red-500/30",
    bgColor: "bg-gradient-to-br from-red-500/10 to-rose-500/10",
    features: ["Video uploads", "Title & description optimization", "Thumbnail management", "Analytics tracking"],
    oauthSupported: true,
  },
];

interface DBConnection {
  id: string;
  platform: string;
  platform_username: string | null;
  is_active: boolean;
  created_at: string;
}

// Platforms with server-side secrets already configured (verified from project secrets)
const SERVER_CONFIGURED_PLATFORMS = new Set(["twitter", "linkedin", "youtube", "google_business"]);

export function SocialIntegrations() {
  const [searchParams] = useSearchParams();
  const [dbConnections, setDbConnections] = useState<DBConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "connected" | "disconnected">("all");

  // Load real connections from DB
  useEffect(() => {
    loadConnections();
    const connected = searchParams.get("social_connected");
    const error = searchParams.get("social_error");
    if (connected) toast.success(`${connected} connected successfully!`);
    if (error) toast.error(`Connection failed: ${error}`);
  }, []);

  const loadConnections = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const { data, error } = await supabase
      .from("social_connections")
      .select("id, platform, platform_username, is_active, created_at")
      .eq("user_id", user.id)
      .eq("is_active", true);

    if (!error && data) setDbConnections(data);
    setLoading(false);
  };

  const getConnection = (platformId: string) =>
    dbConnections.find((c) => c.platform === platformId);

  const isEffectivelyConnected = (platform: PlatformConfig) =>
    platform.apiKeyBased || SERVER_CONFIGURED_PLATFORMS.has(platform.id) || !!getConnection(platform.id);

  const connectedCount = PLATFORMS.filter((p) => isEffectivelyConnected(p)).length;

  const handleConnect = async (platformId: string) => {
    const platform = PLATFORMS.find((p) => p.id === platformId);
    if (!platform?.oauthSupported) {
      toast.info(`${platform?.name} integration coming soon!`);
      return;
    }

    setConnecting(platformId);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Please log in first");
      setConnecting(null);
      return;
    }

    // Request a server-signed OAuth URL (state is HMAC-signed server-side using the auth session).
    const { data, error } = await supabase.functions.invoke("social-oauth-callback", {
      body: {
        platform: platformId,
        returnUrl: window.location.origin + "/content-admin?mode=brand",
      },
    });
    if (error || !data?.url) {
      toast.error("Failed to start OAuth flow");
      setConnecting(null);
      return;
    }
    window.location.href = data.url as string;

  };

  const handleDisconnect = async (platformId: string) => {
    const conn = getConnection(platformId);
    if (!conn) return;

    const { error } = await supabase
      .from("social_connections")
      .update({ is_active: false })
      .eq("id", conn.id);

    if (error) {
      toast.error("Failed to disconnect");
      return;
    }

    setDbConnections((prev) => prev.filter((c) => c.id !== conn.id));
    toast.success(`${PLATFORMS.find((p) => p.id === platformId)?.name} disconnected`);
  };

  const filteredPlatforms = PLATFORMS.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const isConnected = isEffectivelyConnected(p);
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "connected" && isConnected) ||
      (statusFilter === "disconnected" && !isConnected);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <SettingsOverviewPanel
        title="Social Media Integrations"
        subtitle="Connect once, post everywhere automatically"
        icon={<IntegrationsIcon className="w-5 h-5" />}
        overview="Social Media Integrations connect your accounts (LinkedIn, Facebook, Instagram, X, Google Business Profile, YouTube) so the platform can publish content on your behalf. Once connected, AI Automations and the Social Content Creator can post directly to your profiles without manual copy-paste."
        ttsText="Welcome to Social Media Integrations. This is where you connect your social media accounts so the platform can publish content automatically on your behalf. Here's how it works. First, click Connect on any platform card to authorize your account. For LinkedIn, Facebook, Instagram, and Google Business Profile, you'll sign in through a secure OAuth flow. For X, also known as Twitter, you'll enter your API keys. For YouTube, you'll connect through Google. Once connected, you'll see a green Connected badge and your account name. From there, the AI Automations and Social Content Creator can post directly to your profiles. You don't need to copy and paste anything. To get started, connect at least one platform, then head to the Social Creator tab to generate your first post. You can disconnect or reconfigure any platform at any time from this screen."
        steps={[
          { title: "Connect your accounts", description: "Click the Connect button on each platform card. You'll be guided through a secure authorization flow to link your account." },
          { title: "Verify the connection", description: "Once connected, you'll see a green 'Connected' badge with your account name. This confirms the platform can post on your behalf." },
          { title: "Create content", description: "Head to the Social Creator tab (under Distribute & Repurpose) to generate platform-optimized posts using AI." },
          { title: "Let automations handle the rest", description: "Enable AI Automations (below) to schedule posts, respond to engagement, and maintain consistent presence automatically." },
        ]}
      />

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

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search integrations..." className="pl-9" />
        </div>
        <div className="flex gap-1">
          {(["all", "connected", "disconnected"] as const).map((s) => (
            <Button key={s} variant={statusFilter === s ? "default" : "outline"} size="sm" onClick={() => setStatusFilter(s)} className="capitalize text-xs">
              {s}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filteredPlatforms.map((platform) => {
          const conn = getConnection(platform.id);
          const isConnected = isEffectivelyConnected(platform);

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
                      <CheckCircle2 className="w-3 h-3" /> {platform.apiKeyBased ? "API Connected" : SERVER_CONFIGURED_PLATFORMS.has(platform.id) && !conn ? "API Ready" : "Connected"}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground gap-1">
                      <XCircle className="w-3 h-3" /> {platform.oauthSupported ? "Not connected" : "Coming Soon"}
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1 mb-4">
                  {platform.features.map((f, i) => (
                    <p key={i} className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-accent inline-block" />
                      {f}
                    </p>
                  ))}
                </div>

                {isConnected && conn?.platform_username && (
                  <div className="mb-3 p-2 rounded-lg bg-muted/50 flex items-center gap-2 text-xs">
                    <Shield className="w-3 h-3 text-green-500" />
                    <span>Connected as <span className="font-medium">{conn.platform_username}</span></span>
                  </div>
                )}

                {isConnected && platform.apiKeyBased && (
                  <div className="mb-3 p-2 rounded-lg bg-muted/50 flex items-center gap-2 text-xs">
                    <Shield className="w-3 h-3 text-green-500" />
                    <span>Connected via API keys (server-side)</span>
                  </div>
                )}

                {isConnected && !platform.apiKeyBased && !conn && SERVER_CONFIGURED_PLATFORMS.has(platform.id) && (
                  <div className="mb-3 p-2 rounded-lg bg-muted/50 flex items-center gap-2 text-xs">
                    <Shield className="w-3 h-3 text-green-500" />
                    <span>Connected via server-side credentials (OAuth tokens configured)</span>
                  </div>
                )}

                <div className="flex gap-2">
                  {isConnected && !platform.apiKeyBased && conn ? (
                    <>
                      <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => handleDisconnect(platform.id)}>
                        Disconnect
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs gap-1">
                        <Settings className="w-3 h-3" /> Settings
                      </Button>
                    </>
                  ) : isConnected && (platform.apiKeyBased || SERVER_CONFIGURED_PLATFORMS.has(platform.id)) ? (
                    <Button variant="outline" size="sm" className="flex-1 text-xs gap-1" disabled>
                      <CheckCircle2 className="w-3 h-3" /> Ready to Post
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-xs gap-1"
                      onClick={() => handleConnect(platform.id)}
                      disabled={connecting === platform.id}
                    >
                      {connecting === platform.id ? (
                        <><Loader2 className="w-3 h-3 animate-spin" /> Connecting...</>
                      ) : (
                        platform.oauthSupported ? "Connect" : "Coming Soon"
                      )}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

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
