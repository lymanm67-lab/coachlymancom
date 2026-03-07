import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow } from "@/lib/motion";
import { Button } from "@/components/ui/button";
import { buttonSpring } from "@/lib/motion";
import { BookOpen, ChevronDown, ChevronUp, ArrowRight, Sparkles, Download } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";

const MotionButton = motion.create(Button);

interface CoachingModel {
  number: string;
  name: string;
  tagline: string;
  about: string;
  whenToUse: string;
  steps: { letter: string; label: string; question: string }[];
  color: string;
}

const models: CoachingModel[] = [
  {
    number: "01",
    name: "GROW",
    tagline: "The most popular coaching framework worldwide",
    about: "A simple yet powerful method for goal-setting and problem-solving. Helps clients move from where they are now to where they want to be.",
    whenToUse: "Goal-oriented coaching, problem-solving, and action plans. Works well for executives, entrepreneurs, and personal development.",
    steps: [
      { letter: "G", label: "Goal", question: "What do you want to achieve?" },
      { letter: "R", label: "Reality", question: "What is happening now?" },
      { letter: "O", label: "Options", question: "What options do you see?" },
      { letter: "W", label: "Will", question: "What will you do, by when?" },
    ],
    color: "accent",
  },
  {
    number: "02",
    name: "CLEAR",
    tagline: "Structured approach for clarity and action",
    about: "Emphasizes contracting, active listening, and creating clear action steps. Excellent for building strong coaching relationships.",
    whenToUse: "New coaching relationships, complex situations requiring deep listening, and when building trust is essential.",
    steps: [
      { letter: "C", label: "Contracting", question: "What agreement do we need?" },
      { letter: "L", label: "Listening", question: "What's beneath the words?" },
      { letter: "E", label: "Exploring", question: "What needs deeper exploration?" },
      { letter: "A", label: "Action", question: "What specific actions will be taken?" },
      { letter: "R", label: "Review", question: "What did we accomplish?" },
    ],
    color: "secondary",
  },
  {
    number: "03",
    name: "OSKAR",
    tagline: "Solution-focused coaching for positive change",
    about: "A solution-focused approach that emphasizes what's working and builds on strengths rather than dwelling on problems.",
    whenToUse: "Clients stuck in problem-thinking, need motivation, or when focusing on strengths and successes.",
    steps: [
      { letter: "O", label: "Outcome", question: "What does success look like?" },
      { letter: "S", label: "Scaling", question: "On a scale of 1-10, where are you?" },
      { letter: "K", label: "Know-how", question: "What skills do you already have?" },
      { letter: "A", label: "Affirm & Action", question: "What small step can you take?" },
      { letter: "R", label: "Review", question: "How will you know it's working?" },
    ],
    color: "accent",
  },
  {
    number: "04",
    name: "FUEL",
    tagline: "Conversational coaching for ongoing development",
    about: "Designed for frequent, shorter coaching conversations. Practical for managers coaching their teams and ongoing development.",
    whenToUse: "Regular check-ins, performance conversations, quick problem-solving, and manager-as-coach scenarios.",
    steps: [
      { letter: "F", label: "Frame", question: "What are we focusing on today?" },
      { letter: "U", label: "Understand", question: "What's the current situation?" },
      { letter: "E", label: "Explore", question: "What possibilities exist?" },
      { letter: "L", label: "Lay Out", question: "What's the plan moving forward?" },
    ],
    color: "secondary",
  },
  {
    number: "05",
    name: "POSITIVE",
    tagline: "Strategic framework for business coaching",
    about: "A comprehensive business coaching model covering strategy, execution, and encouragement. Excellent for entrepreneurs and executives.",
    whenToUse: "Strategic planning sessions, business growth coaching, and leaders thinking through complex initiatives.",
    steps: [
      { letter: "P", label: "Purpose", question: "What's the core purpose?" },
      { letter: "O", label: "Objectives", question: "What are the measurable objectives?" },
      { letter: "S", label: "Strategy", question: "What's the overall approach?" },
      { letter: "T", label: "Tactics", question: "What are the specific actions?" },
      { letter: "I", label: "Investment", question: "What resources are needed?" },
      { letter: "V", label: "Validation", question: "How will you measure success?" },
      { letter: "E", label: "Encouragement", question: "What support is needed?" },
    ],
    color: "accent",
  },
  {
    number: "06",
    name: "PRACTICE",
    tagline: "Problem-solving with practical implementation",
    about: "A systematic approach for working through challenges with concrete evaluation and implementation steps.",
    whenToUse: "Complex problems, decision-making situations, and clients who need structured thinking.",
    steps: [
      { letter: "P", label: "Problem", question: "What's the specific challenge?" },
      { letter: "R", label: "Realistic Goal", question: "What's a realistic outcome?" },
      { letter: "A", label: "Alternatives", question: "What are the possible solutions?" },
      { letter: "C", label: "Consequences", question: "What are the pros and cons?" },
      { letter: "T", label: "Try Out", question: "Which solution will you test first?" },
      { letter: "I", label: "Implement", question: "What's the implementation plan?" },
      { letter: "E", label: "Evaluate", question: "How will you evaluate it?" },
    ],
    color: "secondary",
  },
  {
    number: "07",
    name: "Solution-Focused",
    tagline: "Focus on solutions, not problems",
    about: "Assumes clients have the resources they need. Focuses on what's working and building on success.",
    whenToUse: "Clients stuck in negative thinking, shifting energy toward possibility, and for building confidence.",
    steps: [
      { letter: "M", label: "Miracle Question", question: "If a miracle happened, what would change?" },
      { letter: "S", label: "Scaling", question: "Where are you now on a scale of 1-10?" },
      { letter: "E", label: "Exceptions", question: "When has this been less severe?" },
      { letter: "R", label: "Resources", question: "What strengths do you have?" },
      { letter: "S", label: "Small Actions", question: "What small step can you take?" },
    ],
    color: "accent",
  },
  {
    number: "08",
    name: "Cognitive Behavioral",
    tagline: "Transform thinking patterns to change results",
    about: "Based on CBT principles, helps clients identify and shift unhelpful thought patterns that drive unwanted behaviors.",
    whenToUse: "Limiting beliefs, anxiety, self-sabotage, and helping clients see the connection between thoughts and results.",
    steps: [
      { letter: "S", label: "Situation", question: "What's the specific trigger?" },
      { letter: "T", label: "Thoughts", question: "What thoughts come up?" },
      { letter: "F", label: "Feelings", question: "What emotions result?" },
      { letter: "A", label: "Actions", question: "What behaviors follow?" },
      { letter: "R", label: "Reframe", question: "What's a more helpful way to think?" },
      { letter: "N", label: "New Action", question: "What will you do differently?" },
    ],
    color: "secondary",
  },
  {
    number: "09",
    name: "Appreciative Inquiry",
    tagline: "Discover and amplify what's already working",
    about: "Focuses on discovering and amplifying strengths rather than fixing weaknesses. Powerful for teams and organizational change.",
    whenToUse: "Building on success, team development, culture change, and creating positive momentum.",
    steps: [
      { letter: "D", label: "Discover", question: "What's working well?" },
      { letter: "D", label: "Dream", question: "What's the boldest possibility?" },
      { letter: "D", label: "Design", question: "What should the ideal look like?" },
      { letter: "D", label: "Deliver", question: "What actions will make this real?" },
    ],
    color: "accent",
  },
  {
    number: "10",
    name: "Wheel of Life",
    tagline: "Holistic life balance assessment",
    about: "Helps clients assess satisfaction across key life areas and identify where to focus their energy.",
    whenToUse: "Life coaching, initial assessments, quarterly reviews, and clients seeking better work-life balance.",
    steps: [
      { letter: "C", label: "Current Assessment", question: "Rate satisfaction in each area (1-10)" },
      { letter: "I", label: "Insights", question: "What patterns do you notice?" },
      { letter: "P", label: "Priorities", question: "Which 1-2 areas to focus on?" },
      { letter: "V", label: "Vision", question: "What would a 10/10 look like?" },
      { letter: "A", label: "Action Steps", question: "What will move you forward?" },
    ],
    color: "secondary",
  },
  {
    number: "11",
    name: "TGROW",
    tagline: "GROW enhanced with Topic clarity",
    about: "Adds a crucial first step to GROW: Topic. Ensures you're coaching on what the client really wants to discuss.",
    whenToUse: "Vague concerns, multiple issues, or ensuring you're coaching the right topic from the start.",
    steps: [
      { letter: "T", label: "Topic", question: "What do you want to talk about today?" },
      { letter: "G", label: "Goal", question: "What do you want to achieve?" },
      { letter: "R", label: "Reality", question: "What's happening now?" },
      { letter: "O", label: "Options", question: "What options do you see?" },
      { letter: "W", label: "Will", question: "What will you do, by when?" },
    ],
    color: "accent",
  },
  {
    number: "12",
    name: "OSCAR",
    tagline: "Solution-focused framework for practical change",
    about: "Designed for quick, practical coaching conversations that focus on what's already working and small steps forward.",
    whenToUse: "Regular check-ins, managers coaching teams, limited time, and building momentum through small wins.",
    steps: [
      { letter: "O", label: "Outcome", question: "What's your preferred outcome?" },
      { letter: "S", label: "Scaling", question: "Where are you now (1-10)?" },
      { letter: "C", label: "Counters", question: "When has it been better?" },
      { letter: "A", label: "Affirm & Action", question: "What small action can you take?" },
      { letter: "R", label: "Review", question: "How will you know it's working?" },
    ],
    color: "secondary",
  },
  {
    number: "13",
    name: "ACHIEVE",
    tagline: "Comprehensive goal achievement framework",
    about: "A thorough, systematic approach to helping clients set and accomplish meaningful goals with accountability.",
    whenToUse: "Major goal-setting sessions, quarterly planning, big life transitions, and comprehensive roadmaps.",
    steps: [
      { letter: "A", label: "Assess", question: "What's the current situation?" },
      { letter: "C", label: "Creative Brainstorm", question: "What are all the possibilities?" },
      { letter: "H", label: "Hone Goals", question: "What specific goal will you pursue?" },
      { letter: "I", label: "Initiate Options", question: "What's your action plan?" },
      { letter: "E", label: "Evaluate", question: "What are the pros and cons?" },
      { letter: "V", label: "Valid Action Plan", question: "Is this plan realistic?" },
      { letter: "E", label: "Encourage Momentum", question: "How will you stay motivated?" },
    ],
    color: "accent",
  },
  {
    number: "14",
    name: "SMART+",
    tagline: "Goal-setting with built-in accountability",
    about: "Takes traditional SMART goals and adds crucial coaching questions to ensure goals are meaningful and achievable.",
    whenToUse: "Setting goals that actually work, when goals are too vague, or preventing unrealistic expectations.",
    steps: [
      { letter: "S", label: "Specific", question: "What exactly do you want to accomplish?" },
      { letter: "M", label: "Measurable", question: "How will you measure success?" },
      { letter: "A", label: "Achievable", question: "Is this realistic?" },
      { letter: "R", label: "Relevant", question: "Why does this goal matter?" },
      { letter: "T", label: "Time-bound", question: "When will you achieve this?" },
      { letter: "+", label: "Positive Framing", question: "State what you want, not what you don't" },
      { letter: "+", label: "Accountability", question: "How will you stay accountable?" },
    ],
    color: "secondary",
  },
  {
    number: "15",
    name: "WOOP",
    tagline: "Mental contrasting for goal achievement",
    about: "A science-backed mental strategy that helps people achieve their goals by visualizing success AND preparing for obstacles.",
    whenToUse: "Clients who struggle with follow-through, procrastination, or creating implementation intentions.",
    steps: [
      { letter: "W", label: "Wish", question: "What's your wish or goal?" },
      { letter: "O", label: "Outcome", question: "What's the best outcome?" },
      { letter: "O", label: "Obstacle", question: "What's the main inner obstacle?" },
      { letter: "P", label: "Plan", question: "If [obstacle], then I will [action]" },
    ],
    color: "accent",
  },
];

