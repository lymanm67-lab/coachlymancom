
CREATE TABLE public.content_cadence_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  week_start DATE NOT NULL,
  day_of_week TEXT NOT NULL,
  day_order INT NOT NULL DEFAULT 0,
  tier INT NOT NULL DEFAULT 1,
  feature_key TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  link TEXT,
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (week_start, day_of_week, feature_key)
);

CREATE INDEX idx_cadence_week ON public.content_cadence_tasks(week_start);

ALTER TABLE public.content_cadence_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view cadence tasks"
  ON public.content_cadence_tasks FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert cadence tasks"
  ON public.content_cadence_tasks FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update cadence tasks"
  ON public.content_cadence_tasks FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete cadence tasks"
  ON public.content_cadence_tasks FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_cadence_updated_at
  BEFORE UPDATE ON public.content_cadence_tasks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
