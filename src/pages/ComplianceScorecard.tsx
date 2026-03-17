import { useState, useEffect } from "react";
import { trackContent } from "@/lib/contentTracker";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowLeft, Shield, AlertTriangle, CheckCircle, XCircle, ClipboardCheck } from "lucide-react";
import ComplianceAIDebrief from "@/components/compliance/ComplianceAIDebrief";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const SITE_URL = "https://coachlyman.com";

interface ScorecardQuestion {
  id: number;
  category: string;
  question: string;
  options: { label: string; score: number }[];
}

const QUESTIONS: ScorecardQuestion[] = [
  // Documentation & Service Records (3)
  {
    id: 1, category: "Documentation & Service Records",
    question: "How consistently does your agency maintain Individual Service Plans (ISPs) with all required updates and signatures?",
    options: [
      { label: "ISPs are rarely current — we update them only before surveys", score: 1 },
      { label: "Most ISPs are current, but some lag behind schedule", score: 2 },
      { label: "ISPs are generally up to date with minor gaps", score: 3 },
      { label: "All ISPs are current, signed, and updated within required timeframes", score: 4 },
    ],
  },
  {
    id: 2, category: "Documentation & Service Records",
    question: "How well does your agency document service delivery notes within the required timeframes?",
    options: [
      { label: "Notes are often late or incomplete — sometimes days behind", score: 1 },
      { label: "Most notes are completed, but timeliness is inconsistent", score: 2 },
      { label: "Notes are usually on time with occasional delays", score: 3 },
      { label: "All service notes are completed accurately within 24 hours", score: 4 },
    ],
  },
  {
    id: 3, category: "Documentation & Service Records",
    question: "Are your client files organized, complete, and audit-ready at all times?",
    options: [
      { label: "Files are disorganized — we scramble before audits", score: 1 },
      { label: "Files exist but are missing some required documents", score: 2 },
      { label: "Files are mostly complete with minor organizational issues", score: 3 },
      { label: "All files are organized, complete, and immediately audit-ready", score: 4 },
    ],
  },
  // Staff Training Compliance (3)
  {
    id: 4, category: "Staff Training Compliance",
    question: "Are all Direct Support Professionals (DSPs) current on required DODD training certifications?",
    options: [
      { label: "Several staff members have expired or missing certifications", score: 1 },
      { label: "Most staff are current, but tracking is inconsistent", score: 2 },
      { label: "Nearly all staff are current with a reliable tracking system", score: 3 },
      { label: "100% of staff are current — we track and schedule proactively", score: 4 },
    ],
  },
  {
    id: 5, category: "Staff Training Compliance",
    question: "Does your agency track training expiration dates and schedule renewals before they lapse?",
    options: [
      { label: "No — we often discover expired certifications after the fact", score: 1 },
      { label: "We have a basic spreadsheet but miss some renewals", score: 2 },
      { label: "We use a tracking system with occasional gaps", score: 3 },
      { label: "Automated tracking with 60-day advance renewal scheduling", score: 4 },
    ],
  },
  {
    id: 6, category: "Staff Training Compliance",
    question: "Do you conduct regular competency assessments beyond initial onboarding training?",
    options: [
      { label: "No — training stops after initial orientation", score: 1 },
      { label: "Occasional in-service training with no formal assessment", score: 2 },
      { label: "Quarterly competency reviews for most staff", score: 3 },
      { label: "Ongoing competency assessments with documented remediation plans", score: 4 },
    ],
  },
  // Policy & Procedure Updates (2)
  {
    id: 7, category: "Policy & Procedure Updates",
    question: "When was the last time your agency reviewed and updated all operational policies and procedures?",
    options: [
      { label: "More than two years ago or never formally reviewed", score: 1 },
      { label: "Within the last 12-24 months", score: 2 },
      { label: "Within the last 6-12 months", score: 3 },
      { label: "Within the last 6 months — on a regular review cycle", score: 4 },
    ],
  },
  {
    id: 8, category: "Policy & Procedure Updates",
    question: "Do your current policies align with the most recent DODD Administrative Code changes and regulatory updates?",
    options: [
      { label: "We are unsure — no one tracks regulatory changes", score: 1 },
      { label: "We try to stay current but often learn about changes late", score: 2 },
      { label: "We monitor changes and update policies within a few months", score: 3 },
      { label: "Policies are updated within 30 days of any regulatory change", score: 4 },
    ],
  },
  // Billing & EVV Accuracy (3)
  {
    id: 9, category: "Billing & EVV Accuracy",
    question: "What percentage of your Electronic Visit Verification (EVV) entries are submitted accurately and on time?",
    options: [
      { label: "Less than 80% — frequent errors and late submissions", score: 1 },
      { label: "80-89% — some recurring accuracy issues", score: 2 },
      { label: "90-95% — generally accurate with minor corrections needed", score: 3 },
      { label: "Above 95% — robust verification processes in place", score: 4 },
    ],
  },
  {
    id: 10, category: "Billing & EVV Accuracy",
    question: "How often do you experience billing rejections or Medicaid claim denials?",
    options: [
      { label: "Frequently — more than 10% of claims are denied or returned", score: 1 },
      { label: "Regularly — 5-10% denial rate", score: 2 },
      { label: "Occasionally — under 5% denial rate", score: 3 },
      { label: "Rarely — under 2% with root cause analysis for every denial", score: 4 },
    ],
  },
  {
    id: 11, category: "Billing & EVV Accuracy",
    question: "Do you have a reconciliation process to catch billing discrepancies before submission?",
    options: [
      { label: "No — we submit claims and address issues when they come back", score: 1 },
      { label: "Basic review by billing staff, but no formal audit process", score: 2 },
      { label: "Regular reconciliation with supervisor sign-off", score: 3 },
      { label: "Multi-step reconciliation with automated error detection", score: 4 },
    ],
  },
  // Incident Reporting (2)
  {
    id: 12, category: "Incident Reporting",
    question: "Does your agency report Major Unusual Incidents (MUIs) within the required timeframes?",
    options: [
      { label: "We often miss reporting deadlines or are unaware of requirements", score: 1 },
      { label: "We report most incidents but sometimes outside the required window", score: 2 },
      { label: "We consistently report on time with minor exceptions", score: 3 },
      { label: "100% on-time reporting with immediate documentation protocols", score: 4 },
    ],
  },
  {
    id: 13, category: "Incident Reporting",
    question: "Do you have a systematic process for tracking incident trends and implementing corrective action plans?",
    options: [
      { label: "No — incidents are handled individually with no trend analysis", score: 1 },
      { label: "We discuss incidents in meetings but do not formally track patterns", score: 2 },
      { label: "We track incidents quarterly and identify recurring issues", score: 3 },
      { label: "Monthly trend analysis with documented corrective action plans and follow-up", score: 4 },
    ],
  },
  // Audit Readiness (2)
  {
    id: 14, category: "Audit Readiness",
    question: "If DODD scheduled a compliance survey for tomorrow, how confident are you that your agency would pass?",
    options: [
      { label: "Not confident — we would need significant preparation", score: 1 },
      { label: "Somewhat concerned — several areas need attention", score: 2 },
      { label: "Fairly confident — a few minor gaps to address", score: 3 },
      { label: "Very confident — we are audit-ready at all times", score: 4 },
    ],
  },
  {
    id: 15, category: "Audit Readiness",
    question: "Do you conduct internal mock audits or self-assessments at least quarterly?",
    options: [
      { label: "Never — we only prepare when a survey is announced", score: 1 },
      { label: "Annually at best, and not systematically", score: 2 },
      { label: "Semi-annually with documented findings", score: 3 },
      { label: "Quarterly mock audits with corrective action tracking", score: 4 },
    ],
  },
];

