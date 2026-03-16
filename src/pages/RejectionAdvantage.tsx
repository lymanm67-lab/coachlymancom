import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, Brain, Target, Users, Heart, Briefcase, ArrowRight, Flame, Award, Zap, BookOpen, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const stagger = { visible: { transition: { staggerChildren: 0.12 } } };

const CANT_MODEL = [
  { letter: "C", word: "Cost", color: "from-red-500 to-orange-500", desc: "The perceived cost of saying yes is too high — money, time, emotional energy, risk, or comfort.", examples: ["A client rejects a proposal due to financial risk", "A spouse rejects an idea because it requires lifestyle change", "A colleague rejects a suggestion because it adds workload"] },
  { letter: "A", word: "Authority", color: "from-amber-500 to-yellow-500", desc: "The person doesn't feel they have the authority to say yes.", examples: ["Employees needing leadership approval", "Partners unable to decide alone", "Team members lacking decision power"] },
  { letter: "N", word: "Need", color: "from-emerald-500 to-teal-500", desc: "The person doesn't see the need for your idea or solution.", examples: ["They don't understand the problem", "They believe their current solution works", "They don't see the benefit"] },
  { letter: "T", word: "Trust", color: "from-blue-500 to-indigo-500", desc: "The person doesn't trust themselves, the product, the process, or the people involved.", examples: ["Lack of credibility or track record", "Unclear process or outcomes", "Previous bad experiences"] },
];

