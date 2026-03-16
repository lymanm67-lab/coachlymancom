import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useSearchParams } from "react-router-dom";
import {
  Headphones, Target, Heart, BookOpen, Shield, Compass,
  Play, Clock, Star, Lock, Sparkles, ChevronRight, AudioLines,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import AudioPlayer from "@/components/audio-library/AudioPlayer";
import {
  useAudioCategories,
  useAudioTracks,
  useAudioSeries,
  useDailyWisdom,
  useListenHistory,
  useBookmarks,
  useAudioSubscription,
  type AudioTrack,
  type AudioCategory,
} from "@/hooks/useAudioLibrary";
import { cn } from "@/lib/utils";

const iconMap: Record<string, any> = {
  Target, Heart, BookOpen, Shield, Compass, Headphones,
};

const formatDuration = (s: number) => {
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
};

const AudioLibrary = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "all";
  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);

  const { data: categories } = useAudioCategories();
  const { data: tracks } = useAudioTracks(activeCategory === "all" ? undefined : activeCategory);
  const { data: series } = useAudioSeries(activeCategory === "all" ? undefined : activeCategory);
  const { data: dailyWisdom } = useDailyWisdom();
  const { data: history } = useListenHistory();
  const { data: bookmarks } = useBookmarks();
  const { tier, canAccess } = useAudioSubscription();

  const handlePlayTrack = (track: AudioTrack) => {
    if (!canAccess(track.access_tier)) {
      return; // Show upgrade prompt instead
    }
    setCurrentTrack(track);
  };

  const tierColors: Record<string, string> = {
    free: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    standard: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    premium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  };

  return (
    <>
      <Helmet>
        <title>Audio Wisdom Library | Coach Lyman</title>
        <meta name="description" content="Listen to leadership insights, audiobook narration, coaching lessons, and devotional reflections narrated by Dr. Lyman Montgomery." />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Hero */}
        <section className="relative bg-gradient-to-br from-dark-section via-dark-section to-accent/10 text-dark-section-foreground py-16 px-4 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,hsl(var(--accent)/0.15),transparent_70%)]" />
          <div className="max-w-6xl mx-auto relative z-10">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Audio Wisdom Library" }]} />
            <div className="flex items-center gap-4 mt-6">
              <div className="w-16 h-16 rounded-2xl bg-accent/20 flex items-center justify-center">
                <AudioLines className="w-8 h-8 text-accent" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-display font-bold">Audio Wisdom Library</h1>
                <p className="text-lg text-muted-foreground mt-1">
                  Leadership insights narrated by Dr. Lyman Montgomery
                </p>
              </div>
            </div>

            {/* Subscription status */}
            <div className="mt-6 flex items-center gap-3">
              <Badge className={cn("px-3 py-1 capitalize", tierColors[tier])}>
                {tier} Member
              </Badge>
              {tier === "free" && (
                <Link to="/audio-library/subscribe">
                  <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
                    <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                    Upgrade for Full Access
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
          {/* Daily Wisdom */}
          {dailyWisdom && (
            <Card className="bg-gradient-to-r from-accent/5 to-primary/5 border-accent/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-accent" />
                  <h2 className="font-display font-bold text-lg">Daily Wisdom with Dr. Lyman</h2>
                </div>
                <div
                  className="flex items-center gap-4 cursor-pointer hover:bg-accent/5 rounded-xl p-3 -m-3 transition-colors"
                  onClick={() => handlePlayTrack(dailyWisdom)}
                >
                  <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center shrink-0">
                    <Play className="w-5 h-5 text-accent ml-0.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold truncate">{dailyWisdom.title}</h3>
                    <p className="text-sm text-muted-foreground">{formatDuration(dailyWisdom.duration_seconds)}</p>
                  </div>
                  <Badge variant="outline" className="shrink-0">Today</Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Category filters */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <Button
              variant={activeCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSearchParams({})}
              className="shrink-0"
            >
              All
            </Button>
            {categories?.map((cat) => {
              const Icon = iconMap[cat.icon] || Headphones;
              return (
                <Button
                  key={cat.slug}
                  variant={activeCategory === cat.slug ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSearchParams({ category: cat.slug })}
                  className="shrink-0"
                >
                  <Icon className="w-3.5 h-3.5 mr-1.5" />
                  {cat.name}
                </Button>
              );
            })}
          </div>

          <Tabs defaultValue="tracks" className="space-y-6">
            <TabsList>
              <TabsTrigger value="tracks">All Tracks</TabsTrigger>
              <TabsTrigger value="series">Series</TabsTrigger>
              <TabsTrigger value="history">Recently Played</TabsTrigger>
              <TabsTrigger value="bookmarks">Favorites</TabsTrigger>
            </TabsList>

            <TabsContent value="tracks" className="space-y-3">
              {tracks?.length === 0 && (
                <div className="text-center py-16">
                  <AudioLines className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold">No tracks available yet</h3>
                  <p className="text-muted-foreground">Audio content is being added. Check back soon!</p>
                </div>
              )}
              {tracks?.map((track) => {
                const locked = !canAccess(track.access_tier);
                return (
                  <div
                    key={track.id}
                    onClick={() => !locked && handlePlayTrack(track)}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-xl border border-border hover:bg-muted/50 transition-colors cursor-pointer group",
                      currentTrack?.id === track.id && "bg-accent/5 border-accent/30",
                      locked && "opacity-60 cursor-not-allowed"
                    )}
                  >
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0 group-hover:bg-accent/20 transition-colors">
                      {locked ? (
                        <Lock className="w-4 h-4 text-muted-foreground" />
                      ) : currentTrack?.id === track.id ? (
                        <AudioLines className="w-4 h-4 text-accent animate-pulse" />
                      ) : (
                        <Play className="w-4 h-4 text-accent ml-0.5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium truncate text-sm">{track.title}</h4>
                      <p className="text-xs text-muted-foreground">
                        {track.content_type.replace("_", " ")} · {formatDuration(track.duration_seconds)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="outline" className={cn("text-[10px] capitalize", tierColors[track.access_tier])}>
                        {track.access_tier}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </TabsContent>

            <TabsContent value="series" className="space-y-4">
              {series?.length === 0 && (
                <div className="text-center py-16">
                  <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold">No series available yet</h3>
                  <p className="text-muted-foreground">Audio series are being curated. Check back soon!</p>
                </div>
              )}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {series?.map((s) => (
                  <Link key={s.id} to={`/audio-library/series/${s.slug}`}>
                    <Card className="hover:border-accent/30 transition-colors group h-full">
                      <CardContent className="p-5">
                        <div className="w-full aspect-square rounded-xl bg-gradient-to-br from-accent/20 to-primary/20 flex items-center justify-center mb-4">
                          {s.cover_image_url ? (
                            <img src={s.cover_image_url} alt={s.title} className="w-full h-full object-cover rounded-xl" />
                          ) : (
                            <Headphones className="w-12 h-12 text-accent/50" />
                          )}
                        </div>
                        <h3 className="font-display font-bold truncate">{s.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{s.description}</p>
                        <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                          <span>{s.track_count} tracks</span>
                          <span>{formatDuration(s.total_duration_seconds)}</span>
                          <Badge variant="outline" className={cn("ml-auto capitalize text-[10px]", tierColors[s.access_tier])}>
                            {s.access_tier}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="history" className="space-y-3">
              {(!history || history.length === 0) && (
                <div className="text-center py-16">
                  <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold">No listening history yet</h3>
                  <p className="text-muted-foreground">Start listening to see your history here.</p>
                </div>
              )}
              {history?.map((h) => (
                <div key={h.id} className="flex items-center gap-4 p-4 rounded-xl border border-border">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Play className="w-4 h-4 text-accent ml-0.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">Track</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDuration(h.progress_seconds)} listened
                      {h.completed && " · ✓ Completed"}
                    </p>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="bookmarks" className="space-y-3">
              {(!bookmarks || bookmarks.length === 0) && (
                <div className="text-center py-16">
                  <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold">No favorites yet</h3>
                  <p className="text-muted-foreground">Bookmark your favorite tracks to find them here.</p>
                </div>
              )}
              {bookmarks?.map((b: any) => (
                <div
                  key={b.id}
                  className="flex items-center gap-4 p-4 rounded-xl border border-border cursor-pointer hover:bg-muted/50"
                  onClick={() => b.audio_tracks && handlePlayTrack(b.audio_tracks)}
                >
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                    <Star className="w-4 h-4 text-accent fill-accent" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{b.audio_tracks?.title || "Track"}</p>
                    <p className="text-xs text-muted-foreground">
                      Bookmarked at {formatDuration(b.position_seconds)}
                    </p>
                  </div>
                </div>
              ))}
            </TabsContent>
          </Tabs>

          {/* Subscription CTA */}
          {tier === "free" && (
            <Card className="bg-gradient-to-r from-accent/10 via-primary/10 to-accent/5 border-accent/20">
              <CardContent className="p-8 text-center space-y-4">
                <Headphones className="w-12 h-12 text-accent mx-auto" />
                <h2 className="text-2xl font-display font-bold">Unlock the Full Audio Wisdom Library</h2>
                <p className="text-muted-foreground max-w-lg mx-auto">
                  Get unlimited access to all audiobooks, coaching lessons, daily wisdom reflections, and exclusive content narrated by Dr. Lyman Montgomery.
                </p>
                <div className="flex justify-center gap-4">
                  <Link to="/audio-library/subscribe">
                    <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                      View Plans & Subscribe
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sticky bottom player */}
        {currentTrack && (
          <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border shadow-2xl md:pl-[var(--sidebar-width,0px)]">
            <AudioPlayer
              track={currentTrack}
              tracks={tracks || undefined}
              onTrackChange={setCurrentTrack}
              className="border-0 rounded-none"
            />
          </div>
        )}
      </div>
    </>
  );
};

export default AudioLibrary;
