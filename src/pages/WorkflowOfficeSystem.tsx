import { useState, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import {
  Inbox, BookOpen, Archive, Cloud, Monitor, ArrowRight, Check, CheckSquare,
  Printer, Download, ChevronDown, ChevronUp, Star, Zap, Target, Layers,
  FileText, FolderOpen, ScanLine, LayoutGrid
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";

import workflowHero from "@/assets/workflow-hero.jpg";
import frameworkDiagram from "@/assets/workflow-framework-diagram.png";
import deskDiagram from "@/assets/workflow-desk-diagram.png";
import productivityMap from "@/assets/workflow-productivity-map.png";

const SITE_URL = "https://coachlyman.com";

const DESK_ZONES = [
  { name: "Funnel", desc: "Capture incoming work", position: "Upper Left", icon: Inbox, color: "from-blue-500 to-blue-700" },
  { name: "Look Over", desc: "Review and evaluate materials", position: "Lower Left", icon: FileText, color: "from-amber-500 to-amber-700" },
  { name: "Operate", desc: "Work on current projects", position: "Center", icon: Monitor, color: "from-emerald-500 to-emerald-700" },
  { name: "Warehouse", desc: "Store quick-access information", position: "Lower Right", icon: FolderOpen, color: "from-purple-500 to-purple-700" },
  { name: "Store", desc: "Archive or digitize completed work", position: "Upper Right", icon: Archive, color: "from-rose-500 to-rose-700" },
];

const SYSTEMS = [
  {
    num: 1,
    name: "Capture System",
    icon: Inbox,
    purpose: "Capture incoming materials so they don't pile up randomly on your desk.",
    examples: ["Mail", "Meeting notes", "Printed documents", "Client paperwork", "Ideas & reminders"],
    tools: ["Desk trays", "Bins & containers", "Inbox trays"],
    principle: "Everything entering your workspace must first pass through a capture point.",
  },
  {
    num: 2,
    name: "Workflow Desk System",
    icon: Monitor,
    purpose: "Process active work using a desk layout that moves information across five zones.",
    examples: ["Funnel → Look Over → Operate → Warehouse → Store"],
    tools: ["Desk zones", "Labeled trays", "Workflow path markers"],
    principle: "Documents move across your desk like a workflow conveyor — never stagnating.",
  },
  {
    num: 3,
    name: "Reference System",
    icon: BookOpen,
    purpose: "Store important documents that must remain accessible for ongoing work.",
    examples: ["Training materials", "SOPs", "Project plans", "Meeting notes", "Reference guides"],
    tools: ["Binders", "Sheet protectors", "Tabbed sections", "Reference notebooks"],
    principle: "Important information should be easy to retrieve quickly.",
  },
  {
    num: 4,
    name: "Archive System",
    icon: Archive,
    purpose: "Store completed documents that must be retained long-term.",
    examples: ["Financial records", "Contracts", "Compliance documents", "Archived reports"],
    tools: ["File cabinets", "Decorative storage boxes", "Labeled folders", "Color-coded filing"],
    principle: "Finished work should leave the desk and move into structured storage.",
  },
  {
    num: 5,
    name: "Digital System",
    icon: Cloud,
    purpose: "Reduce paper clutter by digitizing documents for cloud storage.",
    examples: ["Receipts", "Contracts", "Notes", "Reports"],
    tools: ["Phone scanning apps", "Document scanners", "Cloud storage platforms"],
    principle: "Some documents belong in digital storage rather than physical files.",
  },
];

const DESK_LABELS = [
  "Funnel", "Look Over", "Operate", "Warehouse", "Store",
  "Review", "Action", "Archive", "Scan", "Reference",
];

const DESK_RESET_ITEMS = [
  "What new items entered today?",
  "What needs review tomorrow?",
  "What project am I actively working on?",
  "What work is ready for storage?",
  "What documents should be scanned or archived?",
  "Is my capture tray empty?",
  "Are reference binders current?",
  "Is my digital scan folder processed?",
  "Are completed files in the archive?",
  "Is my desk clear for tomorrow's workflow?",
];

const QUICK_START_STEPS = [
  { step: 1, title: "Set Up Capture Trays", desc: "Place an inbox tray on your desk for all incoming materials." },
  { step: 2, title: "Create Workflow Desk Zones", desc: "Divide your desk into five zones: Funnel, Look Over, Operate, Warehouse, Store." },
  { step: 3, title: "Organize Reference Binders", desc: "Set up tabbed binders for SOPs, training materials, and project plans." },
  { step: 4, title: "Set Up Archive Folders", desc: "Label file folders by category and place in a file cabinet or storage box." },
  { step: 5, title: "Create Digital Scan Folders", desc: "Set up cloud folders and install a scanning app on your phone." },
];

const WorkflowOfficeSystem = () => {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const printRef = useRef<HTMLDivElement>(null);

  const toggleCheck = (idx: number) => {
    setCheckedItems(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handlePrint = () => window.print();

  return (
    <>
      <Helmet>
        <title>Workflow Office Organization System™ | Dr. Lyman Montgomery</title>
        <meta name="description" content="The practical 5-system method to declutter your workspace and keep work moving. Organize your office in under one hour with Dr. Lyman Montgomery's proven framework." />
        <link rel="canonical" href={`${SITE_URL}/workflow-office-system`} />
      </Helmet>
      <Header />
      <Breadcrumbs items={[
        { label: "Products", href: "/products" },
        { label: "Workflow Office Organization System™" },
      ]} />

      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={workflowHero} alt="Organized executive workspace" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
        </div>
        <motion.div
          variants={staggerContainer()}
          initial="hidden"
          animate="visible"
          className="container mx-auto px-4 py-20 relative z-10 max-w-4xl"
        >
          <motion.div variants={fadeUp}>
            <Badge className="mb-4 bg-accent/20 text-accent border-accent/30 font-heading text-xs tracking-widest uppercase">
              Productivity Framework
            </Badge>
          </motion.div>
          <motion.h1 variants={fadeUp} className="font-heading text-4xl md:text-6xl font-bold text-foreground mb-4 leading-tight">
            Workflow Office<br />Organization System™
          </motion.h1>
          <motion.p variants={fadeUp} className="font-body text-lg md:text-xl text-muted-foreground mb-2 max-w-2xl">
            The Practical 5-System Method to Declutter Your Workspace and Keep Work Moving
          </motion.p>
          <motion.p variants={fadeUp} className="font-body text-sm text-muted-foreground/70 mb-8">
            Created by Dr. Lyman Montgomery
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-heading" onClick={() => document.getElementById("guide")?.scrollIntoView({ behavior: "smooth" })}>
              Explore the System <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button size="lg" variant="outline" className="border-accent/30 text-accent hover:bg-accent/10 font-heading" onClick={handlePrint}>
              <Printer className="mr-2 w-4 h-4" /> Print Resources
            </Button>
          </motion.div>
        </motion.div>
      </section>

      {/* Promise Bar */}
      <section className="bg-card border-y border-border py-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { icon: Zap, label: "Less Clutter" },
              { icon: Target, label: "Better Focus" },
              { icon: Layers, label: "Faster Processing" },
              { icon: LayoutGrid, label: "Clear Workflow" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <Icon className="w-6 h-6 text-accent" />
                <span className="font-heading text-sm text-foreground">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div ref={printRef} className="print:bg-white">

        {/* Framework Overview */}
        <section id="guide" className="py-16 px-4">
          <div className="container mx-auto max-w-5xl">
            <motion.div variants={staggerContainer()} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
                The 5-System Framework
              </motion.h2>
              <motion.p variants={fadeUp} className="font-body text-muted-foreground text-center max-w-2xl mx-auto mb-12">
                Five interconnected systems that transform your workspace from chaos to clarity. The Workflow Desk System sits at the center — the other four support the movement of information.
              </motion.p>

              {/* Framework Diagram */}
              <motion.div variants={fadeUp} className="mb-16">
                <Card className="bg-card border-border overflow-hidden">
                  <CardContent className="p-2 md:p-6">
                    <img src={frameworkDiagram} alt="Workflow Office Organization System — 5 systems with Workflow Desk at center" className="w-full max-w-3xl mx-auto rounded-lg" />
                  </CardContent>
                </Card>
              </motion.div>

              {/* System Cards */}
              <div className="space-y-8">
                {SYSTEMS.map((sys) => (
                  <motion.div key={sys.num} variants={fadeUp}>
                    <Card className="bg-card border-border hover:border-accent/30 transition-colors">
                      <CardContent className="p-6 md:p-8">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                            <sys.icon className="w-6 h-6 text-accent" />
                          </div>
                          <div>
                            <Badge variant="outline" className="text-xs mb-1 border-accent/30 text-accent">System {sys.num}</Badge>
                            <h3 className="font-heading text-xl md:text-2xl font-bold text-foreground">{sys.name}</h3>
                          </div>
                        </div>
                        <p className="font-body text-muted-foreground mb-4">{sys.purpose}</p>
                        <div className="grid md:grid-cols-3 gap-4">
                          <div>
                            <h4 className="font-heading text-sm font-semibold text-foreground mb-2">Examples</h4>
                            <ul className="space-y-1">
                              {sys.examples.map((ex) => (
                                <li key={ex} className="font-body text-sm text-muted-foreground flex items-start gap-2">
                                  <Check className="w-3 h-3 text-accent mt-1 shrink-0" /> {ex}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-heading text-sm font-semibold text-foreground mb-2">Tools</h4>
                            <ul className="space-y-1">
                              {sys.tools.map((t) => (
                                <li key={t} className="font-body text-sm text-muted-foreground flex items-start gap-2">
                                  <Check className="w-3 h-3 text-accent mt-1 shrink-0" /> {t}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="md:border-l md:border-border md:pl-4">
                            <h4 className="font-heading text-sm font-semibold text-foreground mb-2">Key Principle</h4>
                            <p className="font-body text-sm text-accent italic">"{sys.principle}"</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Workflow Desk Diagram */}
        <section className="py-16 px-4 bg-muted/30">
          <div className="container mx-auto max-w-5xl">
            <motion.div variants={staggerContainer()} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <motion.h2 variants={fadeUp} className="font-heading text-3xl font-bold text-foreground text-center mb-4">
                The Workflow Desk Layout
              </motion.h2>
              <motion.p variants={fadeUp} className="font-body text-muted-foreground text-center max-w-xl mx-auto mb-8">
                Your desk becomes a workflow conveyor. Documents move through five zones — never stagnating.
              </motion.p>
              <motion.div variants={fadeUp} className="mb-10">
                <Card className="bg-card border-border overflow-hidden">
                  <CardContent className="p-2 md:p-6">
                    <img src={deskDiagram} alt="Workflow desk layout with 5 zones: Funnel, Look Over, Operate, Warehouse, Store" className="w-full max-w-3xl mx-auto rounded-lg" />
                  </CardContent>
                </Card>
              </motion.div>

              {/* Desk Zone Cards */}
              <div className="grid md:grid-cols-5 gap-3">
                {DESK_ZONES.map((zone, i) => (
                  <motion.div key={zone.name} variants={fadeUp}>
                    <Card className="bg-card border-border text-center h-full">
                      <CardContent className="p-4">
                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${zone.color} flex items-center justify-center mx-auto mb-2`}>
                          <zone.icon className="w-5 h-5 text-white" />
                        </div>
                        <h4 className="font-heading text-sm font-bold text-foreground">{zone.name}</h4>
                        <p className="font-body text-xs text-muted-foreground mt-1">{zone.desc}</p>
                        <Badge variant="outline" className="mt-2 text-[10px] border-border">{zone.position}</Badge>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {/* Flow path */}
              <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
                {DESK_ZONES.map((zone, i) => (
                  <span key={zone.name} className="flex items-center gap-2">
                    <span className="font-heading text-sm text-accent font-semibold">{zone.name}</span>
                    {i < DESK_ZONES.length - 1 && <ArrowRight className="w-4 h-4 text-muted-foreground" />}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Productivity Map */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-5xl">
            <motion.div variants={staggerContainer()} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <motion.h2 variants={fadeUp} className="font-heading text-3xl font-bold text-foreground text-center mb-4">
                The Workflow Productivity Map™
              </motion.h2>
              <motion.p variants={fadeUp} className="font-body text-muted-foreground text-center max-w-xl mx-auto mb-8">
                The entire system in a single visual. Perfect for presentations, funnels, and desk reference.
              </motion.p>
              <motion.div variants={fadeUp}>
                <Card className="bg-card border-border overflow-hidden">
                  <CardContent className="p-2 md:p-6">
                    <img src={productivityMap} alt="The Workflow Productivity Map — complete system overview" className="w-full max-w-3xl mx-auto rounded-lg" />
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Printable Desk Labels */}
        <section className="py-16 px-4 bg-muted/30 print:break-before-page">
          <div className="container mx-auto max-w-4xl">
            <motion.div variants={staggerContainer()} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <motion.h2 variants={fadeUp} className="font-heading text-3xl font-bold text-foreground text-center mb-2">
                Printable Desk Labels
              </motion.h2>
              <motion.p variants={fadeUp} className="font-body text-muted-foreground text-center mb-8">
                Cut and place on desk trays, binders, and folders.
              </motion.p>
              <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {DESK_LABELS.map((label) => (
                  <div key={label} className="border-2 border-dashed border-accent/40 rounded-lg p-4 text-center bg-card">
                    <span className="font-heading text-lg font-bold text-foreground tracking-wide uppercase">{label}</span>
                  </div>
                ))}
              </motion.div>
              <div className="text-center mt-6">
                <Button variant="outline" onClick={handlePrint} className="border-accent/30 text-accent hover:bg-accent/10">
                  <Printer className="mr-2 w-4 h-4" /> Print Labels
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 10-Minute Desk Reset Checklist */}
        <section className="py-16 px-4 print:break-before-page">
          <div className="container mx-auto max-w-3xl">
            <motion.div variants={staggerContainer()} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <motion.h2 variants={fadeUp} className="font-heading text-3xl font-bold text-foreground text-center mb-2">
                The 10-Minute Desk Reset™
              </motion.h2>
              <motion.p variants={fadeUp} className="font-body text-muted-foreground text-center mb-8">
                Run through this checklist at the end of each day to keep your workflow clear.
              </motion.p>
              <motion.div variants={fadeUp}>
                <Card className="bg-card border-border">
                  <CardContent className="p-6 md:p-8">
                    <div className="space-y-3">
                      {DESK_RESET_ITEMS.map((item, i) => (
                        <button
                          key={i}
                          onClick={() => toggleCheck(i)}
                          className="flex items-start gap-3 w-full text-left group hover:bg-muted/50 rounded-lg p-2 -mx-2 transition-colors"
                        >
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${checkedItems[i] ? "bg-accent border-accent" : "border-muted-foreground/30"}`}>
                            {checkedItems[i] && <Check className="w-3 h-3 text-accent-foreground" />}
                          </div>
                          <span className={`font-body text-sm transition-colors ${checkedItems[i] ? "text-muted-foreground line-through" : "text-foreground"}`}>
                            {item}
                          </span>
                        </button>
                      ))}
                    </div>
                    <div className="mt-6 pt-4 border-t border-border text-center">
                      <p className="font-body text-xs text-muted-foreground">
                        {Object.values(checkedItems).filter(Boolean).length} of {DESK_RESET_ITEMS.length} complete
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
              <div className="text-center mt-6">
                <Button variant="outline" onClick={handlePrint} className="border-accent/30 text-accent hover:bg-accent/10">
                  <Printer className="mr-2 w-4 h-4" /> Print Checklist
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Quick Start Guide */}
        <section className="py-16 px-4 bg-muted/30 print:break-before-page">
          <div className="container mx-auto max-w-3xl">
            <motion.div variants={staggerContainer()} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <motion.h2 variants={fadeUp} className="font-heading text-3xl font-bold text-foreground text-center mb-2">
                5-Minute Quick Start
              </motion.h2>
              <motion.p variants={fadeUp} className="font-body text-muted-foreground text-center mb-8">
                Implement the entire system in five simple steps.
              </motion.p>
              <motion.div variants={fadeUp} className="space-y-4">
                {QUICK_START_STEPS.map((s) => (
                  <Card key={s.step} className="bg-card border-border">
                    <CardContent className="p-5 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                        <span className="font-heading text-lg font-bold text-accent">{s.step}</span>
                      </div>
                      <div>
                        <h4 className="font-heading text-base font-bold text-foreground">{s.title}</h4>
                        <p className="font-body text-sm text-muted-foreground mt-1">{s.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Full Guide Accordion */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-4xl">
            <motion.div variants={staggerContainer()} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <motion.h2 variants={fadeUp} className="font-heading text-3xl font-bold text-foreground text-center mb-2">
                Complete Implementation Guide
              </motion.h2>
              <motion.p variants={fadeUp} className="font-body text-muted-foreground text-center mb-8">
                Detailed instructions for each system — expand any section to learn more.
              </motion.p>
              <motion.div variants={fadeUp}>
                <Accordion type="multiple" className="space-y-3">
                  <AccordionItem value="overview" className="border border-border rounded-lg px-4 bg-card">
                    <AccordionTrigger className="font-heading text-base font-bold text-foreground hover:no-underline">
                      Overview — Why This System Works
                    </AccordionTrigger>
                    <AccordionContent className="font-body text-sm text-muted-foreground space-y-3 pb-4">
                      <p>Most professionals suffer from what we call "information pile-up" — documents, notes, and tasks accumulate on the desk with no system for movement. The Workflow Office Organization System solves this by creating five interconnected stations that move information from capture to completion.</p>
                      <p>The Workflow Desk is the engine of the system. It processes active work through five zones (Funnel → Look Over → Operate → Warehouse → Store), ensuring every document has a clear destination. The Capture, Reference, Archive, and Digital systems support this movement — feeding material in and routing completed work out.</p>
                      <p>This framework can be implemented in under one hour and maintained with a daily 10-minute desk reset.</p>
                    </AccordionContent>
                  </AccordionItem>
                  {SYSTEMS.map((sys) => (
                    <AccordionItem key={sys.num} value={`sys-${sys.num}`} className="border border-border rounded-lg px-4 bg-card">
                      <AccordionTrigger className="font-heading text-base font-bold text-foreground hover:no-underline">
                        <span className="flex items-center gap-2">
                          <sys.icon className="w-4 h-4 text-accent" />
                          System {sys.num}: {sys.name}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="font-body text-sm text-muted-foreground space-y-4 pb-4">
                        <p><strong className="text-foreground">Purpose:</strong> {sys.purpose}</p>
                        <div>
                          <strong className="text-foreground">What goes here:</strong>
                          <ul className="mt-1 ml-4 list-disc space-y-1">
                            {sys.examples.map((ex) => <li key={ex}>{ex}</li>)}
                          </ul>
                        </div>
                        <div>
                          <strong className="text-foreground">Recommended tools:</strong>
                          <ul className="mt-1 ml-4 list-disc space-y-1">
                            {sys.tools.map((t) => <li key={t}>{t}</li>)}
                          </ul>
                        </div>
                        <div className="bg-accent/5 border border-accent/20 rounded-lg p-3">
                          <p className="italic text-accent text-sm">💡 Key Principle: "{sys.principle}"</p>
                        </div>
                        {sys.num === 2 && (
                          <div className="bg-muted/50 rounded-lg p-4">
                            <h5 className="font-heading text-sm font-semibold text-foreground mb-2">The 5 Desk Zones</h5>
                            <div className="space-y-2">
                              {DESK_ZONES.map((z) => (
                                <div key={z.name} className="flex items-center gap-2">
                                  <div className={`w-3 h-3 rounded bg-gradient-to-br ${z.color}`} />
                                  <span className="font-heading text-xs font-bold text-foreground">{z.name}</span>
                                  <span className="text-xs text-muted-foreground">— {z.desc}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                  <AccordionItem value="maintenance" className="border border-border rounded-lg px-4 bg-card">
                    <AccordionTrigger className="font-heading text-base font-bold text-foreground hover:no-underline">
                      Daily Maintenance — The 10-Minute Desk Reset
                    </AccordionTrigger>
                    <AccordionContent className="font-body text-sm text-muted-foreground space-y-3 pb-4">
                      <p>At the end of each workday, spend 10 minutes running through the Desk Reset Checklist above. This simple habit ensures your system stays organized and tomorrow starts with clarity.</p>
                      <p>The goal: zero items in your Funnel tray, active work staged in Operate, and all completed materials routed to Archive or Digital storage.</p>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </div>

      {/* Funnel Tier CTA */}
      <section className="py-16 px-4 bg-accent/5 border-y border-accent/20">
        <div className="container mx-auto max-w-4xl">
          <motion.div variants={staggerContainer()} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center">
            <motion.h2 variants={fadeUp} className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-4">
              Ready to Implement?
            </motion.h2>
            <motion.p variants={fadeUp} className="font-body text-muted-foreground mb-8 max-w-xl mx-auto">
              Choose the level that fits your needs — from a free daily reset checklist to the complete organization system.
            </motion.p>
            <motion.div variants={fadeUp} className="grid md:grid-cols-3 gap-4">
              <Card className="bg-card border-border">
                <CardContent className="p-6 text-center">
                  <Badge className="mb-3 bg-emerald-500/10 text-emerald-400 border-emerald-500/30">Free</Badge>
                  <h4 className="font-heading text-lg font-bold text-foreground mb-2">10-Minute Desk Reset</h4>
                  <p className="font-body text-xs text-muted-foreground mb-4">Daily checklist to keep your workspace organized</p>
                  <Button variant="outline" size="sm" onClick={handlePrint} className="border-accent/30 text-accent">
                    <Printer className="mr-1 w-3 h-3" /> Print Free
                  </Button>
                </CardContent>
              </Card>
              <Card className="bg-card border-accent/30 ring-1 ring-accent/20">
                <CardContent className="p-6 text-center">
                  <Badge className="mb-3 bg-accent/10 text-accent border-accent/30">Popular</Badge>
                  <h4 className="font-heading text-lg font-bold text-foreground mb-2">Workflow Desk System Kit</h4>
                  <p className="font-body text-xs text-muted-foreground mb-4">Desk zones, labels, and quick start guide</p>
                  <Link to="/funnel/workflow-office-system">
                    <Button size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                      Get the Kit <ArrowRight className="ml-1 w-3 h-3" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-6 text-center">
                  <Badge className="mb-3 bg-amber-500/10 text-amber-400 border-amber-500/30">Complete</Badge>
                  <h4 className="font-heading text-lg font-bold text-foreground mb-2">Full Organization Guide</h4>
                  <p className="font-body text-xs text-muted-foreground mb-4">All 5 systems + diagrams + printable toolkit</p>
                  <Link to="/funnel/workflow-office-system">
                    <Button size="sm" variant="outline" className="border-accent/30 text-accent hover:bg-accent/10">
                      Learn More <ArrowRight className="ml-1 w-3 h-3" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Creator Attribution */}
      <section className="py-10 px-4 text-center">
        <p className="font-body text-sm text-muted-foreground">
          Created by <strong className="text-foreground">Dr. Lyman Montgomery</strong>
        </p>
        <p className="font-body text-xs text-muted-foreground/60 mt-1">
          Part of the Workflow Productivity Framework™
        </p>
      </section>

      <Footer />
    </>
  );
};

export default WorkflowOfficeSystem;