const DOMAINS = [
  { icon: Heart, title: "Personal Courage", desc: "Social rejection, criticism, creative rejection, self-doubt, peer dismissal", color: "bg-rose-500/10 text-rose-400 border-rose-500/20" },
  { icon: Users, title: "Family Courage", desc: "Spousal disagreement, generational conflict, boundary rejection, emotional neglect", color: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  { icon: Briefcase, title: "Work & Business Courage", desc: "Sales rejection, leadership resistance, public criticism, compliance pushback", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
];

const FEATURES = [
  { icon: Target, title: "Rejection Score Assessment", desc: "Discover your rejection resilience level — from Avoidance Mode to Bulletproof Leader" },
  { icon: BookOpen, title: "Rejection Journal + AI Reframes", desc: "Log situations, get AI-powered analysis using CAN'T · F.I.S.T. · Masks frameworks" },
  { icon: Flame, title: "100 Rejections Challenge", desc: "Gamified courage training — collect rejection experiences and earn resilience certificates" },
  { icon: Zap, title: "Rejection Simulator", desc: "Practice real-world scenarios — ignored calls, public takedowns, family dismissals — with guided reframing" },
  { icon: Shield, title: "Shield AI Coach", desc: "Dedicated rejection resilience coach for live desensitization drills, debriefs, and mask removal" },
  { icon: Brain, title: "Audio Wisdom Series", desc: "Narrated lessons on CAN'T Model, F.I.S.T., and Shattered Masks in Dr. Lyman's voice" },
  { icon: Award, title: "Courage Leaderboard & Certificates", desc: "Community rankings, downloadable certificates at milestones, and shareable achievements" },
];

export default function RejectionAdvantage() {
  const [expandedCant, setExpandedCant] = useState<number | null>(null);

  return (
    <>
      <Helmet>
        <title>The Rejection Advantage™ — Courage & Leadership Platform</title>
        <meta name="description" content="Transform fear into fuel. The Rejection Advantage helps leaders develop courage, emotional resilience, and disciplined focus through rejection training." />
      </Helmet>

      <div className="min-h-screen bg-[hsl(225,30%,6%)] text-white overflow-x-hidden">
        {/* Minimal Nav */}
        <nav className="fixed top-0 w-full z-50 backdrop-blur-xl bg-[hsl(225,30%,6%)/0.85] border-b border-white/5">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link to="/" className="text-sm text-white/50 hover:text-white/80 transition-colors">← CoachLyman.com</Link>
            <span className="font-bold tracking-tight text-lg">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">THE REJECTION ADVANTAGE</span>
              <span className="text-white/30 text-xs ml-2">™</span>
            </span>
            <Link to="/rejection-advantage/assessment">
              <Button size="sm" className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 shadow-[0_0_20px_hsl(26,80%,50%/0.3)]">
                Take the Assessment
              </Button>
            </Link>
          </div>
        </nav>

        {/* Hero */}
        <section className="relative pt-32 pb-24 px-6">
          <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 via-transparent to-transparent" />
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-amber-500/8 rounded-full blur-[120px]" />
          <motion.div initial="hidden" animate="visible" variants={stagger} className="relative max-w-4xl mx-auto text-center">
            <motion.p variants={fadeUp} className="text-amber-400 font-semibold tracking-widest text-sm uppercase mb-6">
              Courage Training Gym for Leaders
            </motion.p>
            <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl font-bold leading-[1.1] mb-6">
              From{" "}
              <span className="line-through text-white/30 decoration-red-500/60">I CAN'T</span>
              {" "}to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-red-400">I WILL</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-xl md:text-2xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
              Develop unshakeable courage, emotional resilience, and leadership confidence by learning to process rejection and act despite fear.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/rejection-advantage/assessment">
                <Button size="lg" className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 text-lg px-10 py-6 shadow-[0_0_40px_hsl(26,80%,50%/0.3)] hover:shadow-[0_0_60px_hsl(26,80%,50%/0.5)] transition-all">
                  <Shield className="w-5 h-5 mr-2" />
                  Take Your Rejection Score
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to="/rejection-advantage/dashboard">
                <Button size="lg" variant="outline" className="border-white/20 text-white bg-transparent hover:bg-white/5 text-lg px-10 py-6">
                  Enter the Platform
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </motion.div>
            <motion.p variants={fadeUp} className="text-white/30 text-sm mt-4">Free • 3 minutes • No login required</motion.p>
          </motion.div>
        </section>

        {/* Problem Statement */}
        <section className="py-20 px-6 border-t border-white/5">
          <div className="max-w-5xl mx-auto">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-16">
              <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold mb-4">Most Rejection Isn't Personal</motion.h2>
              <motion.p variants={fadeUp} className="text-white/50 text-lg max-w-2xl mx-auto">
                It's driven by predictable psychological barriers. Once you understand <em>why</em> people say no, rejection loses its power.
              </motion.p>
            </motion.div>

            {/* CAN'T Model */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="space-y-4">
              {CANT_MODEL.map((item, i) => (
                <motion.div key={item.letter} variants={fadeUp}>
                  <button
                    onClick={() => setExpandedCant(expandedCant === i ? null : i)}
                    className="w-full text-left group"
                  >
                    <div className={`flex items-center gap-6 p-6 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all ${expandedCant === i ? 'ring-1 ring-amber-500/30' : ''}`}>
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-3xl font-black text-white shrink-0`}>
                        {item.letter}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold">{item.word} Barrier</h3>
                        <p className="text-white/50 text-sm mt-1">{item.desc}</p>
                      </div>
                      <ChevronDown className={`w-5 h-5 text-white/30 transition-transform ${expandedCant === i ? 'rotate-180' : ''}`} />
                    </div>
                  </button>
                  {expandedCant === i && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="pl-[88px] pr-6 pb-4 pt-2">
                      <ul className="space-y-2">
                        {item.examples.map((ex, j) => (
                          <li key={j} className="text-white/40 text-sm flex items-start gap-2">
                            <span className="text-amber-400 mt-0.5">→</span> {ex}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </motion.div>

            <div className="text-center mt-12">
              <div className="inline-block px-8 py-4 rounded-2xl border border-amber-500/20 bg-amber-500/5">
                <p className="text-amber-400 font-bold text-lg mb-1">NO = Negotiate Options</p>
                <p className="text-white/40 text-sm">Every "no" is an invitation to ask better questions.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Three Domains */}
        <section className="py-20 px-6 bg-gradient-to-b from-transparent via-amber-500/[0.02] to-transparent">
          <div className="max-w-5xl mx-auto">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-12">
              <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold mb-4">Three Domains of Courage</motion.h2>
              <motion.p variants={fadeUp} className="text-white/50">Rejection training across every area of life</motion.p>
            </motion.div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-6">
              {DOMAINS.map(d => (
                <motion.div key={d.title} variants={fadeUp} className="p-8 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all group">
                  <div className={`w-14 h-14 rounded-xl border ${d.color} flex items-center justify-center mb-5`}>
                    <d.icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{d.title}</h3>
                  <p className="text-white/40 text-sm leading-relaxed">{d.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Platform Features */}
        <section className="py-20 px-6 border-t border-white/5">
          <div className="max-w-5xl mx-auto">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-12">
              <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold mb-4">Your Courage Training Gym</motion.h2>
              <motion.p variants={fadeUp} className="text-white/50">Everything you need to build unshakeable resilience</motion.p>
            </motion.div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map(f => (
                <motion.div key={f.title} variants={fadeUp} className="p-6 rounded-2xl border border-white/10 bg-white/[0.02] hover:border-amber-500/20 transition-all">
                  <f.icon className="w-8 h-8 text-amber-400 mb-4" />
                  <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                  <p className="text-white/40 text-sm">{f.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 px-6">
          <div className="max-w-3xl mx-auto text-center">
            <div className="p-12 rounded-3xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(26,80%,50%/0.08),transparent_70%)]" />
              <div className="relative">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Discover Your Rejection Score?</h2>
                <p className="text-white/50 mb-8 text-lg">Take the free 3-minute assessment and find out if you're in Avoidance Mode or already a Bulletproof Leader.</p>
                <Link to="/rejection-advantage/assessment">
                  <Button size="lg" className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 text-lg px-12 py-6 shadow-[0_0_40px_hsl(26,80%,50%/0.4)]">
                    Start the Assessment
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-10 px-6 border-t border-white/5 text-center">
          <p className="text-white/20 text-sm">© {new Date().getFullYear()} The Rejection Advantage™ by Dr. Lyman Montgomery. Part of the <Link to="/" className="text-amber-400/40 hover:text-amber-400/70">Coach Lyman</Link> ecosystem.</p>
        </footer>
      </div>
    </>
  );
}
