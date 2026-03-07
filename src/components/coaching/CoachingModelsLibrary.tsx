import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow } from "@/lib/motion";
import { Button } from "@/components/ui/button";
import { buttonSpring } from "@/lib/motion";
import { BookOpen, ChevronDown, ArrowRight, Sparkles, Download, Target, Users, Brain, ChevronsUpDown, ChevronsDownUp } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";

const MotionButton = motion.create(Button);

interface CoachingModel {
  name: string;
  tagline: string;
  about: string;
  whenToUse: string;
  steps: { letter: string; label: string; question: string }[];
}

interface ModelCategory {
  id: string;
  label: string;
  icon: typeof Target;
  description: string;
  color: "accent" | "secondary" | "primary";
  models: CoachingModel[];
}

const categories: ModelCategory[] = [
  {
    id: "goal",
    label: "Goal & Action",
    icon: Target,
    description: "Frameworks for setting goals, solving problems, and creating action plans.",
    color: "accent",
    models: [
      {
        name: "GROW",
        tagline: "The most popular coaching framework worldwide",
        about: "A simple yet powerful method for goal-setting and problem-solving. Helps clients move from where they are now to where they want to be.",
        whenToUse: "Goal-oriented coaching, problem-solving, and action plans.",
        steps: [
          { letter: "G", label: "Goal", question: "What do you want to achieve?" },
          { letter: "R", label: "Reality", question: "What is happening now?" },
          { letter: "O", label: "Options", question: "What options do you see?" },
          { letter: "W", label: "Will", question: "What will you do, by when?" },
        ],
      },
      {
        name: "TGROW",
        tagline: "GROW enhanced with Topic clarity",
        about: "Adds a crucial first step to GROW: Topic. Ensures you're coaching on what the client really wants to discuss.",
        whenToUse: "Vague concerns, multiple issues, or ensuring you coach the right topic.",
        steps: [
          { letter: "T", label: "Topic", question: "What do you want to talk about today?" },
          { letter: "G", label: "Goal", question: "What do you want to achieve?" },
          { letter: "R", label: "Reality", question: "What's happening now?" },
          { letter: "O", label: "Options", question: "What options do you see?" },
          { letter: "W", label: "Will", question: "What will you do, by when?" },
        ],
      },
      {
        name: "ACHIEVE",
        tagline: "Comprehensive goal achievement framework",
        about: "A thorough, systematic approach to helping clients set and accomplish meaningful goals with accountability.",
        whenToUse: "Major goal-setting sessions, quarterly planning, big life transitions.",
        steps: [
          { letter: "A", label: "Assess", question: "What's the current situation?" },
          { letter: "C", label: "Creative Brainstorm", question: "What are all the possibilities?" },
          { letter: "H", label: "Hone Goals", question: "What specific goal will you pursue?" },
          { letter: "I", label: "Initiate Options", question: "What's your action plan?" },
          { letter: "E", label: "Evaluate", question: "What are the pros and cons?" },
          { letter: "V", label: "Valid Action Plan", question: "Is this plan realistic?" },
          { letter: "E", label: "Encourage Momentum", question: "How will you stay motivated?" },
        ],
      },
      {
        name: "SMART+",
        tagline: "Goal-setting with built-in accountability",
        about: "Takes traditional SMART goals and adds crucial coaching questions to ensure goals are meaningful and achievable.",
        whenToUse: "Setting goals that actually work, when goals are too vague.",
        steps: [
          { letter: "S", label: "Specific", question: "What exactly do you want to accomplish?" },
          { letter: "M", label: "Measurable", question: "How will you measure success?" },
          { letter: "A", label: "Achievable", question: "Is this realistic?" },
          { letter: "R", label: "Relevant", question: "Why does this goal matter?" },
          { letter: "T", label: "Time-bound", question: "When will you achieve this?" },
        ],
      },
      {
        name: "WOOP",
        tagline: "Mental contrasting for goal achievement",
        about: "A science-backed mental strategy that helps people achieve their goals by visualizing success AND preparing for obstacles.",
        whenToUse: "Clients who struggle with follow-through or procrastination.",
        steps: [
          { letter: "W", label: "Wish", question: "What's your wish or goal?" },
          { letter: "O", label: "Outcome", question: "What's the best outcome?" },
          { letter: "O", label: "Obstacle", question: "What's the main inner obstacle?" },
          { letter: "P", label: "Plan", question: "If [obstacle], then I will [action]" },
        ],
      },
    ],
  },
  {
    id: "relationship",
    label: "Relationship & Communication",
    icon: Users,
    description: "Frameworks for building trust, deep listening, and coaching conversations.",
    color: "secondary",
    models: [
      {
        name: "CLEAR",
        tagline: "Structured approach for clarity and action",
        about: "Emphasizes contracting, active listening, and creating clear action steps. Excellent for building strong coaching relationships.",
        whenToUse: "New coaching relationships, complex situations requiring deep listening.",
        steps: [
          { letter: "C", label: "Contracting", question: "What agreement do we need?" },
          { letter: "L", label: "Listening", question: "What's beneath the words?" },
          { letter: "E", label: "Exploring", question: "What needs deeper exploration?" },
          { letter: "A", label: "Action", question: "What specific actions will be taken?" },
          { letter: "R", label: "Review", question: "What did we accomplish?" },
        ],
      },
      {
        name: "FUEL",
        tagline: "Conversational coaching for ongoing development",
        about: "Designed for frequent, shorter coaching conversations. Practical for managers coaching their teams.",
        whenToUse: "Regular check-ins, performance conversations, manager-as-coach scenarios.",
        steps: [
          { letter: "F", label: "Frame", question: "What are we focusing on today?" },
          { letter: "U", label: "Understand", question: "What's the current situation?" },
          { letter: "E", label: "Explore", question: "What possibilities exist?" },
          { letter: "L", label: "Lay Out", question: "What's the plan moving forward?" },
        ],
      },
      {
        name: "Appreciative Inquiry",
        tagline: "Discover and amplify what's already working",
        about: "Focuses on discovering and amplifying strengths rather than fixing weaknesses. Powerful for teams and organizational change.",
        whenToUse: "Building on success, team development, culture change.",
        steps: [
          { letter: "D", label: "Discover", question: "What's working well?" },
          { letter: "D", label: "Dream", question: "What's the boldest possibility?" },
          { letter: "D", label: "Design", question: "What should the ideal look like?" },
          { letter: "D", label: "Deliver", question: "What actions will make this real?" },
        ],
      },
      {
        name: "Wheel of Life",
        tagline: "Holistic life balance assessment",
        about: "Helps clients assess satisfaction across key life areas and identify where to focus their energy.",
        whenToUse: "Life coaching, initial assessments, quarterly reviews.",
        steps: [
          { letter: "C", label: "Current Assessment", question: "Rate satisfaction in each area (1-10)" },
          { letter: "I", label: "Insights", question: "What patterns do you notice?" },
          { letter: "P", label: "Priorities", question: "Which 1-2 areas to focus on?" },
          { letter: "V", label: "Vision", question: "What would a 10/10 look like?" },
          { letter: "A", label: "Action Steps", question: "What will move you forward?" },
        ],
      },
      {
        name: "OSCAR",
        tagline: "Solution-focused framework for practical change",
        about: "Designed for quick, practical coaching conversations that focus on what's already working and small steps forward.",
        whenToUse: "Regular check-ins, managers coaching teams, building momentum.",
        steps: [
          { letter: "O", label: "Outcome", question: "What's your preferred outcome?" },
          { letter: "S", label: "Scaling", question: "Where are you now (1-10)?" },
          { letter: "C", label: "Counters", question: "When has it been better?" },
          { letter: "A", label: "Affirm & Action", question: "What small action can you take?" },
          { letter: "R", label: "Review", question: "How will you know it's working?" },
        ],
      },
    ],
  },
  {
    id: "mindset",
    label: "Mindset & Strategy",
    icon: Brain,
    description: "Frameworks for shifting thinking patterns, solving complex problems, and strategic planning.",
    color: "primary",
    models: [
      {
        name: "Cognitive Behavioral",
        tagline: "Transform thinking patterns to change results",
        about: "Based on CBT principles, helps clients identify and shift unhelpful thought patterns that drive unwanted behaviors.",
        whenToUse: "Limiting beliefs, self-sabotage, and connecting thoughts to results.",
        steps: [
          { letter: "S", label: "Situation", question: "What's the specific trigger?" },
          { letter: "T", label: "Thoughts", question: "What thoughts come up?" },
          { letter: "F", label: "Feelings", question: "What emotions result?" },
          { letter: "A", label: "Actions", question: "What behaviors follow?" },
          { letter: "R", label: "Reframe", question: "What's a more helpful way to think?" },
          { letter: "N", label: "New Action", question: "What will you do differently?" },
        ],
      },
      {
        name: "Solution-Focused",
        tagline: "Focus on solutions, not problems",
        about: "Assumes clients have the resources they need. Focuses on what's working and building on success.",
        whenToUse: "Clients stuck in negative thinking, shifting energy toward possibility.",
        steps: [
          { letter: "M", label: "Miracle Question", question: "If a miracle happened, what would change?" },
          { letter: "S", label: "Scaling", question: "Where are you now on a scale of 1-10?" },
          { letter: "E", label: "Exceptions", question: "When has this been less severe?" },
          { letter: "R", label: "Resources", question: "What strengths do you have?" },
          { letter: "S", label: "Small Actions", question: "What small step can you take?" },
        ],
      },
      {
        name: "OSKAR",
        tagline: "Solution-focused coaching for positive change",
        about: "A solution-focused approach that emphasizes what's working and builds on strengths rather than dwelling on problems.",
        whenToUse: "Clients stuck in problem-thinking, need motivation, or focusing on strengths.",
        steps: [
          { letter: "O", label: "Outcome", question: "What does success look like?" },
          { letter: "S", label: "Scaling", question: "On a scale of 1-10, where are you?" },
          { letter: "K", label: "Know-how", question: "What skills do you already have?" },
          { letter: "A", label: "Affirm & Action", question: "What small step can you take?" },
          { letter: "R", label: "Review", question: "How will you know it's working?" },
        ],
      },
      {
        name: "POSITIVE",
        tagline: "Strategic framework for business coaching",
        about: "A comprehensive business coaching model covering strategy, execution, and encouragement. Excellent for entrepreneurs and executives.",
        whenToUse: "Strategic planning, business growth coaching, complex initiatives.",
        steps: [
          { letter: "P", label: "Purpose", question: "What's the core purpose?" },
          { letter: "O", label: "Objectives", question: "What are the measurable objectives?" },
          { letter: "S", label: "Strategy", question: "What's the overall approach?" },
          { letter: "T", label: "Tactics", question: "What are the specific actions?" },
          { letter: "I", label: "Investment", question: "What resources are needed?" },
          { letter: "V", label: "Validation", question: "How will you measure success?" },
          { letter: "E", label: "Encouragement", question: "What support is needed?" },
        ],
      },
      {
        name: "PRACTICE",
        tagline: "Problem-solving with practical implementation",
        about: "A systematic approach for working through challenges with concrete evaluation and implementation steps.",
        whenToUse: "Complex problems, decision-making, and structured thinking.",
        steps: [
          { letter: "P", label: "Problem", question: "What's the specific challenge?" },
          { letter: "R", label: "Realistic Goal", question: "What's a realistic outcome?" },
          { letter: "A", label: "Alternatives", question: "What are the possible solutions?" },
          { letter: "C", label: "Consequences", question: "What are the pros and cons?" },
          { letter: "T", label: "Try Out", question: "Which solution will you test first?" },
          { letter: "I", label: "Implement", question: "What's the implementation plan?" },
          { letter: "E", label: "Evaluate", question: "How will you evaluate it?" },
        ],
      },
    ],
  },
];

