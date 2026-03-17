
-- Outreach tracking table for Cold Lead Conversion Engine
CREATE TABLE public.rejection_outreach_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  prospect_name TEXT NOT NULL,
  touch_point_number INTEGER NOT NULL DEFAULT 1,
  communication_type TEXT NOT NULL DEFAULT 'nature',
  message_sent TEXT,
  prospect_response TEXT,
  cant_barrier TEXT,
  lesson_learned TEXT,
  outcome TEXT DEFAULT 'no_response',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.rejection_outreach_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own outreach logs"
ON public.rejection_outreach_logs FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own outreach logs"
ON public.rejection_outreach_logs FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own outreach logs"
ON public.rejection_outreach_logs FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own outreach logs"
ON public.rejection_outreach_logs FOR DELETE
USING (auth.uid() = user_id);

CREATE TRIGGER update_rejection_outreach_logs_updated_at
BEFORE UPDATE ON public.rejection_outreach_logs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
