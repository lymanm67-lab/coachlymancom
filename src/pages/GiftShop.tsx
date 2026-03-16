import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Helmet } from "react-helmet-async";
import {
  Gift, ArrowRight, Check, Sparkles, Lock, Clock, ChevronRight, X, Package,
  TrendingUp, Volume2, VolumeX, Play, Pause, Star, Zap, Crown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer, scaleIn } from "@/lib/motion";
import { supabase } from "@/integrations/supabase/client";
import giftBoxUnwrapImg from "@/assets/gift-box-unwrap.png";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import giftHeroImg from "@/assets/gift-shop-hero.png";
import FocusResetSystem from "@/components/gift-shop/FocusResetSystem";
import SacredLivingSegment from "@/components/gift-shop/SacredLivingSegment";
import LeadershipStyleQuiz from "@/components/gift-shop/LeadershipStyleQuiz";
import FaithPurposeAssessment from "@/components/gift-shop/FaithPurposeAssessment";
import ROIPricingCalculator from "@/components/gift-shop/ROIPricingCalculator";
import DecisionMatrixTool from "@/components/gift-shop/DecisionMatrixTool";
import AICaptionGenerator from "@/components/gift-shop/AICaptionGenerator";
import {
  GIFT_SHOP_ITEMS,
  GIFT_BUNDLES,
  CATEGORY_META,
  FOLLOW_UP_RECOMMENDATIONS,
  getRecommendedGifts,
  type GiftCategory,
  type GiftShopItem,
} from "@/lib/giftShopData";

const UNLOCK_KEY = "giftshop_unlocked";
const SUB_ID_KEY = "giftshop_sub_id";

const INTERACTIVE_GIFTS: Record<string, string> = {
  focus_reset_system: "focus_reset",
  leadership_style_quiz: "leadership_quiz",
  faith_purpose_assessment: "faith_assessment",
  roi_pricing_calculator: "roi_calculator",
  decision_matrix_tool: "decision_matrix",
  ai_caption_generator: "caption_generator",
};

/* ── Per-Gift TTS Hook ── */
function useGiftTTS() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());

  const stop = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
    setPlayingId(null);
  }, []);

  const play = useCallback(async (gift: GiftShopItem) => {
    if (playingId === gift.id) { stop(); return; }
    stop();
    const cached = cacheRef.current.get(gift.id);
    if (cached) {
      const audio = new Audio(cached);
      audio.onended = () => setPlayingId(null);
      audioRef.current = audio;
      audio.play();
      setPlayingId(gift.id);
      return;
    }
    setLoadingId(gift.id);
    try {
      const text = `${gift.title}. ${gift.description}. This ${gift.type.toLowerCase()} is best for ${gift.bestFor}. It takes about ${gift.estimatedTime}. Here's what it helps you do: ${gift.resultHelps}. What's included: ${gift.includes.slice(0, 5).join(", ")}.`;
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ text, voiceId: "JBFqnCBsd6RMkjVDRZzb" }),
        }
      );
      if (!res.ok) throw new Error("TTS failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      cacheRef.current.set(gift.id, url);
      const audio = new Audio(url);
      audio.onended = () => setPlayingId(null);
      audioRef.current = audio;
      audio.play();
      setPlayingId(gift.id);
    } catch { /* silent */ } finally { setLoadingId(null); }
  }, [playingId, stop]);

  return { playingId, loadingId, play, stop };
}

/* ── Hero TTS Hook ── */
function useGiftShopTTS() {
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const play = useCallback(async () => {
    if (audioRef.current) { audioRef.current.play(); setPlaying(true); return; }
    setLoading(true);
    try {
      const text = `Welcome to the Coach Lyman Gift Shop — your personal vault of free, premium tools. Inside, you'll find interactive quizzes that reveal your leadership style, AI-powered caption generators for your social media, ROI calculators for your business, faith assessments for spiritual clarity, and so much more. Every tool is designed to help you grow — personally, in your family, in your business, and in your faith. Just enter your name and email to unlock all 24 plus gifts. Let's get started.`;
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ text, voiceId: "JBFqnCBsd6RMkjVDRZzb" }),
        }
      );
      if (!res.ok) throw new Error("TTS failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => setPlaying(false);
      audioRef.current = audio;
      audio.play();
      setPlaying(true);
    } catch { /* silent */ } finally { setLoading(false); }
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; setPlaying(false); }
  }, []);

  return { playing, loading, play, stop };
}

/* ── Floating particles for hero ── */
function FloatingParticle({ delay, x, size }: { delay: number; x: string; size: number }) {
  return (
    <motion.div
      className="absolute rounded-full bg-accent/20"
      style={{ left: x, width: size, height: size }}
      initial={{ y: "100%", opacity: 0 }}
      animate={{ y: "-100%", opacity: [0, 0.6, 0] }}
      transition={{ duration: 8, delay, repeat: Infinity, ease: "linear" }}
    />
  );
}