/* ── Color maps ── */
const colorMap = {
  accent: {
    tab: "border-accent bg-accent/10 text-accent",
    tabInactive: "border-transparent text-muted-foreground hover:text-accent hover:bg-accent/5",
    badge: "bg-accent/15 text-accent",
    border: "border-accent/20",
    bg: "bg-accent/[0.03]",
    stepBg: "border-accent/20 bg-accent/[0.06]",
    stepText: "text-accent",
    count: "text-accent",
  },
  secondary: {
    tab: "border-secondary bg-secondary/10 text-secondary",
    tabInactive: "border-transparent text-muted-foreground hover:text-secondary hover:bg-secondary/5",
    badge: "bg-secondary/15 text-secondary",
    border: "border-secondary/20",
    bg: "bg-secondary/[0.03]",
    stepBg: "border-secondary/20 bg-secondary/[0.06]",
    stepText: "text-secondary",
    count: "text-secondary",
  },
  primary: {
    tab: "border-primary bg-primary/10 text-primary",
    tabInactive: "border-transparent text-muted-foreground hover:text-primary hover:bg-primary/5",
    badge: "bg-primary/15 text-primary",
    border: "border-primary/20",
    bg: "bg-primary/[0.03]",
    stepBg: "border-primary/20 bg-primary/[0.06]",
    stepText: "text-primary",
    count: "text-primary",
  },
};

