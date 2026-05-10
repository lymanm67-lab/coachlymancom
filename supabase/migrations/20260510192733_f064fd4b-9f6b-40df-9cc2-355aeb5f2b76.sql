ALTER TABLE public.content_cadence_tasks
  ADD COLUMN IF NOT EXISTS complete_token uuid NOT NULL DEFAULT gen_random_uuid();

CREATE UNIQUE INDEX IF NOT EXISTS content_cadence_tasks_complete_token_idx
  ON public.content_cadence_tasks(complete_token);