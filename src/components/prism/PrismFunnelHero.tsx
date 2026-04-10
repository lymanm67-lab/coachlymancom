import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Lock, Zap, CheckCircle, Clock, AlertTriangle, Play, Pause, Volume2, VolumeX } from "lucide-react";
import prismLogo from "@/assets/prism/prism-logo.png";
import prismHeroBanner from "@/assets/prism/prism-hero-banner.png";

const VSL_VIDEO_URL = "https://vbslhjddwpnditniodwh.supabase.co/storage/v1/object/public/ai-images/vsl-videos/prism-budget-demo-narrated.mp4";

const VSLVideoPlayer = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [started, setStarted] = useState(false);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPlaying(true);
      setStarted(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <motion.div
      className="max-w-4xl mx-auto mt-14 rounded-2xl overflow-hidden border border-[hsl(170_50%_45%/0.3)] shadow-[0_20px_60px_-15px_hsl(170_50%_45%/0.15)]"
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.4 }}
    >
      <div className="relative bg-black aspect-video cursor-pointer group" onClick={togglePlay}>
        <video
          ref={videoRef}
          src={VSL_VIDEO_URL}
          muted={muted}
          playsInline
          preload="metadata"
          onEnded={() => setPlaying(false)}
          className="w-full h-full object-cover"
        />
        {/* Play overlay */}
        {!started && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40">
            <div className="w-20 h-20 rounded-full bg-[hsl(170_50%_45%)] flex items-center justify-center shadow-lg shadow-[hsl(170_50%_45%/0.4)] mb-3">
              <Play className="w-8 h-8 text-white ml-1" />
            </div>
            <p className="text-white text-sm font-medium">Watch How Prism Works</p>
          </div>
        )}
        {/* Controls */}
        {started && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={(e) => { e.stopPropagation(); togglePlay(); }} className="text-white">
              {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
            <button onClick={(e) => { e.stopPropagation(); toggleMute(); }} className="text-white">
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

const PrismFunnelHero = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const el = document.getElementById("prism-pricing");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="prism-hero" className="relative overflow-hidden bg-[hsl(220_25%_8%)] text-white">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-[hsl(200_60%_40%/0.08)] blur-[120px]" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-[hsl(170_50%_45%/0.06)] blur-[100px]" />

      <div className="container mx-auto px-4 py-14 md:py-20 lg:py-24 relative z-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
          {/* Left — Copy */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-2.5 mb-5"
            >
              <img src={prismLogo} alt="Prism" className="w-9 h-9" />
              <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-[hsl(170_50%_45%/0.15)] text-[hsl(170_50%_65%)] border border-[hsl(170_50%_45%/0.2)]">
                Your Financial Control System
              </span>
            </motion.div>

            <motion.h1
              className="font-heading text-display-lg md:text-display-xl leading-tight mb-5"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              You're making money, but you don't have a clear picture of{" "}
              <span className="bg-gradient-to-r from-[hsl(170_50%_55%)] to-[hsl(200_60%_55%)] bg-clip-text text-transparent">
                where it's going.
              </span>
            </motion.h1>

            <motion.p
              className="text-base md:text-lg text-[hsl(0_70%_70%)] font-medium mb-4 flex items-start gap-2"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0 text-[hsl(0_70%_65%)]" />
              Every day you wait, you lose money to hidden subscriptions, missed expenses, and poor visibility.
            </motion.p>

            <motion.p
              className="text-base text-[hsl(170_50%_65%)] font-medium mb-6"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              In the next 2 minutes, you'll see exactly where your money is going and what you can safely spend.
            </motion.p>

            {/* Trust indicators */}
            <motion.div
              className="flex flex-wrap gap-4 mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center gap-1.5">
                <div className="flex -space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <CheckCircle key={i} className="w-3.5 h-3.5 text-[hsl(170_50%_55%)]" />
                  ))}
                </div>
                <span className="text-xs text-[hsl(220_10%_65%)]">600+ entrepreneurs</span>
              </div>
              <span className="text-xs text-[hsl(220_10%_65%)] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Clarity in 10 min
              </span>
            </motion.div>

            {/* Hero image — mobile only */}
            <motion.div
              className="lg:hidden rounded-xl overflow-hidden border border-[hsl(220_20%_20%)] shadow-xl mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
            >
              <img src={prismHeroBanner} alt="Prism dashboard preview" className="w-full h-auto" />
            </motion.div>
          </div>

          {/* Right — Order Box */}
          <motion.div
            className="bg-[hsl(220_25%_11%)] border-2 border-[hsl(170_50%_45%/0.3)] rounded-2xl p-6 md:p-8 shadow-[0_20px_60px_-15px_hsl(170_50%_45%/0.15),0_0_0_1px_hsl(220_20%_18%)]"
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div className="text-center mb-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[hsl(45_90%_55%)] mb-2">
                ⚡ Limited Launch Pricing
              </p>
              <h3 className="font-heading text-xl font-bold mb-1">Start My Financial Control System</h3>
              <p className="text-sm text-[hsl(220_15%_60%)]">Get instant access to Prism today</p>
            </div>

            <div className="text-center mb-5">
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-4xl font-bold text-white">$12.99</span>
                <span className="text-sm text-[hsl(220_15%_55%)]">/month</span>
              </div>
              <p className="text-xs text-[hsl(140_50%_55%)] font-medium mt-1">
                Starting at. Save more with annual billing.
              </p>
            </div>

            {/* Immediate result trigger */}
            <div className="bg-[hsl(170_50%_45%/0.08)] border border-[hsl(170_50%_45%/0.15)] rounded-lg px-4 py-2.5 mb-4 text-center">
              <p className="text-xs font-medium text-[hsl(170_50%_65%)]">
                ✓ You'll see your full financial picture within 2 minutes
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 mb-3">
              <Input
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-[hsl(220_25%_16%)] border-[hsl(220_20%_25%)] text-white placeholder:text-[hsl(220_15%_40%)] h-11"
              />
              <Input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-[hsl(220_25%_16%)] border-[hsl(220_20%_25%)] text-white placeholder:text-[hsl(220_15%_40%)] h-11"
              />
              <Button
                type="submit"
                className="w-full bg-[hsl(170_50%_45%)] hover:bg-[hsl(170_50%_40%)] text-white font-bold text-base h-13 gap-2 shadow-lg shadow-[hsl(170_50%_45%/0.3)]"
              >
                Start My Financial Control System
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            <p className="text-center text-[11px] text-[hsl(220_15%_55%)] mb-3">
              Takes less than 2 minutes to get started
            </p>

            <div className="flex items-center justify-center gap-4 text-[10px] text-[hsl(220_15%_50%)]">
              <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> Secure checkout</span>
              <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> Instant access</span>
            </div>

            <p className="text-center text-sm text-[hsl(220_15%_60%)] mt-3">
              Already have an account?{" "}
              <a href="/login?redirect=/prism-budget/dashboard" className="text-[hsl(170_50%_45%)] hover:underline font-medium">Log in here</a>
            </p>

            <p className="text-center text-[10px] text-[hsl(220_15%_42%)] mt-3">
              No complicated setup. No overwhelm. We'll set everything else up after you start.
            </p>
          </motion.div>
        </div>

        {/* VSL Video Player */}
        <VSLVideoPlayer />

        {/* Hero Banner — desktop only */}
        <motion.div
          className="hidden lg:block max-w-4xl mx-auto mt-10 rounded-2xl overflow-hidden border border-[hsl(220_20%_20%)] shadow-2xl"
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          <img
            src={prismHeroBanner}
            alt="Prism Financial Control System dashboard showing complete visibility of personal and business finances"
            className="w-full h-auto"
          />
        </motion.div>
      </div>
    </section>
  );
};

export default PrismFunnelHero;