/* ── Model Accordion Item ── */
const ModelAccordionItem = ({ model, color, open, onToggle }: { model: CoachingModel; color: "accent" | "secondary" | "primary"; open: boolean; onToggle: () => void }) => {
  const c = colorMap[color];

  return (
    <div className={`rounded-xl border transition-all duration-300 ${open ? `${c.border} ${c.bg}` : "border-border/30 hover:border-border/50"}`}>
      <button
        onClick={onToggle}
        className="w-full text-left px-4 py-3.5 flex items-center gap-3"
      >
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-heading font-bold text-xs ${c.badge}`}>
          {model.name.charAt(0)}
        </span>
        <div className="flex-1 min-w-0">
          <span className="font-heading text-sm font-bold block leading-tight">{model.name}</span>
          <span className="font-body text-xs text-muted-foreground">{model.tagline}</span>
        </div>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3 border-t border-border/20 pt-3">
              <p className="font-body text-sm text-muted-foreground leading-relaxed">{model.about}</p>
              <div className="rounded-lg bg-muted/50 border border-border/30 px-3 py-2">
                <p className="text-xs font-bold uppercase tracking-wider mb-0.5" style={{ color: `hsl(var(--${color}))` }}>
                  ⚡ When to use
                </p>
                <p className="font-body text-xs text-muted-foreground">{model.whenToUse}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {model.steps.map((step, i) => (
                  <div key={i} className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs ${c.stepBg}`}>
                    <span className={`font-heading font-bold ${c.stepText}`}>{step.letter}</span>
                    <span className="text-foreground/80">{step.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Main Section ── */
/* ── Category Accordion ── */
const CategoryAccordion = ({ category }: { category: ModelCategory }) => {
  const [open, setOpen] = useState(false);
  const [openModels, setOpenModels] = useState<Set<string>>(new Set());
  const c = colorMap[category.color];
  const Icon = category.icon;

  const allModelsOpen = category.models.every((m) => openModels.has(m.name));

  const toggleModel = (name: string) => {
    setOpenModels((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const expandAllModels = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = new Set<string>();
    category.models.forEach((m) => next.add(m.name));
    setOpenModels(next);
  };

  const collapseAllModels = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenModels(new Set());
  };

  return (
    <div className={`rounded-2xl border-2 transition-all duration-300 ${open ? `${c.border} shadow-lg` : "border-border/30 hover:border-border/50"}`}>
      {/* Category header */}
      <button
        onClick={() => setOpen(!open)}
        className={`w-full text-left px-5 py-5 flex items-center gap-4 rounded-2xl transition-all ${open ? c.bg : "hover:bg-muted/30"}`}
      >
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.badge}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="font-heading text-lg font-bold block leading-tight">{category.label}</span>
          <span className="font-body text-sm text-muted-foreground">{category.description}</span>
        </div>
        <span className={`text-xs font-bold rounded-full px-2.5 py-1 ${c.badge}`}>
          {category.models.length}
        </span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
          <ChevronDown className="w-5 h-5 text-muted-foreground" />
        </motion.div>
      </button>

      {/* Expanded models */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-1">
              {/* Expand/Collapse all models */}
              <div className="flex justify-end mb-2">
                <button
                  onClick={allModelsOpen ? collapseAllModels : expandAllModels}
                  className={`flex items-center gap-1.5 text-xs font-body font-semibold px-3 py-1.5 rounded-lg border transition-all duration-200 ${c.border} ${c.bg} hover:opacity-80`}
                >
                  {allModelsOpen ? (
                    <>
                      <ChevronsDownUp className={`w-3.5 h-3.5 ${c.stepText}`} />
                      <span className={c.stepText}>Collapse All</span>
                    </>
                  ) : (
                    <>
                      <ChevronsUpDown className={`w-3.5 h-3.5 ${c.stepText}`} />
                      <span className={c.stepText}>Expand All</span>
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-2">
                {category.models.map((model) => (
                  <ModelAccordionItem
                    key={model.name}
                    model={model}
                    color={category.color}
                    open={openModels.has(model.name)}
                    onToggle={() => toggleModel(model.name)}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Main Section ── */
const CoachingModelsLibrary = () => {
  return (
    <section
      className="py-24 bg-gradient-to-b from-secondary/[0.04] via-background to-accent/[0.06]"
      aria-label="Coaching Models Library"
    >
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="max-w-4xl mx-auto text-center mb-12"
        >
          <motion.div variants={lineGrow} className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
          <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            15 Industry-Standard Models,{" "}
            <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
              Three Categories
            </span>
          </motion.h2>
          <motion.p variants={fadeUp} className="font-body text-muted-foreground max-w-2xl mx-auto">
            The same frameworks taught in ICF programs and used by top coaches worldwide — organized by coaching focus so you can find the right model for any client situation.
          </motion.p>
        </motion.div>

        {/* Category Accordions */}
        <div className="max-w-3xl mx-auto space-y-3">
          {categories.map((cat) => (
            <CategoryAccordion key={cat.id} category={cat} />
          ))}
        </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* CTA */}
        <div className="max-w-3xl mx-auto mt-10">
          <ScrollReveal>
            <div className="rounded-2xl border border-accent/20 bg-accent/[0.04] p-6 md:p-8 text-center">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-accent" />
                <p className="font-heading font-bold text-lg">All 15 Models. One Login. Any Device.</p>
              </div>
              <p className="font-body text-muted-foreground mb-6 max-w-lg mx-auto">
                Use your favorite coaching model or learn a new one — all integrated into your session notes on the Clarity Coaching Platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a href="https://www.focuseddriven.com/account/signup" target="_blank" rel="noopener noreferrer">
                  <MotionButton size="lg" {...buttonSpring} className="btn-premium w-full">
                    <BookOpen className="w-5 h-5 mr-2" />
                    Access the Clarity Platform
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </MotionButton>
                </a>
                <a href="https://www.focuseddriven.com" target="_blank" rel="noopener noreferrer">
                  <MotionButton size="lg" variant="outline" {...buttonSpring} className="w-full">
                    <Download className="w-5 h-5 mr-2" />
                    Download the Clarity App
                  </MotionButton>
                </a>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default CoachingModelsLibrary;
