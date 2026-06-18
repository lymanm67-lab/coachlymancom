
ALTER TABLE public.iwill_guest_applications
  ADD COLUMN IF NOT EXISTS research_summary text,
  ADD COLUMN IF NOT EXISTS suggested_questions jsonb,
  ADD COLUMN IF NOT EXISTS transformation_questions jsonb,
  ADD COLUMN IF NOT EXISTS researched_at timestamptz;

CREATE TABLE IF NOT EXISTS public.iwill_episode_checklist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid REFERENCES public.iwill_guest_applications(id) ON DELETE CASCADE,
  episode_id uuid REFERENCES public.iwill_episodes(id) ON DELETE CASCADE,
  item_key text NOT NULL,
  phase text NOT NULL,
  done boolean NOT NULL DEFAULT false,
  done_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (application_id, item_key),
  UNIQUE (episode_id, item_key)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.iwill_episode_checklist TO authenticated;
GRANT ALL ON public.iwill_episode_checklist TO service_role;

ALTER TABLE public.iwill_episode_checklist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage podcast checklist"
ON public.iwill_episode_checklist
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));