const CATEGORIES = [...new Set(QUESTIONS.map((q) => q.category))];

function getRiskLevel(score: number, max: number) {
  const pct = (score / max) * 100;
  if (pct >= 80) return { level: "Low Risk", color: "text-green-600", bg: "bg-green-500/10 border-green-500/30", icon: CheckCircle, desc: "Your agency demonstrates strong compliance fundamentals. You are well-positioned for continued growth and survey readiness." };
  if (pct >= 60) return { level: "Moderate Risk", color: "text-amber-600", bg: "bg-amber-500/10 border-amber-500/30", icon: AlertTriangle, desc: "Your agency has a solid foundation but several areas need targeted improvement to avoid citations and operational disruptions." };
  if (pct >= 40) return { level: "High Risk", color: "text-orange-600", bg: "bg-orange-500/10 border-orange-500/30", icon: AlertTriangle, desc: "Your agency has significant compliance gaps that could result in citations, corrective action plans, or funding jeopardy. Immediate action is recommended." };
  return { level: "Critical Risk", color: "text-red-600", bg: "bg-red-500/10 border-red-500/30", icon: XCircle, desc: "Your agency is at serious risk of survey failures, sanctions, or loss of certification. You need expert intervention to stabilize operations." };
}

const ComplianceScorecard = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<"intro" | "quiz" | "capture" | "results">("intro");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resultId, setResultId] = useState<string | null>(null);

  const totalScore = Object.values(answers).reduce((a, b) => a + b, 0);
  const maxScore = QUESTIONS.length * 4;
  const progress = ((currentQ + (answers[QUESTIONS[currentQ]?.id] ? 1 : 0)) / QUESTIONS.length) * 100;

  const categoryScores: Record<string, { score: number; max: number }> = {};
  CATEGORIES.forEach((cat) => {
    const qs = QUESTIONS.filter((q) => q.category === cat);
    const score = qs.reduce((s, q) => s + (answers[q.id] || 0), 0);
    categoryScores[cat] = { score, max: qs.length * 4 };
  });

  const risk = getRiskLevel(totalScore, maxScore);

  const handleAnswer = (qId: number, score: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: score }));
    if (currentQ < QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQ((p) => p + 1), 300);
    }
  };

  const handleSubmitCapture = async () => {
    if (!email || !email.includes("@") || !name) {
      toast({ title: "Please fill in your name and email", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const riskInfo = getRiskLevel(totalScore, maxScore);
      const { error } = await supabase.from("compliance_scorecard_results" as any).insert({
        name,
        email,
        agency_name: agencyName || null,
        role_title: roleTitle || null,
        answers,
        total_score: totalScore,
        max_score: maxScore,
        risk_level: riskInfo.level,
        category_scores: categoryScores,
      });

      if (error) throw error;

      // Also add to broadcast contacts with scorecard tag
      await supabase.from("broadcast_contacts" as any).upsert(
        { email, name, agency_name: agencyName || null, source: "compliance_scorecard", tags: ["scorecard-lead", riskInfo.level.toLowerCase().replace(" ", "-")] },
        { onConflict: "email" }
      );

      // Also add to funnel leads
      await supabase.from("funnel_leads" as any).insert({
        email,
        name,
        step: "scorecard",
        funnel_id: null,
      });

      // Track assessment completion for retargeting
      trackContent({
        contentType: "assessment",
        contentId: "compliance-scorecard",
        contentTitle: "DODD Compliance Risk Scorecard",
        contentCategory: "compliance",
        engagementType: "complete",
        email,
      });

      setStep("results");
    } catch (err: any) {
      toast({ title: "Error submitting", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const allAnswered = Object.keys(answers).length === QUESTIONS.length;
  const q = QUESTIONS[currentQ];

  return (
    <>
      <Helmet>
        <title>DODD Compliance Risk Scorecard | Free Assessment | Coach Lyman</title>
        <meta name="description" content="Assess your DODD agency's compliance readiness in under 5 minutes. Identify operational gaps, training risks, and audit vulnerabilities with our free Compliance Risk Scorecard." />
        <link rel="canonical" href={`${SITE_URL}/compliance-scorecard`} />
        <meta property="og:title" content="DODD Compliance Risk Scorecard — Free Assessment" />
        <meta property="og:description" content="15-question assessment to identify compliance gaps in your DODD provider agency. Get your risk score instantly." />
        <meta property="og:url" content={`${SITE_URL}/compliance-scorecard`} />
        <meta property="og:type" content="website" />
      </Helmet>

      {/* Intro */}
      {step === "intro" && (
        <section className="min-h-screen flex items-center" style={{ background: "linear-gradient(135deg, hsl(215 40% 12%), hsl(215 45% 8%))" }}>
          <div className="container mx-auto px-4 py-16">
            <motion.div variants={staggerContainer(0.12)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center">
              <motion.div variants={fadeUp}>
                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 mb-6 text-sm px-4 py-1.5">
                  <ClipboardCheck className="w-4 h-4 mr-1.5 inline" />
                  FREE COMPLIANCE ASSESSMENT
                </Badge>
              </motion.div>
              <motion.h1 variants={fadeUp} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                DODD Compliance Risk<br />
                <span className="bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">Scorecard</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="text-lg text-white/70 font-body mb-4 max-w-2xl mx-auto">
                Discover the compliance gaps putting your agency at risk — in under 5 minutes.
                Answer 15 targeted questions across 6 critical compliance categories and receive your personalized risk score instantly.
              </motion.p>
              <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-lg mx-auto mb-10 text-sm text-white/60 font-body">
                {CATEGORIES.map((cat) => (
                  <div key={cat} className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
                    <Shield className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <span className="text-xs">{cat}</span>
                  </div>
                ))}
              </motion.div>
              <motion.div variants={fadeUp}>
                <Button
                  onClick={() => setStep("quiz")}
                  size="lg"
                  className="h-14 px-10 text-lg font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-lg"
                >
                  Start Your Assessment
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <p className="text-xs text-white/40 mt-4 font-body">Free • No credit card • Takes 3-5 minutes</p>
              </motion.div>

              {/* Authority */}
              <motion.div variants={fadeUp} className="mt-12 border-t border-white/10 pt-8">
                <p className="text-white/50 text-xs font-body mb-3">DEVELOPED BY</p>
                <p className="text-white font-heading text-lg font-bold">Dr. Lyman A. Montgomery III</p>
                <p className="text-white/60 text-sm font-body">Master Six Sigma Black Belt • DODD Compliance Consultant • Published Author</p>
              </motion.div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Quiz */}
      {step === "quiz" && q && (
        <section className="min-h-screen flex items-center" style={{ background: "linear-gradient(135deg, hsl(215 40% 12%), hsl(215 45% 8%))" }}>
          <div className="container mx-auto px-4 py-12">
            <div className="max-w-2xl mx-auto">
              {/* Progress */}
              <div className="mb-8">
                <div className="flex justify-between text-sm text-white/60 font-body mb-2">
                  <span>Question {currentQ + 1} of {QUESTIONS.length}</span>
                  <span>{q.category}</span>
                </div>
                <Progress value={progress} className="h-2 bg-white/10" />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={q.id}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="font-heading text-xl md:text-2xl font-bold text-white mb-8 leading-relaxed">
                    {q.question}
                  </h2>
                  <div className="space-y-3">
                    {q.options.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => handleAnswer(q.id, opt.score)}
                        className={`w-full text-left p-4 rounded-xl border transition-all font-body text-sm ${
                          answers[q.id] === opt.score
                            ? "bg-amber-500/20 border-amber-500/50 text-white"
                            : "bg-white/5 border-white/10 text-white/80 hover:bg-white/10 hover:border-white/20"
                        }`}
                      >
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/10 text-xs font-bold mr-3">
                          {String.fromCharCode(65 + i)}
                        </span>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                <Button
                  variant="ghost"
                  onClick={() => setCurrentQ((p) => Math.max(0, p - 1))}
                  disabled={currentQ === 0}
                  className="text-white/60 hover:text-white"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Previous
                </Button>
                {allAnswered ? (
                  <Button
                    onClick={() => setStep("capture")}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-bold"
                  >
                    See My Score <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : currentQ < QUESTIONS.length - 1 && answers[q.id] ? (
                  <Button
                    variant="ghost"
                    onClick={() => setCurrentQ((p) => p + 1)}
                    className="text-white/60 hover:text-white"
                  >
                    Next <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Lead Capture */}
      {step === "capture" && (
        <section className="min-h-screen flex items-center" style={{ background: "linear-gradient(135deg, hsl(215 40% 12%), hsl(215 45% 8%))" }}>
          <div className="container mx-auto px-4 py-16">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-md mx-auto">
              <motion.div variants={fadeUp} className="text-center mb-8">
                <div className="w-16 h-16 rounded-full bg-amber-500/20 flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-amber-400" />
                </div>
                <h2 className="font-heading text-2xl font-bold text-white mb-2">Your Score is Ready!</h2>
                <p className="text-white/60 font-body">Enter your information below to see your personalized Compliance Risk Score and recommendations.</p>
              </motion.div>
              <motion.div variants={fadeUp}>
                <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
                  <CardContent className="p-6 space-y-4">
                    <Input placeholder="Your full name *" value={name} onChange={(e) => setName(e.target.value)} className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/40" />
                    <Input type="email" placeholder="Work email address *" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/40" />
                    <Input placeholder="Agency name" value={agencyName} onChange={(e) => setAgencyName(e.target.value)} className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/40" />
                    <Input placeholder="Your role (e.g., Owner, Administrator)" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/40" />
                    <Button
                      onClick={handleSubmitCapture}
                      disabled={submitting}
                      className="w-full h-14 text-lg font-bold bg-amber-500 hover:bg-amber-600 text-white"
                    >
                      {submitting ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>Reveal My Score <ArrowRight className="w-5 h-5 ml-2" /></>
                      )}
                    </Button>
                    <p className="text-xs text-center text-white/30 font-body">
                      🔒 Your information is secure. We never share your data.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Results */}
      {step === "results" && (
        <section className="min-h-screen py-16" style={{ background: "linear-gradient(135deg, hsl(215 40% 12%), hsl(215 45% 8%))" }}>
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-3xl mx-auto">
              {/* Score Header */}
              <motion.div variants={fadeUp} className="text-center mb-10">
                <p className="text-white/50 text-sm font-body mb-2">YOUR COMPLIANCE RISK SCORE</p>
                <div className="flex items-center justify-center gap-4 mb-4">
                  <span className="font-heading text-7xl font-bold text-white">{totalScore}</span>
                  <span className="text-white/40 font-body text-2xl">/ {maxScore}</span>
                </div>
                <Badge className={`${risk.bg} ${risk.color} text-base px-5 py-2 font-semibold`}>
                  <risk.icon className="w-5 h-5 mr-2 inline" />
                  {risk.level}
                </Badge>
                <p className="text-white/70 font-body mt-4 max-w-lg mx-auto">{risk.desc}</p>
              </motion.div>

              {/* Category Breakdown */}
              <motion.div variants={fadeUp}>
                <Card className="border-white/10 bg-white/5 backdrop-blur-sm mb-8">
                  <CardContent className="p-6">
                    <h3 className="font-heading text-lg font-bold text-white mb-4">Category Breakdown</h3>
                    <div className="space-y-4">
                      {CATEGORIES.map((cat) => {
                        const cs = categoryScores[cat];
                        const pct = Math.round((cs.score / cs.max) * 100);
                        return (
                          <div key={cat}>
                            <div className="flex justify-between text-sm font-body mb-1">
                              <span className="text-white/80">{cat}</span>
                              <span className={pct >= 75 ? "text-green-400" : pct >= 50 ? "text-amber-400" : "text-red-400"}>
                                {cs.score}/{cs.max} ({pct}%)
                              </span>
                            </div>
                            <Progress value={pct} className="h-2 bg-white/10" />
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Areas to Improve */}
              <motion.div variants={fadeUp}>
                <Card className="border-amber-500/20 bg-amber-500/5 mb-8">
                  <CardContent className="p-6">
                    <h3 className="font-heading text-lg font-bold text-white mb-3">🎯 Top Areas Needing Improvement</h3>
                    <div className="space-y-2">
                      {CATEGORIES
                        .map((cat) => ({ cat, pct: (categoryScores[cat].score / categoryScores[cat].max) * 100 }))
                        .sort((a, b) => a.pct - b.pct)
                        .slice(0, 3)
                        .map(({ cat, pct }) => (
                          <div key={cat} className="flex items-center gap-3 text-sm font-body p-2 rounded bg-white/5">
                            <AlertTriangle className={`w-4 h-4 flex-shrink-0 ${pct < 50 ? "text-red-400" : "text-amber-400"}`} />
                            <span className="text-white/80">{cat}</span>
                            <span className="ml-auto text-white/50">{Math.round(pct)}%</span>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* AI Action Plan */}
              <motion.div variants={fadeUp}>
                <ComplianceAIDebrief
                  categoryScores={categoryScores}
                  totalScore={totalScore}
                  maxScore={maxScore}
                  riskLevel={risk.level}
                />
              </motion.div>

              {/* CTA Cards */}
              <motion.div variants={fadeUp} className="grid md:grid-cols-2 gap-4 mb-8">
                <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-amber-600/5 hover:border-amber-500/50 transition-colors cursor-pointer"
                  onClick={() => navigate("/webinar")}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center mx-auto mb-3">
                      <Shield className="w-6 h-6 text-amber-400" />
                    </div>
                    <h4 className="font-heading font-bold text-white mb-1">Attend the FocusOS Training</h4>
                    <p className="text-white/60 text-xs font-body mb-3">Learn the 5 operational systems that eliminate compliance gaps</p>
                    <Button className="bg-amber-500 hover:bg-amber-600 text-white font-semibold" size="sm">
                      Register Now <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </CardContent>
                </Card>
                <Card className="border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-blue-600/5 hover:border-blue-500/50 transition-colors cursor-pointer"
                  onClick={() => navigate("/compliance-accelerator")}>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-3">
                      <ClipboardCheck className="w-6 h-6 text-blue-400" />
                    </div>
                    <h4 className="font-heading font-bold text-white mb-1">Apply for Consulting</h4>
                    <p className="text-white/60 text-xs font-body mb-3">Get expert help implementing compliance systems in your agency</p>
                    <Button variant="outline" className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10 font-semibold" size="sm">
                      Learn More <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Share & Retake */}
              <motion.div variants={fadeUp} className="text-center">
                <button
                  onClick={() => { setStep("intro"); setAnswers({}); setCurrentQ(0); }}
                  className="text-sm text-white/40 hover:text-white/70 font-body transition-colors"
                >
                  ← Retake Assessment
                </button>
              </motion.div>
            </motion.div>
          </div>
        </section>
      )}
    </>
  );
};

export default ComplianceScorecard;
