CREATE TABLE public.pos_link_imports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  url text NOT NULL,
  title text,
  status text NOT NULL DEFAULT 'queued',
  project_id uuid,
  error text,
  worker_id text,
  claimed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.pos_link_imports ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON public.pos_link_imports TO authenticated;
GRANT ALL ON public.pos_link_imports TO service_role;
CREATE POLICY "Own imports read" ON public.pos_link_imports FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own imports add" ON public.pos_link_imports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND status = 'queued' AND project_id IS NULL AND char_length(url) < 500 AND url ~* '^https://(www\.|m\.)?(youtube\.com|youtu\.be)/');
CREATE POLICY "Own imports delete" ON public.pos_link_imports FOR DELETE TO authenticated USING (auth.uid() = user_id);