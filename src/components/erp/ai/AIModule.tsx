import { useState } from "react";
import {
  Bot, MessageSquare, ListTodo, PenLine, BarChart3,
  Sparkles, Zap, Brain, Target
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: MessageSquare,
    title: "AI Chat Hub",
    desc: "Conversational interface with full context about your CRM, invoices, affiliates, and content.",
    color: "text-primary",
  },
  {
    icon: ListTodo,
    title: "Smart Task Automation",
    desc: "AI analyzes your pipeline and suggests prioritized follow-ups, tasks, and next-best actions.",
    color: "text-amber-400",
  },
  {
    icon: PenLine,
    title: "Content Generation",
    desc: "Generate emails, social posts, blog outlines, proposals, and follow-up messages on demand.",
    color: "text-emerald-400",
  },
  {
    icon: BarChart3,
    title: "Business Intelligence",
    desc: "Ask natural-language questions about revenue, clients, conversions and get instant data-backed answers.",
    color: "text-sky-400",
  },
];

const capabilities = [
  { icon: Brain, label: "Queries real CRM & revenue data" },
  { icon: Target, label: "Brand-voice aligned content" },
  { icon: Zap, label: "Streaming AI responses" },
  { icon: Sparkles, label: "Context-aware suggestions" },
];

interface AIModuleProps {
  onOpenAssistant: () => void;
}

const AIModule = ({ onOpenAssistant }: AIModuleProps) => {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <Card className="bg-gradient-to-br from-primary/10 via-card to-card border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-heading font-bold text-foreground">AI Assistant Center</h2>
                  <p className="text-sm text-muted-foreground">Your intelligent business copilot</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground max-w-lg leading-relaxed">
                Powered by advanced AI with real-time access to your CRM, sales data, content pipeline, and affiliate network.
                Ask questions, generate content, and get data-driven task recommendations.
              </p>
            </div>
            <Button onClick={onOpenAssistant} className="gap-2">
              <Sparkles className="w-4 h-4" />
              Open AI Assistant
            </Button>
          </div>

          {/* Capability chips */}
          <div className="flex flex-wrap gap-2 mt-4">
            {capabilities.map((cap, i) => (
              <div
                key={i}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/50 text-xs text-muted-foreground border border-border/30"
              >
                <cap.icon className="w-3 h-3 text-primary" />
                {cap.label}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {features.map((feat, i) => (
          <Card key={i} className="hover:border-primary/30 transition-colors cursor-pointer" onClick={onOpenAssistant}>
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                  <feat.icon className={`w-5 h-5 ${feat.color}`} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-1">{feat.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Example Prompts */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            Example Prompts to Try
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {[
              "How much revenue did I generate this month?",
              "Draft a follow-up email for Gary Hogans",
              "Who are my top performing affiliates?",
              "Suggest marketing tasks for this week",
              "How many leads converted from my funnels?",
              "Write a LinkedIn post about coaching",
              "What invoices are still unpaid?",
              "Create a proposal outline for a new client",
            ].map((prompt, i) => (
              <button
                key={i}
                onClick={onOpenAssistant}
                className="text-left px-3 py-2 rounded-lg bg-muted/30 hover:bg-muted/60 text-xs text-foreground transition-colors border border-border/20"
              >
                <Sparkles className="w-3 h-3 inline mr-2 text-primary/60" />
                {prompt}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIModule;