const ModelCard = ({ model }: { model: CoachingModel }) => {
  const [expanded, setExpanded] = useState(false);
  const isAccent = model.color === "accent";

  return (
    <motion.div
      variants={fadeUp}
      className="group"
    >
      <div
        className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
          expanded
            ? isAccent
              ? "border-accent/30 bg-accent/[0.03]"
              : "border-secondary/30 bg-secondary/[0.03]"
            : "border-border/40 bg-card hover:border-accent/20"
        } card-elevated`}
      >
        {/* Header — always visible */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full text-left p-5 flex items-start gap-4"
        >
          <span
            className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-heading font-bold text-sm ${
              isAccent
                ? "bg-accent/15 text-accent"
                : "bg-secondary/15 text-secondary"
            }`}
          >
            #{model.number}
          </span>
          <div className="flex-1 min-w-0">
            <h3 className="font-heading text-lg font-bold leading-tight">
              {model.name}
            </h3>
            <p className="font-body text-sm text-muted-foreground mt-0.5">
              {model.tagline}
            </p>
          </div>
          <div className="flex-shrink-0 mt-1">
            {expanded ? (
              <ChevronUp className="w-5 h-5 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
            )}
          </div>
        </button>

        {/* Expandable detail */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="px-5 pb-5 space-y-4 border-t border-border/20 pt-4">
                <p className="font-body text-sm text-muted-foreground leading-relaxed">
                  {model.about}
                </p>
                <div className="rounded-lg bg-muted/50 border border-border/30 p-3">
                  <p className="text-xs font-bold text-accent uppercase tracking-wider mb-1">
                    ⚡ When to use
                  </p>
                  <p className="font-body text-sm text-muted-foreground">
                    {model.whenToUse}
                  </p>
                </div>

                {/* Framework steps */}
                <div className="flex flex-wrap gap-2">
                  {model.steps.map((step, i) => (
                    <div
                      key={i}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                        isAccent
                          ? "border-accent/20 bg-accent/[0.06]"
                          : "border-secondary/20 bg-secondary/[0.06]"
                      }`}
                    >
                      <span
                        className={`font-heading font-bold ${
                          isAccent ? "text-accent" : "text-secondary"
                        }`}
                      >
                        {step.letter}
                      </span>
                      <span className="text-foreground/80">{step.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const CoachingModelsLibrary = () => (
  <section
    className="py-24 bg-gradient-to-b from-secondary/[0.04] via-background to-accent/[0.06]"
    aria-label="Coaching Models Library"
  >
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="max-w-4xl mx-auto text-center mb-14"
      >
        <motion.div
          variants={lineGrow}
          className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto"
        />
        <motion.h2
          variants={textReveal}
          className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4"
        >
          15 Industry-Standard Coaching Models,{" "}
          <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
            One Platform
          </span>
        </motion.h2>
        <motion.p
          variants={fadeUp}
          className="font-body text-muted-foreground max-w-2xl mx-auto mb-2"
        >
          These are the most widely used coaching frameworks in the profession — the same models taught in ICF programs and used by top coaches worldwide. Our platform puts them all in one place so you can select your go-to model or explore a new one for any client situation.
        </motion.p>
        <motion.p
          variants={fadeUp}
          className="font-body text-muted-foreground/70 text-sm max-w-xl mx-auto"
        >
          Access all models through the Clarity Coaching Platform (web) or the Clarity App (mobile download).
        </motion.p>
      </motion.div>

      <motion.div
        variants={staggerContainer(0.04)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-30px" }}
        className="max-w-3xl mx-auto space-y-3"
      >
        {models.map((model) => (
          <ModelCard key={model.number} model={model} />
        ))}
      </motion.div>

      {/* CTA */}
      <div className="max-w-3xl mx-auto mt-10">
        <ScrollReveal>
          <div className="rounded-2xl border border-accent/20 bg-accent/[0.04] p-6 md:p-8 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-accent" />
              <p className="font-heading font-bold text-lg">
                All 15 Models. One Login. Any Device.
              </p>
            </div>
            <p className="font-body text-muted-foreground mb-6 max-w-lg mx-auto">
              Use your favorite coaching model or learn a new one — all integrated into your session notes on the Clarity Coaching Platform. Download the Clarity App to coach on the go.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="https://www.focuseddriven.com/account/signup"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MotionButton
                  size="lg"
                  {...buttonSpring}
                  className="btn-premium w-full"
                >
                  <BookOpen className="w-5 h-5 mr-2" />
                  Access the Clarity Platform
                  <ArrowRight className="w-4 h-4 ml-2" />
                </MotionButton>
              </a>
              <a
                href="https://www.focuseddriven.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                <MotionButton
                  size="lg"
                  variant="outline"
                  {...buttonSpring}
                  className="w-full"
                >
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

export default CoachingModelsLibrary;
