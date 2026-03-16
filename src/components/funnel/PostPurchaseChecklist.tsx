import { useState, useEffect } from "react";
import { Check, Mail, Users, Download, Calendar, BookOpen, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Funnel } from "@/hooks/useFunnel";

interface ChecklistItem {
  id: string;
  icon: React.ElementType;
  label: string;
  description: string;
  link?: string;
  external?: boolean;
}

interface PostPurchaseChecklistProps {
  funnel: Funnel;
  slug: string;
}

const PostPurchaseChecklist = ({ funnel, slug }: PostPurchaseChecklistProps) => {
  const storageKey = `funnel_checklist_${slug}`;

  const items: ChecklistItem[] = [
    {
      id: "email",
      icon: Mail,
      label: "Check your email",
      description: "Look for your receipt and access instructions",
    },
    ...(funnel.delivery_url
      ? [{
          id: "download",
          icon: Download,
          label: "Access your purchase",
          description: "Download or open your content now",
          link: funnel.delivery_url,
          external: true,
        }]
      : []),
    {
      id: "community",
      icon: Users,
      label: "Join the community",
      description: "Connect with other leaders on the same journey",
      link: "/join",
    },
    {
      id: "calendar",
      icon: Calendar,
      label: "Book your strategy call",
      description: "Schedule a free 15-min clarity session",
      link: funnel.calendly_url,
      external: true,
    },
    {
      id: "explore",
      icon: BookOpen,
      label: "Explore free resources",
      description: "Check out our guides, assessments & tools",
      link: "/resources",
    },
  ];

  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(checked));
  }, [checked, storageKey]);

  const toggle = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = items.filter((i) => checked[i.id]).length;
  const progressPct = Math.round((completedCount / items.length) * 100);

  return (
    <motion.div variants={fadeUp}>
      <Card className="border-border/50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-heading text-lg font-bold">Your Next Steps</h3>
            <span className="text-xs font-body text-muted-foreground">
              {completedCount}/{items.length} complete
            </span>
          </div>
          <Progress value={progressPct} className="h-2 mb-5" />

          <div className="space-y-2">
            {items.map((item) => {
              const Icon = item.icon;
              const done = !!checked[item.id];

              const content = (
                <div
                  onClick={() => toggle(item.id)}
                  className={cn(
                    "flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all border",
                    done
                      ? "bg-accent/5 border-accent/20"
                      : "bg-card border-border hover:border-accent/30 hover:bg-accent/[0.02]"
                  )}
                >
                  <div
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-all",
                      done ? "bg-accent text-accent-foreground" : "border-2 border-muted-foreground/30"
                    )}
                  >
                    {done && <Check className="w-3.5 h-3.5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Icon className={cn("w-3.5 h-3.5", done ? "text-accent" : "text-muted-foreground")} />
                      <span className={cn("text-sm font-semibold font-body", done && "line-through text-muted-foreground")}>
                        {item.label}
                      </span>
                      {item.link && <ExternalLink className="w-3 h-3 text-muted-foreground/50" />}
                    </div>
                    <p className="text-xs text-muted-foreground font-body mt-0.5">{item.description}</p>
                  </div>
                </div>
              );

              if (item.link && !done) {
                return (
                  <a
                    key={item.id}
                    href={item.link}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggle(item.id);
                    }}
                  >
                    {content}
                  </a>
                );
              }

              return <div key={item.id}>{content}</div>;
            })}
          </div>

          {progressPct === 100 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 p-3 rounded-lg bg-accent/10 border border-accent/20 text-center"
            >
              <p className="text-sm font-semibold text-accent font-body">
                🎉 All steps complete! You're all set for success.
              </p>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default PostPurchaseChecklist;