export default function GiftShop() {
  const { toast } = useToast();
  const tts = useGiftShopTTS();
  const giftTts = useGiftTTS();
  const [unlocked, setUnlocked] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeCategory, setActiveCategory] = useState<GiftCategory | "all">("all");
  const [selectedGift, setSelectedGift] = useState<GiftShopItem | null>(null);
  const [claimedGifts, setClaimedGifts] = useState<Set<string>>(new Set());
  const [subscriberId, setSubscriberId] = useState<string | null>(null);
  const [activeInteractive, setActiveInteractive] = useState<string | null>(null);
  const [sacredSegmentGift, setSacredSegmentGift] = useState<GiftShopItem | null>(null);
  const [sacredSegmentDone, setSacredSegmentDone] = useState(false);
  const [showBundles, setShowBundles] = useState(false);
  const [hoveredGift, setHoveredGift] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(UNLOCK_KEY);
    const storedId = localStorage.getItem(SUB_ID_KEY);
    if (stored === "true") {
      setUnlocked(true);
      if (storedId) setSubscriberId(storedId);
    }
  }, []);

  useEffect(() => {
    if (!subscriberId) return;
    supabase
      .from("gift_shop_claims")
      .select("gift_id")
      .eq("subscriber_id", subscriberId)
      .then(({ data }) => {
        if (data) setClaimedGifts(new Set(data.map((r: any) => r.gift_id)));
      });
  }, [subscriberId]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !email.trim()) {
      toast({ title: "Please fill in your name and email", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const { data: existing } = await supabase
        .from("gift_shop_subscribers")
        .select("id")
        .eq("email", email.toLowerCase().trim())
        .maybeSingle();

      let subId: string;
      if (existing) {
        subId = existing.id;
      } else {
        const { data: inserted, error } = await supabase
          .from("gift_shop_subscribers")
          .insert({ first_name: firstName.trim(), email: email.toLowerCase().trim(), tags: ["giftshop_subscriber"] })
          .select("id")
          .single();
        if (error) throw error;
        subId = inserted.id;

        await supabase.from("broadcast_contacts").upsert(
          { email: email.toLowerCase().trim(), name: firstName.trim(), source: "gift_shop", tags: ["giftshop_subscriber"], status: "active" },
          { onConflict: "email" }
        );
      }

      localStorage.setItem(UNLOCK_KEY, "true");
      localStorage.setItem(SUB_ID_KEY, subId);
      setSubscriberId(subId);
      setUnlocked(true);
      toast({ title: "🎁 Welcome to the Gift Shop!", description: "Browse and claim your gifts below." });
    } catch {
      toast({ title: "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaim = useCallback(
    async (gift: GiftShopItem) => {
      if (!subscriberId) return;
      await supabase.from("gift_shop_claims").insert({
        subscriber_id: subscriberId, gift_id: gift.id, gift_title: gift.title, category: gift.category,
      });
      const tag = `gift_${gift.id}`;
      const catTag = `interest_${gift.category}`;
      const { data: subData } = await supabase
        .from("gift_shop_subscribers")
        .select("tags, category_interests")
        .eq("id", subscriberId)
        .single();
      if (subData) {
        const tags = Array.from(new Set([...(subData.tags || []), tag, catTag]));
        const cats = Array.from(new Set([...(subData.category_interests || []), gift.category]));
        await supabase.from("gift_shop_subscribers").update({ tags, category_interests: cats }).eq("id", subscriberId);
      }
      setClaimedGifts((prev) => new Set([...prev, gift.id]));
      toast({ title: `🎁 "${gift.title}" claimed!`, description: "Enjoy this resource." });
      setSelectedGift(null);
    },
    [subscriberId, toast]
  );

  const handleGiftClick = (gift: GiftShopItem) => {
    if (gift.interactive && INTERACTIVE_GIFTS[gift.id]) {
      if (gift.sacredSegmented && !sacredSegmentDone) {
        setSacredSegmentGift(gift);
      } else {
        setActiveInteractive(gift.id);
      }
    } else if (gift.sacredSegmented && !sacredSegmentDone) {
      setSacredSegmentGift(gift);
    } else {
      setSelectedGift(gift);
    }
  };

  const filteredGifts =
    activeCategory === "all" ? GIFT_SHOP_ITEMS : GIFT_SHOP_ITEMS.filter((g) => g.category === activeCategory);

  const categories: (GiftCategory | "all")[] = ["all", "personal", "family", "business", "sacred"];

  const recommendedGifts = useMemo(() => getRecommendedGifts(claimedGifts, 3), [claimedGifts]);
  const completionPct = Math.round((claimedGifts.size / GIFT_SHOP_ITEMS.length) * 100);
  const totalGifts = GIFT_SHOP_ITEMS.length;
  const claimedCount = claimedGifts.size;

  const filteredBundles =
    activeCategory === "all" ? GIFT_BUNDLES : GIFT_BUNDLES.filter((b) => b.category === activeCategory || b.category === "all");

  return (
    <>
      <Helmet>
        <title>Gift Shop — Free Premium Tools, Quizzes & AI Generators | CoachLyman</title>
        <meta name="description" content="Unlock 24+ free interactive tools, AI generators, quizzes, swipe files, and planners for your personal life, family, and business." />
      </Helmet>
      <Header />
      <main className="min-h-screen bg-background">
        {/* ═══════════════════════════════════════════════
            HERO — Premium Gift Shop Experience
        ═══════════════════════════════════════════════ */}
        <section className="relative overflow-hidden min-h-[75vh] flex items-start" style={{ background: "var(--gradient-dark)" }}>
          {/* Animated background effects */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,hsl(26_65%_46%/0.12),transparent_60%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,hsl(270_45%_45%/0.08),transparent_50%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,hsl(16_80%_50%/0.06),transparent_50%)]" />
            {/* Floating particles */}
            <FloatingParticle delay={0} x="10%" size={6} />
            <FloatingParticle delay={2} x="25%" size={4} />
            <FloatingParticle delay={1} x="50%" size={5} />
            <FloatingParticle delay={3} x="70%" size={3} />
            <FloatingParticle delay={0.5} x="85%" size={7} />
            <FloatingParticle delay={4} x="40%" size={4} />
            <FloatingParticle delay={2.5} x="60%" size={6} />
          </div>

          {/* Decorative grid lines */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(hsl(0 0% 100%) 1px, transparent 1px), linear-gradient(90deg, hsl(0 0% 100%) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

          <div className="container mx-auto px-4 pt-4 pb-12 md:pt-6 md:pb-16 relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 items-center max-w-7xl mx-auto">
              {/* Left — Content */}
              <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
                {/* Trust badge */}
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-6">
                  <div className="flex -space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-accent text-accent" />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-dark-section-foreground/80">{totalGifts}+ Curated & Free</span>
                </motion.div>

                <h1 className="font-heading text-display md:text-display-lg lg:text-display-xl font-bold text-dark-section-foreground leading-[1.05] mb-6">
                  The Premium{" "}
                  <span className="relative inline-block">
                    <span
                      className="inline-block bg-clip-text text-transparent"
                      style={{ backgroundImage: "var(--gradient-accent)", WebkitBackgroundClip: "text", backgroundClip: "text" }}
                    >
                      Gift Shop
                    </span>
                    <motion.div className="absolute -bottom-1 left-0 right-0 h-1 rounded-full bg-[var(--gradient-accent)]"
                      initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.8, duration: 0.6 }} style={{ transformOrigin: "left" }} />
                  </span>
                </h1>

                <p className="text-lg md:text-xl text-dark-section-foreground/70 mb-4 max-w-xl leading-relaxed font-body">
                  Interactive tools, AI-powered generators, leadership quizzes, swipe files & planners — curated for your
                  personal growth, family, business, and faith journey.
                </p>
                <p className="text-sm md:text-base text-dark-section-foreground/50 mb-8 max-w-xl leading-relaxed font-body italic">
                  Unlike the generic PDFs and recycled checklists you find elsewhere, every gift here is a premium, interactive tool — built with AI, personalized to your goals, and designed to deliver real results the moment you use it.
                </p>

                {/* TTS Walkthrough Button */}
                <div className="flex flex-wrap items-center gap-4 mb-8">
                  {!unlocked ? (
                    <Button size="lg" variant="hero" className="text-base px-8 shadow-glow-strong"
                      onClick={() => document.getElementById("unlock-section")?.scrollIntoView({ behavior: "smooth" })}>
                      Unlock the Gift Shop <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  ) : (
                    <Button size="lg" variant="hero" className="text-base px-8 shadow-glow-strong"
                      onClick={() => document.getElementById("browse-section")?.scrollIntoView({ behavior: "smooth" })}>
                      Browse Your Gifts <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  )}

                  <button
                    onClick={tts.playing ? tts.stop : tts.play}
                    disabled={tts.loading}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl border border-dark-section-foreground/20 text-dark-section-foreground/70 hover:text-accent hover:border-accent/40 transition-all text-sm font-medium group"
                  >
                    {tts.loading ? (
                      <div className="w-4 h-4 border-2 border-accent/40 border-t-accent rounded-full animate-spin" />
                    ) : tts.playing ? (
                      <VolumeX className="w-4 h-4 text-accent" />
                    ) : (
                      <Volume2 className="w-4 h-4 group-hover:text-accent transition-colors" />
                    )}
                    {tts.loading ? "Loading..." : tts.playing ? "Stop Overview" : "Listen to Overview"}
                  </button>
                </div>

                {/* Quick stats */}
                <div className="flex items-center gap-6 text-sm text-dark-section-foreground/50">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-accent" />
                    <span>AI-Powered Tools</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-accent" />
                    <span>Premium Quality</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Gift className="w-4 h-4 text-accent" />
                    <span>100% Free</span>
                  </div>
                </div>
              </motion.div>

              {/* Right — Premium Animated Gift Box */}
              <div className="hidden lg:flex justify-center items-center relative h-[480px]">
                {/* Luxurious ambient glow */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    className="w-96 h-96 rounded-full blur-[100px]"
                    style={{ background: "radial-gradient(circle, hsl(40 80% 55% / 0.25), hsl(26 65% 46% / 0.15), transparent 70%)" }}
                    animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  />
                </div>

                {/* Elegant orbiting rings */}
                <motion.div className="absolute w-[400px] h-[400px] rounded-full border border-accent/8"
                  style={{ borderStyle: "dashed" }}
                  animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }} />
                <motion.div className="absolute w-[340px] h-[340px] rounded-full border border-accent/5"
                  animate={{ rotate: -360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} />

                {/* Floating gold dots on orbit */}
                {[0, 90, 180, 270].map((deg, i) => (
                  <motion.div key={`orb-${i}`} className="absolute w-2 h-2 rounded-full"
                    style={{ background: "linear-gradient(135deg, hsl(40 85% 65%), hsl(35 80% 50%))", boxShadow: "0 0 8px hsl(40 80% 55% / 0.6)" }}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                  >
                    <motion.div className="absolute" style={{ transform: `rotate(${deg}deg) translateX(200px)` }}>
                      <div className="w-2 h-2 rounded-full bg-accent/60" />
                    </motion.div>
                  </motion.div>
                ))}

                {/* Gift Box Assembly — perspective wrapper */}
                <div className="relative z-10" style={{ perspective: "800px" }}>
                  <div className="relative w-56 h-56 flex items-end justify-center">

                    {/* Sparkle burst on open */}
                    {[...Array(12)].map((_, i) => {
                      const angle = (i / 12) * 360;
                      const rad = (angle * Math.PI) / 180;
                      const isGold = i % 3 === 0;
                      return (
                        <motion.div
                          key={`spark-${i}`}
                          className="absolute rounded-full"
                          style={{
                            left: "50%", bottom: "55%",
                            width: isGold ? 6 : 4, height: isGold ? 6 : 4,
                            background: isGold
                              ? "linear-gradient(135deg, hsl(40 90% 65%), hsl(35 85% 50%))"
                              : "hsl(0 0% 100% / 0.8)",
                            boxShadow: isGold ? "0 0 10px hsl(40 80% 55% / 0.8)" : "0 0 6px hsl(0 0% 100% / 0.4)",
                          }}
                          initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                          animate={{
                            x: [0, Math.cos(rad) * 90, Math.cos(rad) * 140],
                            y: [0, Math.sin(rad) * -90, Math.sin(rad) * -140],
                            opacity: [0, 1, 0],
                            scale: [0, 1.2, 0],
                          }}
                          transition={{ duration: 2.5, delay: 1.3 + i * 0.06, repeat: Infinity, repeatDelay: 4.5, ease: "easeOut" }}
                        />
                      );
                    })}

                    {/* Inner glow reveal */}
                    <motion.div
                      className="absolute left-1/2 -translate-x-1/2 bottom-[40%] w-36 h-44 rounded-full"
                      style={{ background: "radial-gradient(ellipse, hsl(40 80% 60% / 0.6), hsl(26 65% 46% / 0.3), transparent 70%)" }}
                      initial={{ opacity: 0, scaleY: 0 }}
                      animate={{ opacity: [0, 0.9, 0.5], scaleY: [0, 1.3, 1] }}
                      transition={{ duration: 1.8, delay: 1, repeat: Infinity, repeatDelay: 4.2, ease: "easeOut" }}
                    />

                    {/* ═══ BOX BODY — Rich velvet with gold trim ═══ */}
                    <motion.div
                      className="relative w-52 h-40 rounded-xl overflow-hidden"
                      style={{
                        boxShadow: "0 20px 60px hsl(225 30% 5% / 0.5), 0 8px 20px hsl(26 65% 46% / 0.2), inset 0 1px 0 hsl(0 0% 100% / 0.1)",
                      }}
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.9, delay: 0.3, type: "spring", stiffness: 80 }}
                    >
                      {/* Deep rich base gradient */}
                      <div className="absolute inset-0" style={{ background: "linear-gradient(160deg, hsl(345 60% 30%), hsl(340 55% 22%), hsl(335 50% 18%))" }} />
                      {/* Velvet sheen */}
                      <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, hsl(0 0% 100% / 0.08) 0%, transparent 40%, hsl(0 0% 100% / 0.03) 100%)" }} />
                      {/* Subtle pattern texture */}
                      <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "repeating-linear-gradient(45deg, hsl(0 0% 100%) 0px, transparent 1px, transparent 12px, hsl(0 0% 100%) 13px)", backgroundSize: "18px 18px" }} />

                      {/* Gold vertical ribbon */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-full" style={{ background: "linear-gradient(180deg, hsl(42 85% 68%), hsl(38 80% 55%), hsl(35 75% 48%))", boxShadow: "2px 0 8px hsl(35 80% 50% / 0.3), -2px 0 8px hsl(35 80% 50% / 0.3)" }}>
                        {/* Ribbon highlight */}
                        <div className="absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-white/30 via-white/10 to-white/20" />
                        <div className="absolute inset-y-0 right-0 w-[1px] bg-black/10" />
                      </div>

                      {/* Gold horizontal ribbon */}
                      <div className="absolute top-[45%] -translate-y-1/2 left-0 w-full h-7" style={{ background: "linear-gradient(90deg, hsl(42 85% 68%), hsl(38 80% 55%), hsl(42 85% 68%))", boxShadow: "0 2px 8px hsl(35 80% 50% / 0.3), 0 -2px 8px hsl(35 80% 50% / 0.3)" }}>
                        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-white/20 via-white/30 to-white/20" />
                        <div className="absolute inset-x-0 bottom-0 h-[1px] bg-black/10" />
                      </div>

                      {/* Gold corner accents */}
                      <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 rounded-tl-md" style={{ borderColor: "hsl(40 80% 60% / 0.5)" }} />
                      <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 rounded-tr-md" style={{ borderColor: "hsl(40 80% 60% / 0.5)" }} />
                      <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 rounded-bl-md" style={{ borderColor: "hsl(40 80% 60% / 0.5)" }} />
                      <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 rounded-br-md" style={{ borderColor: "hsl(40 80% 60% / 0.5)" }} />

                      {/* Bottom shadow */}
                      <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/25 to-transparent" />
                    </motion.div>

                    {/* ═══ BOX LID — lifts elegantly ═══ */}
                    <motion.div
                      className="absolute bottom-[160px] left-1/2 w-56 h-11 rounded-t-xl overflow-hidden"
                      style={{
                        originX: 0.5, originY: 1, x: "-50%",
                        boxShadow: "0 -4px 20px hsl(225 30% 5% / 0.3), 0 2px 10px hsl(26 65% 46% / 0.15), inset 0 1px 0 hsl(0 0% 100% / 0.12)",
                      }}
                      initial={{ y: 40, opacity: 0, rotateX: 0 }}
                      animate={{
                        y: [0, -55, -45],
                        opacity: 1,
                        rotateX: [0, -30, -20],
                        rotateZ: [0, -6, -4],
                      }}
                      transition={{
                        y: { duration: 1.8, delay: 0.8, repeat: Infinity, repeatDelay: 4.2, ease: "easeOut" },
                        rotateX: { duration: 1.8, delay: 0.8, repeat: Infinity, repeatDelay: 4.2, ease: "easeOut" },
                        rotateZ: { duration: 1.8, delay: 0.8, repeat: Infinity, repeatDelay: 4.2, ease: "easeOut" },
                        opacity: { duration: 0.5, delay: 0.3 },
                      }}
                    >
                      {/* Lid gradient — matching box */}
                      <div className="absolute inset-0" style={{ background: "linear-gradient(160deg, hsl(345 60% 32%), hsl(340 55% 25%), hsl(335 50% 20%))" }} />
                      <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, hsl(0 0% 100% / 0.1) 0%, transparent 50%)" }} />
                      {/* Lid gold ribbon stripe */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-full" style={{ background: "linear-gradient(180deg, hsl(42 85% 68%), hsl(38 80% 55%))" }}>
                        <div className="absolute inset-y-0 left-0 w-[2px] bg-white/20" />
                      </div>
                      {/* Lid rim — gold edge */}
                      <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ background: "linear-gradient(90deg, hsl(42 85% 68%), hsl(38 80% 55%), hsl(42 85% 68%))" }} />
                      {/* Top bevel */}
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-white/10 via-white/20 to-white/10" />
                    </motion.div>

                    {/* ═══ LUXE BOW — elegant satin ═══ */}
                    <motion.div
                      className="absolute bottom-[192px] left-1/2 z-20"
                      style={{ x: "-50%" }}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{
                        y: [0, -55, -45],
                        scale: 1,
                        opacity: 1,
                        rotateZ: [0, -6, -4],
                      }}
                      transition={{
                        y: { duration: 1.8, delay: 0.8, repeat: Infinity, repeatDelay: 4.2, ease: "easeOut" },
                        rotateZ: { duration: 1.8, delay: 0.8, repeat: Infinity, repeatDelay: 4.2, ease: "easeOut" },
                        scale: { duration: 0.6, delay: 0.5, type: "spring" },
                        opacity: { duration: 0.3, delay: 0.5 },
                      }}
                    >
                      <div className="relative flex items-center justify-center">
                        {/* Left loop */}
                        <div className="w-10 h-7 rounded-full rotate-[-25deg] shadow-sm" style={{ background: "linear-gradient(150deg, hsl(42 90% 72%), hsl(38 85% 58%), hsl(35 80% 48%))", boxShadow: "inset 0 1px 3px hsl(0 0% 100% / 0.3), 0 2px 6px hsl(35 80% 50% / 0.4)" }} />
                        {/* Center knot */}
                        <div className="w-5 h-5 rounded-full absolute z-10 shadow-md" style={{ background: "radial-gradient(circle at 35% 35%, hsl(42 95% 75%), hsl(38 90% 60%), hsl(35 85% 50%))", boxShadow: "0 2px 8px hsl(35 80% 50% / 0.5), inset 0 1px 2px hsl(0 0% 100% / 0.4)" }} />
                        {/* Right loop */}
                        <div className="w-10 h-7 rounded-full rotate-[25deg] shadow-sm" style={{ background: "linear-gradient(30deg, hsl(42 90% 72%), hsl(38 85% 58%), hsl(35 80% 48%))", boxShadow: "inset 0 1px 3px hsl(0 0% 100% / 0.3), 0 2px 6px hsl(35 80% 50% / 0.4)" }} />
                        {/* Tail ribbons */}
                        <div className="absolute -bottom-3 left-1/2 -translate-x-[60%] w-3 h-8 rounded-b-full rotate-[-15deg]" style={{ background: "linear-gradient(180deg, hsl(42 85% 65%), hsl(38 80% 52%))" }} />
                        <div className="absolute -bottom-3 left-1/2 -translate-x-[40%] w-3 h-7 rounded-b-full rotate-[12deg]" style={{ background: "linear-gradient(180deg, hsl(42 85% 65%), hsl(38 80% 52%))" }} />
                      </div>
                    </motion.div>

                    {/* Floating gift icons emerging from box */}
                    {[
                      { icon: "✦", delay: 1.5, x: -40, y: -100 },
                      { icon: "◆", delay: 1.8, x: 35, y: -120 },
                      { icon: "★", delay: 2.1, x: -15, y: -140 },
                    ].map((item, i) => (
                      <motion.div
                        key={`float-${i}`}
                        className="absolute left-1/2 bottom-[50%] text-accent/70 text-lg font-bold"
                        initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                        animate={{
                          x: [0, item.x],
                          y: [0, item.y],
                          opacity: [0, 1, 0],
                          scale: [0, 1, 0.5],
                        }}
                        transition={{ duration: 3, delay: item.delay, repeat: Infinity, repeatDelay: 3.5, ease: "easeOut" }}
                      >
                        {item.icon}
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Floating badges around gift */}
                <motion.div className="absolute top-8 right-8 z-20"
                  animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}>
                  <div className="bg-card/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow-lg border border-border/50 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-accent" />
                    <span className="text-xs font-semibold text-foreground">AI-Powered</span>
                  </div>
                </motion.div>
                <motion.div className="absolute bottom-12 left-4 z-20"
                  animate={{ y: [0, -6, 0] }} transition={{ duration: 3.5, repeat: Infinity, delay: 1 }}>
                  <div className="bg-card/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow-lg border border-border/50 flex items-center gap-2">
                    <Gift className="w-4 h-4 text-accent" />
                    <span className="text-xs font-semibold text-foreground">{totalGifts}+ Gifts</span>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Wave divider */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 80" className="w-full h-auto" preserveAspectRatio="none">
              <path d="M0,60 C320,20 480,80 720,40 C960,0 1200,60 1440,30 L1440,80 L0,80 Z" className="fill-background" />
            </svg>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════
            CATEGORY SHOWCASE — Premium Cards
        ═══════════════════════════════════════════════ */}
        <section className="container mx-auto px-4 py-20 max-w-6xl">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
            <Badge className="mb-4 bg-accent/10 text-accent border-accent/20">
              <Package className="w-3.5 h-3.5 mr-1.5" /> Curated Collections
            </Badge>
            <h2 className="font-heading text-display md:text-display-lg font-bold text-foreground mb-4">
              {totalGifts}+ Interactive Tools & Resources
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              From AI caption generators to faith assessments — grab what you need, right when you need it.
            </p>
          </motion.div>

          <motion.div variants={staggerContainer(0.12)} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(["personal", "family", "business", "sacred"] as GiftCategory[]).map((cat) => {
              const meta = CATEGORY_META[cat];
              const Icon = meta.icon;
              const catCount = GIFT_SHOP_ITEMS.filter((g) => g.category === cat).length;
              return (
                <motion.div key={cat} variants={fadeUp}>
                  <Card
                    className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-500 cursor-pointer group relative overflow-hidden"
                    onClick={() => {
                      if (unlocked) {
                        setActiveCategory(cat);
                        document.getElementById("browse-section")?.scrollIntoView({ behavior: "smooth" });
                      } else {
                        document.getElementById("unlock-section")?.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                  >
                    {/* Gradient stripe at top */}
                    <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${meta.color}, ${meta.color}88)` }} />
                    <CardContent className="p-7 text-center">
                      <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 transition-all duration-500 group-hover:scale-110 group-hover:shadow-lg"
                        style={{ backgroundColor: `${meta.color}12`, color: meta.color }}
                      >
                        <Icon className="w-8 h-8" />
                      </div>
                      <h3 className="font-heading text-xl font-bold text-foreground mb-2">{meta.label}</h3>
                      <p className="text-sm text-muted-foreground mb-4">{meta.tagline}</p>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                        style={{ backgroundColor: `${meta.color}10`, color: meta.color }}>
                        {catCount} gifts
                        <ChevronRight className="w-3 h-3" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </section>

        {/* ═══════════════════════════════════════════════
            EMAIL UNLOCK — Luxe Gate
        ═══════════════════════════════════════════════ */}
        {!unlocked && (
          <section id="unlock-section" className="relative py-24 overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0" style={{ background: "var(--gradient-dark)" }} />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,hsl(26_65%_46%/0.08),transparent_60%)]" />

            <div className="container mx-auto px-4 max-w-xl relative z-10">
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <Card className="shadow-2xl border-accent/10 bg-card/95 backdrop-blur-sm overflow-hidden">
                  {/* Accent bar */}
                  <div className="h-1 w-full bg-[var(--gradient-accent)]" />
                  <CardContent className="p-8 md:p-10">
                    <div className="text-center mb-8">
                      <motion.div
                        className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-5"
                        animate={{ boxShadow: ["0 0 0 0 hsl(26 65% 46% / 0.2)", "0 0 0 20px hsl(26 65% 46% / 0)", "0 0 0 0 hsl(26 65% 46% / 0)"] }}
                        transition={{ duration: 2.5, repeat: Infinity }}
                      >
                        <Gift className="w-9 h-9 text-accent" />
                      </motion.div>
                      <h2 className="font-heading text-heading-lg font-bold text-foreground mb-3">Unlock {totalGifts}+ Premium Gifts</h2>
                      <p className="text-muted-foreground leading-relaxed">
                        Enter your name and email to unlock all interactive tools, AI generators, and curated resources — completely free.
                      </p>
                    </div>
                    <form onSubmit={handleUnlock} className="space-y-4">
                      <Input placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required
                        className="h-13 bg-muted/50 border-border/50 focus:border-accent text-base" />
                      <Input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required
                        className="h-13 bg-muted/50 border-border/50 focus:border-accent text-base" />
                      <label className="flex items-start gap-3 text-sm text-muted-foreground cursor-pointer">
                        <Checkbox checked={consent} onCheckedChange={(v) => setConsent(!!v)} className="mt-0.5" />
                        <span>I agree to receive free resources and occasional updates. Unsubscribe anytime.</span>
                      </label>
                      <Button type="submit" variant="hero" size="lg" className="w-full text-base shadow-glow" disabled={submitting || !consent}>
                        {submitting ? "Opening…" : "Open the Gift Shop"} <Gift className="ml-2 w-5 h-5" />
                      </Button>
                      <p className="text-xs text-center text-muted-foreground mt-2 flex items-center justify-center gap-1.5">
                        <Lock className="w-3 h-3" /> No spam. Your info stays safe.
                      </p>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════
            LOCKED PREVIEW — Enticing Sneak Peek
        ═══════════════════════════════════════════════ */}
        {!unlocked && (
          <section className="container mx-auto px-4 py-20 max-w-6xl">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="font-heading text-heading-lg md:text-display font-bold text-foreground mb-3">A Sneak Peek Inside</h2>
              <p className="text-muted-foreground">Here's a taste of what's waiting for you…</p>
            </motion.div>
            <div className="grid md:grid-cols-3 gap-6">
              {GIFT_SHOP_ITEMS.filter((g) => g.featured).slice(0, 6).map((gift, i) => {
                const catMeta = CATEGORY_META[gift.category];
                const Icon = gift.icon;
                return (
                  <motion.div key={gift.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                    <Card className="relative overflow-hidden border-0 shadow-md group">
                      {/* Blurred overlay */}
                      <div className="absolute inset-0 backdrop-blur-[3px] bg-background/50 z-10 flex items-center justify-center">
                        <motion.div className="text-center" whileHover={{ scale: 1.05 }}>
                          <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-2">
                            <Lock className="w-5 h-5 text-accent" />
                          </div>
                          <p className="text-sm font-semibold text-foreground">Unlock to access</p>
                        </motion.div>
                      </div>
                      {/* Card stripe */}
                      <div className="h-1 w-full" style={{ background: catMeta.color }} />
                      <CardContent className="p-6">
                        <Badge variant="outline" className="mb-3 text-xs">{catMeta.label} · {gift.type}</Badge>
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: `${catMeta.color}12`, color: catMeta.color }}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <h3 className="font-semibold text-foreground mb-1">{gift.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">{gift.description}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════
            BROWSE SECTION — Unlocked Premium Gallery
        ═══════════════════════════════════════════════ */}
        {unlocked && (
          <section id="browse-section" className="container mx-auto px-4 py-16 max-w-7xl">
            {/* ── Progress Tracker ── */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
              <Card className="border-0 shadow-lg overflow-hidden">
                <div className="h-1 w-full bg-[var(--gradient-accent)]" />
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-accent" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground text-sm">Your Gift Shop Journey</h3>
                        <p className="text-xs text-muted-foreground">
                          {completionPct < 25 && "You're just getting started — explore more gifts below!"}
                          {completionPct >= 25 && completionPct < 50 && "Nice momentum — keep exploring!"}
                          {completionPct >= 50 && completionPct < 75 && "You're halfway through — impressive!"}
                          {completionPct >= 75 && completionPct < 100 && "Almost there — you're a power user!"}
                          {completionPct === 100 && "🎉 You've claimed every gift — Gift Shop Champion!"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-accent">{claimedCount}</span>
                      <span className="text-sm text-muted-foreground">/{totalGifts}</span>
                    </div>
                  </div>
                  <Progress value={completionPct} className="h-2.5" />
                </CardContent>
              </Card>
            </motion.div>

            {/* ── Recommended For You ── */}
            {claimedGifts.size > 0 && recommendedGifts.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
                <div className="flex items-center gap-2 mb-5">
                  <Sparkles className="w-5 h-5 text-accent" />
                  <h3 className="font-heading text-xl font-bold text-foreground">Recommended for You</h3>
                </div>
                <div className="grid sm:grid-cols-3 gap-5">
                  {recommendedGifts.map((gift) => {
                    const catMeta = CATEGORY_META[gift.category];
                    const Icon = gift.icon;
                    return (
                      <Card key={gift.id} className="cursor-pointer border-0 shadow-md hover:shadow-xl transition-all duration-300 group overflow-hidden"
                        onClick={() => handleGiftClick(gift)}>
                        <div className="h-1 w-full" style={{ background: catMeta.color }} />
                        <CardContent className="p-5">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${catMeta.color}12`, color: catMeta.color }}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <Badge variant="outline" className="text-[10px]">{catMeta.label}</Badge>
                            <Badge className="bg-accent/10 text-accent text-[10px] border-0 ml-auto">Recommended</Badge>
                          </div>
                          <h4 className="font-semibold text-sm text-foreground group-hover:text-accent transition-colors mb-1">{gift.title}</h4>
                          <p className="text-xs text-muted-foreground line-clamp-2">{gift.description}</p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ── Category Filter Tabs ── */}
            <div className="flex flex-wrap gap-2 mb-4 justify-center">
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                const label = cat === "all"
                  ? `All Gifts (${totalGifts})`
                  : `${CATEGORY_META[cat].label} (${GIFT_SHOP_ITEMS.filter((g) => g.category === cat).length})`;
                return (
                  <Button key={cat} variant={isActive ? "default" : "outline"} size="sm"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-6 transition-all duration-300 ${isActive ? "shadow-md" : "hover:shadow-sm"}`}>
                    {label}
                  </Button>
                );
              })}
            </div>

            {/* Bundles toggle */}
            <div className="flex justify-center mb-8">
              <button onClick={() => setShowBundles(!showBundles)}
                className="flex items-center gap-2 text-xs text-muted-foreground hover:text-accent transition-colors font-medium px-4 py-2 rounded-lg hover:bg-accent/5">
                <Package className="w-3.5 h-3.5" /> {showBundles ? "Hide Bundles" : "View Gift Bundles"}
              </button>
            </div>

            {/* ── Gift Bundles ── */}
            <AnimatePresence>
              {showBundles && filteredBundles.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-12 overflow-hidden">
                  <div className="grid sm:grid-cols-2 gap-5">
                    {filteredBundles.map((bundle) => {
                      const BundleIcon = bundle.icon;
                      const bundleGifts = GIFT_SHOP_ITEMS.filter((g) => bundle.giftIds.includes(g.id));
                      const allClaimed = bundleGifts.every((g) => claimedGifts.has(g.id));
                      const claimedInBundle = bundleGifts.filter((g) => claimedGifts.has(g.id)).length;
                      return (
                        <Card key={bundle.id} className={`border-0 shadow-md overflow-hidden transition-all ${allClaimed ? "ring-2 ring-accent/30" : "hover:shadow-lg"}`}>
                          <div className="h-1 w-full bg-[var(--gradient-accent)]" />
                          <CardContent className="p-6">
                            <div className="flex items-start gap-3 mb-4">
                              <div className="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                                <BundleIcon className="w-5 h-5 text-accent" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-heading font-bold text-foreground text-sm truncate">{bundle.title}</h4>
                                  {bundle.tag && <Badge className="bg-accent text-accent-foreground text-[10px] shrink-0">{bundle.tag}</Badge>}
                                </div>
                                <p className="text-xs text-muted-foreground">{bundle.description}</p>
                              </div>
                            </div>
                            <div className="space-y-1.5 mb-4">
                              {bundleGifts.map((g) => (
                                <button key={g.id} onClick={() => handleGiftClick(g)} className="w-full flex items-center gap-2 text-xs p-2 rounded-lg hover:bg-muted/50 transition-colors text-left">
                                  {claimedGifts.has(g.id) ? <Check className="w-3.5 h-3.5 text-accent shrink-0" /> : <div className="w-3.5 h-3.5 rounded-full border-2 border-border shrink-0" />}
                                  <span className={claimedGifts.has(g.id) ? "text-muted-foreground line-through" : "text-foreground"}>{g.title}</span>
                                </button>
                              ))}
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] text-muted-foreground font-medium">{claimedInBundle}/{bundleGifts.length} claimed</span>
                              <Progress value={(claimedInBundle / bundleGifts.length) * 100} className="h-1.5 w-24" />
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Category heading */}
            {activeCategory !== "all" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center mb-10">
                <h2 className="font-heading text-display font-bold text-foreground">{CATEGORY_META[activeCategory].label} Gifts</h2>
                <p className="text-muted-foreground mt-1">{CATEGORY_META[activeCategory].tagline}</p>
              </motion.div>
            )}

            {/* ── Gift Grid — Premium Cards ── */}
            <motion.div variants={staggerContainer(0.06)} initial="hidden" animate="visible" key={activeCategory}
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGifts.map((gift) => {
                const catMeta = CATEGORY_META[gift.category];
                const Icon = gift.icon;
                const claimed = claimedGifts.has(gift.id);
                const isHovered = hoveredGift === gift.id;
                return (
                  <motion.div key={gift.id} variants={fadeUp}>
                    <Card
                      className={`h-full border-0 shadow-md hover:shadow-xl transition-all duration-500 cursor-pointer group relative overflow-hidden ${claimed ? "ring-1 ring-accent/20" : ""}`}
                      onClick={() => handleGiftClick(gift)}
                      onMouseEnter={() => setHoveredGift(gift.id)}
                      onMouseLeave={() => setHoveredGift(null)}
                    >
                      {/* Category color stripe */}
                      <div className="h-1 w-full transition-all duration-500"
                        style={{ background: isHovered ? `linear-gradient(90deg, ${catMeta.color}, hsl(26 65% 46%))` : catMeta.color }} />

                      {/* Tags */}
                      {gift.tag && (
                        <div className="absolute top-4 right-4 z-10">
                          <Badge className="bg-accent text-accent-foreground text-[10px] font-bold shadow-sm">
                            <Sparkles className="w-3 h-3 mr-1" />{gift.tag}
                          </Badge>
                        </div>
                      )}
                      {claimed && (
                        <div className="absolute top-4 left-4 z-10">
                          <Badge className="bg-accent/10 text-accent text-[10px] border border-accent/20">
                            <Check className="w-3 h-3 mr-1" /> Claimed
                          </Badge>
                        </div>
                      )}

                      <CardContent className="p-6 flex flex-col h-full">
                        <Badge variant="outline" className="self-start mb-4 text-xs font-medium">{catMeta.label} · {gift.type}</Badge>
                        <div
                          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-all duration-500 group-hover:scale-110 group-hover:shadow-md"
                          style={{ backgroundColor: `${catMeta.color}12`, color: catMeta.color }}
                        >
                          <Icon className="w-7 h-7" />
                        </div>
                        <h3 className="font-heading text-lg font-bold text-foreground mb-2 group-hover:text-accent transition-colors duration-300">{gift.title}</h3>
                        <p className="text-sm text-muted-foreground mb-4 flex-1 leading-relaxed">{gift.description}</p>

                        {/* Per-gift TTS listen button */}
                        <button
                          onClick={(e) => { e.stopPropagation(); giftTts.play(gift); }}
                          disabled={giftTts.loadingId === gift.id}
                          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent transition-colors mb-4 py-1.5 px-3 rounded-lg bg-muted/50 hover:bg-accent/10 w-fit"
                        >
                          {giftTts.loadingId === gift.id ? (
                            <div className="w-3.5 h-3.5 border-2 border-accent/40 border-t-accent rounded-full animate-spin" />
                          ) : giftTts.playingId === gift.id ? (
                            <VolumeX className="w-3.5 h-3.5 text-accent" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          {giftTts.loadingId === gift.id ? "Loading…" : giftTts.playingId === gift.id ? "Stop" : "Listen to Overview"}
                        </button>

                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/30">
                          <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {gift.estimatedTime}</span>
                          <span className="text-sm font-semibold text-accent flex items-center gap-1 group-hover:gap-2 transition-all duration-300">
                            {gift.interactive ? "Launch Tool" : claimed ? "View Again" : "Get Gift"} <ChevronRight className="w-4 h-4" />
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Follow-up CTA */}
            {activeCategory !== "all" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-16">
                <Card className="border-0 shadow-lg overflow-hidden">
                  <div className="h-1 w-full bg-[var(--gradient-accent)]" />
                  <CardContent className="p-8 flex flex-col sm:flex-row items-center gap-6">
                    <div className="flex-1">
                      <h3 className="font-heading text-xl font-bold text-foreground mb-2">{FOLLOW_UP_RECOMMENDATIONS[activeCategory].label}</h3>
                      <p className="text-muted-foreground">{FOLLOW_UP_RECOMMENDATIONS[activeCategory].description}</p>
                    </div>
                    <Button variant="hero" asChild className="shadow-glow shrink-0">
                      <a href={FOLLOW_UP_RECOMMENDATIONS[activeCategory].link}>
                        {FOLLOW_UP_RECOMMENDATIONS[activeCategory].cta} <ArrowRight className="ml-2 w-4 h-4" />
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </section>
        )}

        {/* ═══════════════════════════════════════════════
            NEXT STEPS — Dark Premium CTA
        ═══════════════════════════════════════════════ */}
        <section className="relative py-24 overflow-hidden" style={{ background: "var(--gradient-dark)" }}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,hsl(26_65%_46%/0.06),transparent_60%)]" />
          <div className="container mx-auto px-4 max-w-4xl text-center relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="font-heading text-heading-lg md:text-display font-bold text-dark-section-foreground mb-5">Ready for More?</h2>
              <p className="text-dark-section-foreground/60 mb-10 max-w-xl mx-auto text-lg leading-relaxed">
                The Gift Shop is just the beginning. Explore coaching, courses, tools, and a growing community built for people who want to grow.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button variant="hero" size="lg" asChild className="shadow-glow-strong">
                  <a href="/products">Explore Products & Services <ArrowRight className="ml-2 w-4 h-4" /></a>
                </Button>
                <Button variant="outline" size="lg" asChild className="border-dark-section-foreground/20 text-dark-section-foreground hover:bg-dark-section-foreground/10">
                  <a href="/strategy-call">Book a Free Strategy Call</a>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />

      {/* ── Gift Detail Modal ── */}
      <AnimatePresence>
        {selectedGift && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedGift(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: "spring", damping: 20, stiffness: 200 }}
              className="bg-card rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <GiftDetailModal gift={selectedGift} claimed={claimedGifts.has(selectedGift.id)} onClaim={() => handleClaim(selectedGift)} onClose={() => setSelectedGift(null)} giftTts={giftTts} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Interactive Tools ── */}
      {activeInteractive === "focus_reset_system" && (
        <FocusResetSystem subscriberId={subscriberId} onClose={() => setActiveInteractive(null)}
          onClaim={() => { handleClaim(GIFT_SHOP_ITEMS.find((g) => g.id === "focus_reset_system")!); setClaimedGifts((prev) => new Set([...prev, "focus_reset_system"])); }} />
      )}
      {activeInteractive === "leadership_style_quiz" && (
        <LeadershipStyleQuiz subscriberId={subscriberId} onClose={() => setActiveInteractive(null)}
          onClaim={() => { setClaimedGifts((prev) => new Set([...prev, "leadership_style_quiz"])); }} />
      )}
      {activeInteractive === "faith_purpose_assessment" && (
        <FaithPurposeAssessment subscriberId={subscriberId} onClose={() => setActiveInteractive(null)}
          onClaim={() => { setClaimedGifts((prev) => new Set([...prev, "faith_purpose_assessment"])); }} />
      )}
      {activeInteractive === "roi_pricing_calculator" && (
        <ROIPricingCalculator subscriberId={subscriberId} onClose={() => setActiveInteractive(null)}
          onClaim={() => { setClaimedGifts((prev) => new Set([...prev, "roi_pricing_calculator"])); }} />
      )}
      {activeInteractive === "decision_matrix_tool" && (
        <DecisionMatrixTool subscriberId={subscriberId} onClose={() => setActiveInteractive(null)}
          onClaim={() => { setClaimedGifts((prev) => new Set([...prev, "decision_matrix_tool"])); }} />
      )}
      {activeInteractive === "ai_caption_generator" && (
        <AICaptionGenerator subscriberId={subscriberId} onClose={() => setActiveInteractive(null)}
          onClaim={() => { setClaimedGifts((prev) => new Set([...prev, "ai_caption_generator"])); }} />
      )}

      {/* ── Sacred Living Segmentation ── */}
      <AnimatePresence>
        {sacredSegmentGift && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSacredSegmentGift(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: "spring", damping: 20, stiffness: 200 }}
              className="bg-card rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <SacredLivingSegment subscriberId={subscriberId} onComplete={() => {
                setSacredSegmentDone(true);
                const gift = sacredSegmentGift;
                setSacredSegmentGift(null);
                if (gift.interactive && INTERACTIVE_GIFTS[gift.id]) {
                  setActiveInteractive(gift.id);
                } else {
                  setSelectedGift(gift);
                }
              }} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Gift Detail Modal Component ── */
function GiftDetailModal({ gift, claimed, onClaim, onClose, giftTts }: { gift: GiftShopItem; claimed: boolean; onClaim: () => void; onClose: () => void; giftTts: ReturnType<typeof useGiftTTS> }) {
  const catMeta = CATEGORY_META[gift.category];
  const Icon = gift.icon;
  return (
    <div>
      {/* Color stripe */}
      <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${catMeta.color}, hsl(26 65% 46%))` }} />
      <div className="p-7 md:p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm" style={{ backgroundColor: `${catMeta.color}12`, color: catMeta.color }}>
            <Icon className="w-8 h-8" />
          </div>
          <div className="flex items-center gap-2">
            {/* TTS button in modal */}
            <button
              onClick={() => giftTts.play(gift)}
              disabled={giftTts.loadingId === gift.id}
              className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent hover:bg-accent/20 transition-colors"
              title="Listen to overview"
            >
              {giftTts.loadingId === gift.id ? (
                <div className="w-4 h-4 border-2 border-accent/40 border-t-accent rounded-full animate-spin" />
              ) : giftTts.playingId === gift.id ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <Badge variant="outline" className="text-xs">{catMeta.label} · {gift.type}</Badge>
          {gift.tag && <Badge className="bg-accent text-accent-foreground text-xs"><Sparkles className="w-3 h-3 mr-1" />{gift.tag}</Badge>}
        </div>

        <h2 className="font-heading text-2xl font-bold text-foreground mb-2">{gift.title}</h2>
        <p className="text-muted-foreground mb-6 leading-relaxed">{gift.description}</p>

        <div className="space-y-5 mb-8">
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">What's Included</h4>
            <ul className="space-y-2">
              {gift.includes.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <div className="w-5 h-5 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-accent" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-muted/50">
            <div>
              <span className="font-semibold text-foreground block mb-1 text-sm">Best For</span>
              <span className="text-muted-foreground text-sm">{gift.bestFor}</span>
            </div>
            <div>
              <span className="font-semibold text-foreground block mb-1 text-sm">Time</span>
              <span className="text-muted-foreground text-sm flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {gift.estimatedTime}</span>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-accent/5 border border-accent/10">
            <span className="font-semibold text-foreground block mb-1 text-sm">What This Helps You Do</span>
            <p className="text-sm text-muted-foreground">{gift.resultHelps}</p>
          </div>
        </div>

        <Button variant="hero" size="lg" className="w-full text-base shadow-glow" onClick={onClaim}>
          {claimed ? (<><Check className="mr-2 w-5 h-5" /> Already Claimed — Access Again</>) : (<><Gift className="mr-2 w-5 h-5" /> Get This Gift</>)}
        </Button>

        <div className="mt-6 pt-4 border-t border-border/30">
          <p className="text-xs text-muted-foreground text-center">
            Enjoying {catMeta.label} gifts?{" "}
            <a href={FOLLOW_UP_RECOMMENDATIONS[gift.category].link} className="text-accent font-semibold hover:underline">
              {FOLLOW_UP_RECOMMENDATIONS[gift.category].cta} →
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
