import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Video,
  Settings2,
  Link2,
  LayoutTemplate,
  BarChart3,
  ChevronDown,
  ChevronUp,
  X,
  CheckCircle2,
} from "lucide-react";

const STORAGE_KEY = "screendrop_guide_dismissed";

const STEPS = [
  {
    icon: Video,
    title: "1. Record your message",
    body:
      "Pick Webcam, Screen, or both on the Record tab, then hit record. Keep it under 90 seconds. Use Floating Window if you need the recorder to sit on top of another app while you demo something.",
    tip: "Say the person's name in the first three seconds. That is what makes video messages convert.",
  },
  {
    icon: Settings2,
    title: "2. Add the details before you publish",
    body:
      "Give it a title, add the recipient email so views are tied to a real person, then set your call to action label and URL. You can also set an expiration date or a password for sensitive videos.",
    tip: "Default CTA is Book a Clarity Call pointing to /book. Change it per video when the ask is different.",
  },
  {
    icon: Link2,
    title: "3. Publish and copy the link",
    body:
      "Publishing gives you a short link plus a personalized version with the recipient tag. Paste it into your email, text, or LinkedIn message. A thumbnail and animated preview are generated automatically.",
    tip: "Use the personalized link when emailing one person, and the plain link when posting publicly.",
  },
  {
    icon: LayoutTemplate,
    title: "4. Turn the link into a landing page",
    body:
      "Open My Videos and click Page on any video. Add a headline, benefit bullets, up to two buttons, a booking calendar, downloadable resources, and a lead capture form. Or click Generate with AI to draft it from the transcript.",
    tip: "Transcription runs automatically after publishing. If AI generation is greyed out, hit Transcribe first.",
  },
  {
    icon: BarChart3,
    title: "5. Watch who engages and follow up",
    body:
      "The Activity tab shows views, watch percentage, and CTA clicks. Click Analytics on a video for per viewer detail, and captured leads appear at the bottom of the Page panel.",
    tip: "Set the bell dropdown at the top right to Clicked CTA only so you are alerted for the moments that matter.",
  },
];

const GettingStartedGuide = ({ onStartRecording }: { onStartRecording?: () => void }) => {
  const [dismissed, setDismissed] = useState(true);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    setDismissed(localStorage.getItem(STORAGE_KEY) === "1");
  }, []);

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, "1");
    setDismissed(true);
  };

  if (dismissed) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        onClick={() => {
          localStorage.removeItem(STORAGE_KEY);
          setDismissed(false);
          setOpen(true);
        }}
      >
        Show setup walkthrough
      </Button>
    );
  }

  return (
    <Card className="border-accent/30 bg-accent/5">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Start here</Badge>
              <h2 className="font-heading text-lg font-semibold">
                How to set up and send a video message
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Five steps from recording to a tracked landing page with a call to action.
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button variant="ghost" size="sm" onClick={() => setOpen(!open)} aria-label="Toggle walkthrough">
              {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={dismiss} aria-label="Dismiss walkthrough">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {open && (
          <>
            <ol className="mt-5 space-y-4">
              {STEPS.map((s) => {
                const Icon = s.icon;
                return (
                  <li key={s.title} className="flex gap-3">
                    <div className="mt-0.5 shrink-0 w-9 h-9 rounded-lg bg-background border flex items-center justify-center">
                      <Icon className="w-4 h-4 text-accent" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm">{s.title}</p>
                      <p className="text-sm text-muted-foreground mt-0.5">{s.body}</p>
                      <p className="text-xs text-muted-foreground mt-1 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-accent" />
                        <span>{s.tip}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-5 flex flex-wrap gap-2">
              {onStartRecording && (
                <Button size="sm" onClick={onStartRecording}>
                  Start my first recording
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={dismiss}>
                Got it, hide this
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default GettingStartedGuide;
