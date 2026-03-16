import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { Gift, ArrowRight, Check, Sparkles, Lock, Clock, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import giftHeroImg from "@/assets/gift-shop-hero.png";
import FocusResetSystem from "@/components/gift-shop/FocusResetSystem";
import SacredLivingSegment from "@/components/gift-shop/SacredLivingSegment";
import {
  GIFT_SHOP_ITEMS,
  CATEGORY_META,
  FOLLOW_UP_RECOMMENDATIONS,
  type GiftCategory,
  type GiftShopItem,
} from "@/lib/giftShopData";

const UNLOCK_KEY = "giftshop_unlocked";
const SUB_ID_KEY = "giftshop_sub_id";

export default function GiftShop() {
  const { toast } = useToast();
  const [unlocked, setUnlocked] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeCategory, setActiveCategory] = useState<GiftCategory | "all">("all");
  const [selectedGift, setSelectedGift] = useState<GiftShopItem | null>(null);
  const [claimedGifts, setClaimedGifts] = useState<Set<string>>(new Set());
  const [subscriberId, setSubscriberId] = useState<string | null>(null);
  const [showFocusReset, setShowFocusReset] = useState(false);
  const [sacredSegmentGift, setSacredSegmentGift] = useState<GiftShopItem | null>(null);
  const [sacredSegmentDone, setSacredSegmentDone] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(UNLOCK_KEY);
    const storedId = localStorage.getItem(SUB_ID_KEY);
    if (stored === "true") {
      setUnlocked(true);
      if (storedId) setSubscriberId(storedId);
    }
  }, []);

  // Load claimed gifts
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
      // Check if already subscribed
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
          .insert({
            first_name: firstName.trim(),
            email: email.toLowerCase().trim(),
            tags: ["giftshop_subscriber"],
          })
          .select("id")
          .single();
        if (error) throw error;
        subId = inserted.id;

        // Also add to broadcast_contacts for CRM
        await supabase.from("broadcast_contacts").upsert(
          {
            email: email.toLowerCase().trim(),
            name: firstName.trim(),
            source: "gift_shop",
            tags: ["giftshop_subscriber"],
            status: "active",
          },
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
      // Record claim
      await supabase.from("gift_shop_claims").insert({
        subscriber_id: subscriberId,
        gift_id: gift.id,
        gift_title: gift.title,
        category: gift.category,
      });
      // Update subscriber tags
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
        await supabase
          .from("gift_shop_subscribers")
          .update({ tags, category_interests: cats })
          .eq("id", subscriberId);
      }
      setClaimedGifts((prev) => new Set([...prev, gift.id]));
      toast({ title: `🎁 "${gift.title}" claimed!`, description: "Enjoy this resource." });
      setSelectedGift(null);
    },
    [subscriberId, toast]
  );

  const filteredGifts =
    activeCategory === "all"
      ? GIFT_SHOP_ITEMS
      : GIFT_SHOP_ITEMS.filter((g) => g.category === activeCategory);

  const categories: (GiftCategory | "all")[] = ["all", "personal", "family", "business", "sacred"];

  return (
    <>
      <Helmet>
        <title>Gift Shop — Free Tools for Life, Family & Business | CoachLyman</title>
        <meta
          name="description"
          content="Unlock free curated tools, templates, and quick wins for your personal life, family, and business. Enter your email once and browse all gifts."
        />
      </Helmet>
      <Header />
      <main className="min-h-screen bg-background">
        {/* ── Hero ── */}
        <section className="relative overflow-hidden bg-[var(--gradient-hero)] text-primary-foreground">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(26_65%_46%/0.15),transparent_60%)]" />
          <div className="container mx-auto px-4 py-20 md:py-28 relative z-10">
            <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
                <Badge className="mb-4 bg-accent/20 text-accent border-accent/30 font-semibold text-sm">
                  <Gift className="w-3.5 h-3.5 mr-1.5" /> Curated & Free
                </Badge>
                <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-5">
                  Welcome to the
                  <br />
                  <span className="bg-[var(--gradient-accent)] bg-clip-text text-transparent">
                    Gift Shop
                  </span>
                </h1>
                <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-xl leading-relaxed">
                  Free tools, templates, and quick wins for your personal life, family, and business.
                  Choose the gifts that meet you where you are.
                </p>
                {!unlocked && (
                  <Button
                    size="lg"
                    variant="hero"
                    className="text-base px-8"
                    onClick={() =>
                      document.getElementById("unlock-section")?.scrollIntoView({ behavior: "smooth" })
                    }
                  >
                    Unlock the Gift Shop <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                )}
                {unlocked && (
                  <Button
                    size="lg"
                    variant="hero"
                    className="text-base px-8"
                    onClick={() =>
                      document.getElementById("browse-section")?.scrollIntoView({ behavior: "smooth" })
                    }
                  >
                    Browse Your Gifts <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                )}
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="hidden md:flex justify-center"
              >
                <img
                  src={giftHeroImg}
                  alt="Gift Shop"
                  className="w-72 lg:w-80 drop-shadow-2xl"
                  loading="eager"
                />
              </motion.div>
            </div>
          </div>
          {/* Wave divider */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 60" className="w-full h-auto fill-background"><path d="M0,40 C360,80 1080,0 1440,40 L1440,60 L0,60 Z" /></svg>
          </div>
        </section>

        {/* ── What is the Gift Shop ── */}
        <section className="container mx-auto px-4 py-16 max-w-4xl text-center">
          <motion.div {...fadeUp}>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              A Curated Collection of Quick Wins
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              The Gift Shop is a hand-picked library of practical resources — assessments, toolkits, planners,
              and swipe files — organized into three life categories so you can grab exactly what you need,
              right when you need it.
            </p>
          </motion.div>
          <motion.div
             variants={staggerContainer()}
             initial="hidden"
             whileInView="visible"
            viewport={{ once: true }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12"
          >
            {(["personal", "family", "business", "sacred"] as GiftCategory[]).map((cat) => {
              const meta = CATEGORY_META[cat];
              const Icon = meta.icon;
              return (
                <motion.div key={cat} variants={fadeUp}>
                  <Card className="h-full border-2 border-transparent hover:border-accent/30 transition-all group cursor-pointer"
                    onClick={() => {
                      if (unlocked) {
                        setActiveCategory(cat);
                        document.getElementById("browse-section")?.scrollIntoView({ behavior: "smooth" });
                      } else {
                        document.getElementById("unlock-section")?.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                  >
                    <CardContent className="p-8 text-center">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-110"
                        style={{ backgroundColor: `${meta.color}15`, color: meta.color }}
                      >
                        <Icon className="w-7 h-7" />
                      </div>
                      <h3 className="font-display text-xl font-bold text-foreground mb-2">{meta.label}</h3>
                      <p className="text-sm text-muted-foreground">{meta.tagline}</p>
                      <p className="text-xs text-muted-foreground mt-3">3 curated gifts</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </section>

        {/* ── Email Unlock ── */}
        {!unlocked && (
          <section
            id="unlock-section"
            className="relative py-20 overflow-hidden"
            style={{ background: "var(--gradient-accent-soft)" }}
          >
            <div className="container mx-auto px-4 max-w-xl">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <Card className="shadow-xl border-accent/20">
                  <CardContent className="p-8 md:p-10">
                    <div className="text-center mb-8">
                      <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                        <Lock className="w-7 h-7 text-accent" />
                      </div>
                      <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3">
                        Unlock the Gift Shop
                      </h2>
                      <p className="text-muted-foreground leading-relaxed">
                        Enter your email to unlock all free tools, templates, and quick wins — curated for your
                        season of life.
                      </p>
                    </div>
                    <form onSubmit={handleUnlock} className="space-y-4">
                      <Input
                        placeholder="First name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                        className="h-12"
                      />
                      <Input
                        type="email"
                        placeholder="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="h-12"
                      />
                      <label className="flex items-start gap-3 text-sm text-muted-foreground cursor-pointer">
                        <Checkbox
                          checked={consent}
                          onCheckedChange={(v) => setConsent(!!v)}
                          className="mt-0.5"
                        />
                        <span>
                          I agree to receive free resources and occasional updates. Unsubscribe anytime.
                        </span>
                      </label>
                      <Button
                        type="submit"
                        variant="hero"
                        size="lg"
                        className="w-full text-base"
                        disabled={submitting || !consent}
                      >
                        {submitting ? "Opening…" : "Open the Gift Shop"}{" "}
                        <Gift className="ml-2 w-5 h-5" />
                      </Button>
                      <p className="text-xs text-center text-muted-foreground mt-2">
                        🔒 No spam. Your info stays safe.
                      </p>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </section>
        )}

        {/* ── Featured Preview (when locked) ── */}
        {!unlocked && (
          <section className="container mx-auto px-4 py-16 max-w-6xl">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground text-center mb-10">
              A Sneak Peek Inside
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {GIFT_SHOP_ITEMS.filter((g) => g.featured).map((gift) => {
                const catMeta = CATEGORY_META[gift.category];
                const Icon = gift.icon;
                return (
                  <Card key={gift.id} className="relative overflow-hidden border-border/60 opacity-80">
                    <div className="absolute inset-0 backdrop-blur-[2px] bg-background/40 z-10 flex items-center justify-center">
                      <div className="text-center">
                        <Lock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm font-medium text-muted-foreground">Unlock to access</p>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <Badge variant="outline" className="mb-3 text-xs">
                        {catMeta.label}
                      </Badge>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: `${catMeta.color}12`, color: catMeta.color }}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">{gift.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{gift.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Browse Section (unlocked) ── */}
        {unlocked && (
          <section id="browse-section" className="container mx-auto px-4 py-16 max-w-6xl">
            {/* Category tabs */}
            <div className="flex flex-wrap gap-2 mb-10 justify-center">
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                const label = cat === "all" ? "All Gifts" : CATEGORY_META[cat].label;
                return (
                  <Button
                    key={cat}
                    variant={isActive ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveCategory(cat)}
                    className="rounded-full px-5"
                  >
                    {label}
                  </Button>
                );
              })}
            </div>

            {/* Category heading when filtered */}
            {activeCategory !== "all" && (
              <div className="text-center mb-8">
                <h2 className="font-display text-3xl font-bold text-foreground">
                  {CATEGORY_META[activeCategory].label} Gifts
                </h2>
                <p className="text-muted-foreground mt-1">{CATEGORY_META[activeCategory].tagline}</p>
              </div>
            )}

            {/* Gift grid */}
            <motion.div
               variants={staggerContainer()}
               initial="hidden"
               animate="visible"
              key={activeCategory}
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredGifts.map((gift) => {
                const catMeta = CATEGORY_META[gift.category];
                const Icon = gift.icon;
                const claimed = claimedGifts.has(gift.id);
                return (
                  <motion.div key={gift.id} variants={fadeUp}>
                    <Card
                      className="h-full border-2 border-transparent hover:border-accent/30 hover:shadow-lg transition-all cursor-pointer group relative overflow-hidden"
                      onClick={() => {
                        if (gift.interactive && gift.id === "focus_reset_system") {
                          setShowFocusReset(true);
                        } else if (gift.sacredSegmented && !sacredSegmentDone) {
                          setSacredSegmentGift(gift);
                        } else {
                          setSelectedGift(gift);
                        }
                      }}
                    >
                      {gift.tag && (
                        <div className="absolute top-3 right-3">
                          <Badge className="bg-accent text-accent-foreground text-[10px] font-bold">
                            <Sparkles className="w-3 h-3 mr-1" />
                            {gift.tag}
                          </Badge>
                        </div>
                      )}
                      {claimed && (
                        <div className="absolute top-3 left-3">
                          <Badge variant="secondary" className="text-[10px]">
                            <Check className="w-3 h-3 mr-1" /> Claimed
                          </Badge>
                        </div>
                      )}
                      <CardContent className="p-6 flex flex-col h-full">
                        <Badge variant="outline" className="self-start mb-3 text-xs font-medium">
                          {catMeta.label} · {gift.type}
                        </Badge>
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                          style={{ backgroundColor: `${catMeta.color}12`, color: catMeta.color }}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                        <h3 className="font-display text-lg font-bold text-foreground mb-2 group-hover:text-accent transition-colors">
                          {gift.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 flex-1">{gift.description}</p>
                        <div className="flex items-center justify-between mt-auto pt-3 border-t border-border/50">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {gift.estimatedTime}
                          </span>
                          <span className="text-sm font-semibold text-accent flex items-center gap-1 group-hover:gap-2 transition-all">
                            {claimed ? "View Again" : "Get This Gift"} <ChevronRight className="w-4 h-4" />
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Follow-up recommendations */}
            {activeCategory !== "all" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-16">
                <Card className="border-accent/20 bg-accent/5">
                  <CardContent className="p-8 flex flex-col sm:flex-row items-center gap-6">
                    <div className="flex-1">
                      <h3 className="font-display text-xl font-bold text-foreground mb-2">
                        {FOLLOW_UP_RECOMMENDATIONS[activeCategory].label}
                      </h3>
                      <p className="text-muted-foreground">
                        {FOLLOW_UP_RECOMMENDATIONS[activeCategory].description}
                      </p>
                    </div>
                    <Button variant="hero" asChild>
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

        {/* ── Next Steps ── */}
        <section className="bg-muted/50 py-16">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-4">
              Ready for More?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              The Gift Shop is just the beginning. Explore coaching, courses, tools, and a growing community
              built for people who want to grow — personally, at home, and in business.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button variant="hero" asChild>
                <a href="/products">Explore Products & Services <ArrowRight className="ml-2 w-4 h-4" /></a>
              </Button>
              <Button variant="outline" asChild>
                <a href="/strategy-call">Book a Free Strategy Call</a>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />

      {/* ── Gift Detail Modal ── */}
      <AnimatePresence>
        {selectedGift && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedGift(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-card rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <GiftDetailModal
                gift={selectedGift}
                claimed={claimedGifts.has(selectedGift.id)}
                onClaim={() => handleClaim(selectedGift)}
                onClose={() => setSelectedGift(null)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Focus Reset System ── */}
      {showFocusReset && (
        <FocusResetSystem
          subscriberId={subscriberId}
          onClose={() => setShowFocusReset(false)}
          onClaim={() => {
            handleClaim(GIFT_SHOP_ITEMS.find((g) => g.id === "focus_reset_system")!);
            setClaimedGifts((prev) => new Set([...prev, "focus_reset_system"]));
          }}
        />
      )}

      {/* ── Sacred Living Segmentation ── */}
      <AnimatePresence>
        {sacredSegmentGift && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSacredSegmentGift(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-card rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <SacredLivingSegment
                subscriberId={subscriberId}
                onComplete={() => {
                  setSacredSegmentDone(true);
                  const gift = sacredSegmentGift;
                  setSacredSegmentGift(null);
                  setSelectedGift(gift);
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function GiftDetailModal({
  gift,
  claimed,
  onClaim,
  onClose,
}: {
  gift: GiftShopItem;
  claimed: boolean;
  onClaim: () => void;
  onClose: () => void;
}) {
  const catMeta = CATEGORY_META[gift.category];
  const Icon = gift.icon;
  return (
    <div className="p-6 md:p-8">
      <div className="flex items-start justify-between mb-6">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ backgroundColor: `${catMeta.color}12`, color: catMeta.color }}
        >
          <Icon className="w-7 h-7" />
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <Badge variant="outline" className="mb-3 text-xs">
        {catMeta.label} · {gift.type}
      </Badge>
      {gift.tag && (
        <Badge className="ml-2 bg-accent text-accent-foreground text-xs">
          <Sparkles className="w-3 h-3 mr-1" />
          {gift.tag}
        </Badge>
      )}

      <h2 className="font-display text-2xl font-bold text-foreground mt-3 mb-2">{gift.title}</h2>
      <p className="text-muted-foreground mb-6">{gift.description}</p>

      <div className="space-y-4 mb-6">
        <div>
          <h4 className="text-sm font-semibold text-foreground mb-2">What's Included</h4>
          <ul className="space-y-1.5">
            {gift.includes.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="w-4 h-4 text-accent flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-semibold text-foreground block mb-1">Best For</span>
            <span className="text-muted-foreground">{gift.bestFor}</span>
          </div>
          <div>
            <span className="font-semibold text-foreground block mb-1">Time</span>
            <span className="text-muted-foreground flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {gift.estimatedTime}
            </span>
          </div>
        </div>
        <div>
          <span className="font-semibold text-foreground block mb-1 text-sm">What This Helps You Do</span>
          <p className="text-sm text-muted-foreground">{gift.resultHelps}</p>
        </div>
      </div>

      <Button variant="hero" size="lg" className="w-full text-base" onClick={onClaim}>
        {claimed ? (
          <>
            <Check className="mr-2 w-5 h-5" /> Already Claimed — Access Again
          </>
        ) : (
          <>
            <Gift className="mr-2 w-5 h-5" /> Get This Gift
          </>
        )}
      </Button>

      {/* Related recommendation */}
      <div className="mt-6 pt-4 border-t border-border/50">
        <p className="text-xs text-muted-foreground text-center">
          Enjoying {catMeta.label} gifts?{" "}
          <a href={FOLLOW_UP_RECOMMENDATIONS[gift.category].link} className="text-accent font-semibold hover:underline">
            {FOLLOW_UP_RECOMMENDATIONS[gift.category].cta} →
          </a>
        </p>
      </div>
    </div>
  );
}
