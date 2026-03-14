import { useState, useRef, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { BookOpen, Headphones, Play, Pause, SkipForward, SkipBack, Loader2, Download, CheckCircle, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal } from "@/lib/motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { chapters, EBOOK_TITLE, EBOOK_SUBTITLE, EBOOK_AUTHOR } from "@/lib/doddEbookContent";
import bookCover from "@/assets/book-dodd-5-systems.jpg";
import mockup from "@/assets/dodd-book-mockup.jpg";
import drLyman from "@/assets/dr-lyman-headshot.png";
import { toast } from "@/hooks/use-toast";

const DODDEbook = () => {
  const [activeChapter, setActiveChapter] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [playingChapter, setPlayingChapter] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playChapter = useCallback(async (chapterIndex: number) => {
    // Stop current audio
    if (audioRef.current) {
      audioRef.current.pause();
      URL.revokeObjectURL(audioRef.current.src);
      audioRef.current = null;
    }

    if (playingChapter === chapterIndex && isPlaying) {
      setIsPlaying(false);
      setPlayingChapter(null);
      return;
    }

    setIsLoading(true);
    setPlayingChapter(chapterIndex);
    setActiveChapter(chapterIndex);

    try {
      const chapter = chapters[chapterIndex];
      // Truncate to 5000 chars for TTS limit
      const text = `${chapter.title}. ${chapter.content}`.slice(0, 5000);

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            text,
            voiceId: "JBFqnCBsd6RMkjVDRZzb", // George - professional male voice
          }),
        }
      );

      if (!response.ok) throw new Error("TTS generation failed");

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
        // Auto-play next chapter
        if (chapterIndex < chapters.length - 1) {
          playChapter(chapterIndex + 1);
        } else {
          setPlayingChapter(null);
        }
      };

      await audio.play();
      setIsPlaying(true);
    } catch (err) {
      console.error("TTS error:", err);
      toast({ title: "Audio generation failed", description: "Please try again.", variant: "destructive" });
      setPlayingChapter(null);
    } finally {
      setIsLoading(false);
    }
  }, [playingChapter, isPlaying]);

  const togglePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const nextChapter = () => {
    if (activeChapter < chapters.length - 1) playChapter(activeChapter + 1);
  };

  const prevChapter = () => {
    if (activeChapter > 0) playChapter(activeChapter - 1);
  };

  return (
    <>
      <Helmet>
        <title>The 5 Systems Every DODD Provider Needs | Dr. Lyman Montgomery</title>
        <meta name="description" content="Download the complete ebook and audiobook: The 5 Systems Every DODD Provider Needs to Pass Reviews and Scale by Dr. Lyman Montgomery III." />
        <link rel="canonical" href="https://www.coachlyman.com/dodd-ebook" />
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Books", href: "/books" }, { label: "DODD 5 Systems Ebook" }]} />

      <main className="min-h-screen bg-background">
        {/* Hero */}
        <section className="relative py-16 md:py-24 overflow-hidden bg-gradient-to-br from-[hsl(var(--primary)/0.05)] to-background">
          <div className="container mx-auto px-4">
            <motion.div
              variants={staggerContainer(0.12)}
              initial="hidden"
              animate="visible"
              className="grid lg:grid-cols-2 gap-10 items-center max-w-6xl mx-auto"
            >
              {/* Left: Info */}
              <div>
                <motion.span variants={fadeUp} className="inline-block bg-accent/10 text-accent text-xs font-bold px-3 py-1 rounded-full font-body mb-4">
                  EBOOK + AUDIOBOOK
                </motion.span>
                <motion.h1 variants={textReveal} className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-4">
                  {EBOOK_TITLE}
                </motion.h1>
                <motion.p variants={fadeUp} className="text-lg text-muted-foreground font-body mb-3">
                  {EBOOK_SUBTITLE}
                </motion.p>
                <motion.div variants={fadeUp} className="flex items-center gap-3 mb-6">
                  <img src={drLyman} alt="Dr. Lyman Montgomery III" className="w-12 h-12 rounded-full object-cover border-2 border-accent/30" />
                  <div>
                    <p className="font-semibold font-body text-foreground text-sm">{EBOOK_AUTHOR}</p>
                    <p className="text-xs text-muted-foreground font-body">Founder, Focused Driven Compliance</p>
                  </div>
                </motion.div>

                <motion.div variants={fadeUp} className="flex flex-wrap gap-3 mb-6">
                  {["7 Chapters", "90-Day Roadmap", "Audio Narration", "Actionable Templates"].map(tag => (
                    <span key={tag} className="flex items-center gap-1.5 text-xs font-medium bg-muted px-3 py-1.5 rounded-full font-body">
                      <CheckCircle className="w-3.5 h-3.5 text-accent" />
                      {tag}
                    </span>
                  ))}
                </motion.div>

                <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                  <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold" onClick={() => window.location.href = "/funnel/focused-driven-agency"}>
                    <BookOpen className="w-4 h-4 mr-2" />
                    Get the Full Book + Bonuses
                  </Button>
                  <Button size="lg" variant="outline" className="font-semibold" onClick={() => setActiveChapter(0)}>
                    <BookOpen className="w-4 h-4 mr-2" />
                    Preview Ebook
                  </Button>
                  <Button size="lg" variant="ghost" className="font-semibold" onClick={() => playChapter(0)}>
                    <Headphones className="w-4 h-4 mr-2" />
                    Listen Free
                  </Button>
                </motion.div>
              </div>

              {/* Right: Book cover + mockup */}
              <motion.div variants={fadeUp} className="flex justify-center">
                <div className="relative">
                  <img src={bookCover} alt="DODD 5 Systems Book Cover" className="w-64 md:w-72 rounded-xl shadow-2xl border border-border/50" />
                  <img src={mockup} alt="Ebook and audiobook mockup" className="absolute -bottom-6 -right-8 w-40 md:w-48 rounded-lg shadow-xl border border-border/50 hidden md:block" />
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Audiobook Player Bar */}
        {playingChapter !== null && (
          <div className="sticky top-0 z-40 bg-card/95 backdrop-blur border-b border-border shadow-lg">
            <div className="container mx-auto px-4 py-3 flex items-center gap-4">
              <Volume2 className="w-5 h-5 text-accent flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold font-body truncate">{chapters[playingChapter]?.title}</p>
                <p className="text-xs text-muted-foreground font-body">Chapter {playingChapter + 1} of {chapters.length}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="icon" variant="ghost" onClick={prevChapter} disabled={activeChapter === 0}>
                  <SkipBack className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="default" className="bg-accent hover:bg-accent/90" onClick={togglePlayPause} disabled={isLoading}>
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </Button>
                <Button size="icon" variant="ghost" onClick={nextChapter} disabled={activeChapter === chapters.length - 1}>
                  <SkipForward className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Content: Tabs for Read / Listen */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4 max-w-5xl">
            <Tabs defaultValue="read" className="w-full">
              <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
                <TabsTrigger value="read" className="font-body font-semibold">
                  <BookOpen className="w-4 h-4 mr-2" /> Read
                </TabsTrigger>
                <TabsTrigger value="listen" className="font-body font-semibold">
                  <Headphones className="w-4 h-4 mr-2" /> Listen
                </TabsTrigger>
              </TabsList>

              {/* Read Tab */}
              <TabsContent value="read">
                <div className="grid lg:grid-cols-4 gap-8">
                  {/* Chapter Nav */}
                  <div className="lg:col-span-1">
                    <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Chapters</h3>
                    <nav className="space-y-1">
                      {chapters.map((ch, i) => (
                        <button
                          key={i}
                          onClick={() => setActiveChapter(i)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm font-body transition-colors ${
                            activeChapter === i
                              ? "bg-accent/10 text-accent font-semibold"
                              : "text-muted-foreground hover:bg-muted"
                          }`}
                        >
                          {i + 1}. {ch.title.length > 40 ? ch.title.slice(0, 40) + "…" : ch.title}
                        </button>
                      ))}
                    </nav>
                  </div>

                  {/* Chapter Content */}
                  <div className="lg:col-span-3">
                    <Card>
                      <CardContent className="p-6 md:p-10">
                        <h2 className="font-heading text-2xl md:text-3xl font-bold mb-6">{chapters[activeChapter].title}</h2>
                        <div className="prose prose-lg max-w-none font-body text-foreground/90 leading-relaxed">
                          {chapters[activeChapter].content.split("\n\n").map((para, i) => (
                            <p key={i} className="mb-4 whitespace-pre-line">{para}</p>
                          ))}
                        </div>
                        <div className="flex justify-between items-center mt-8 pt-6 border-t border-border">
                          <Button variant="ghost" onClick={() => setActiveChapter(Math.max(0, activeChapter - 1))} disabled={activeChapter === 0}>
                            ← Previous
                          </Button>
                          <span className="text-sm text-muted-foreground font-body">
                            Chapter {activeChapter + 1} of {chapters.length}
                          </span>
                          <Button variant="ghost" onClick={() => setActiveChapter(Math.min(chapters.length - 1, activeChapter + 1))} disabled={activeChapter === chapters.length - 1}>
                            Next →
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              {/* Listen Tab */}
              <TabsContent value="listen">
                <div className="max-w-3xl mx-auto space-y-4">
                  <div className="flex items-center gap-4 mb-6">
                    <img src={drLyman} alt="Dr. Lyman Montgomery III" className="w-16 h-16 rounded-full object-cover border-2 border-accent/30" />
                    <div>
                      <h3 className="font-heading text-xl font-bold">Audiobook — Narrated by AI</h3>
                      <p className="text-sm text-muted-foreground font-body">Professional narration powered by ElevenLabs</p>
                    </div>
                  </div>

                  {chapters.map((ch, i) => (
                    <Card key={i} className={`transition-all ${playingChapter === i ? "border-accent/50 shadow-lg" : ""}`}>
                      <CardContent className="p-4 flex items-center gap-4">
                        <Button
                          size="icon"
                          variant={playingChapter === i ? "default" : "outline"}
                          className={playingChapter === i ? "bg-accent hover:bg-accent/90" : ""}
                          onClick={() => playChapter(i)}
                          disabled={isLoading && playingChapter === i}
                        >
                          {isLoading && playingChapter === i ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : playingChapter === i && isPlaying ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4" />
                          )}
                        </Button>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold font-body text-sm truncate">{ch.title}</p>
                          <p className="text-xs text-muted-foreground font-body">Chapter {i + 1}</p>
                        </div>
                        {playingChapter === i && isPlaying && (
                          <div className="flex gap-0.5">
                            {[1,2,3,4].map(b => (
                              <div key={b} className="w-1 bg-accent rounded-full animate-pulse" style={{ height: `${8 + Math.random() * 12}px`, animationDelay: `${b * 0.15}s` }} />
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Author Section */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <img src={drLyman} alt="Dr. Lyman Montgomery III" className="w-32 h-32 rounded-full object-cover border-4 border-accent/20 shadow-lg" />
              <div>
                <h2 className="font-heading text-2xl font-bold mb-3">About the Author</h2>
                <p className="text-muted-foreground font-body leading-relaxed">
                  Dr. Lyman Montgomery III is the founder of Focused Driven Compliance, a consultancy dedicated to helping
                  Ohio DODD providers build compliant, scalable agencies. With decades of experience in HR, compliance,
                  and organizational development, Dr. Montgomery has helped hundreds of providers pass reviews and grow
                  their operations. He is the author of 7+ published books on leadership, faith, and business transformation.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default DODDEbook;
