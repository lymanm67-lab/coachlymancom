import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { QuestionRenderer, isAnswered, IntakeQuestion } from "@/components/scheduling/QuestionRenderer";

const SURVEY_QUESTIONS: IntakeQuestion[] = [
  { key: "rating", label: "Overall, how would you rate the meeting?", type: "stars", required: true },
  { key: "valuable", label: "What was most valuable about our time together?", type: "long_text" },
  { key: "better", label: "What could have been better?", type: "long_text" },
  { key: "act_on", label: "What is the one thing you are going to act on first?", type: "long_text" },
  { key: "anything_else", label: "Anything else you want to share?", type: "long_text" },
];

interface SurveyInfo {
  booking_id: string;
  guest_name: string;
  event_title: string | null;
  meeting_end: string;
  completed_at: string | null;
  expires_at: string;
}

const PublicSurvey = () => {
  const { token } = useParams<{ token: string }>();
  const [info, setInfo] = useState<SurveyInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) return;
    (async () => {
      const { data, error } = await supabase.rpc("get_survey_by_token", { _token: token });
      if (error || !data || data.length === 0) {
        toast.error("Survey link is invalid");
      } else {
        setInfo(data[0] as SurveyInfo);
      }
      setLoading(false);
    })();
  }, [token]);

  const handleSubmit = async () => {
    const ratingQ = SURVEY_QUESTIONS[0];
    if (!isAnswered(ratingQ, answers.rating)) {
      toast.error("Please select a star rating");
      return;
    }
    setSubmitting(true);
    const { rating, ...rest } = answers;
    const { error } = await supabase.rpc("submit_survey", {
      _token: token!,
      _rating: rating,
      _answers: rest,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message || "Could not submit");
      return;
    }
    setDone(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!info) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="max-w-md p-8 text-center">
          <h1 className="text-xl font-bold mb-2">Survey unavailable</h1>
          <p className="text-muted-foreground">This survey link is invalid or has expired.</p>
        </Card>
      </div>
    );
  }

  if (done || info.completed_at) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-background">
        <Helmet><title>Thank you | Coach Lyman</title></Helmet>
        <Card className="max-w-md p-8 text-center">
          <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Thank you!</h1>
          <p className="text-muted-foreground mb-6">
            Your feedback helps us serve you better. We appreciate the time you took to share it.
          </p>
          <Button asChild className="w-full">
            <a href="/book">Book another meeting</a>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <Helmet>
        <title>How was your meeting? | Coach Lyman</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <Card className="max-w-2xl mx-auto p-6 md:p-10">
        <p className="text-sm text-accent font-bold uppercase tracking-[0.2em] mb-2">
          Post-meeting feedback
        </p>
        <h1 className="font-heading text-2xl md:text-3xl font-bold mb-2">
          How was your meeting{info.guest_name ? `, ${info.guest_name.split(" ")[0]}` : ""}?
        </h1>
        <p className="text-muted-foreground mb-8">
          {info.event_title ? `Your ${info.event_title} ` : "Your meeting "}
          just wrapped. Five quick questions and you are done.
        </p>

        <div className="space-y-6">
          {SURVEY_QUESTIONS.map((q) => (
            <QuestionRenderer
              key={q.key}
              question={q}
              value={answers[q.key]}
              onChange={(v) => setAnswers((prev) => ({ ...prev, [q.key]: v }))}
            />
          ))}
        </div>

        <Button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full mt-8"
          size="lg"
        >
          {submitting ? "Submitting..." : "Submit feedback"}
        </Button>
      </Card>
    </div>
  );
};

export default PublicSurvey;
