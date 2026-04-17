
CREATE TABLE public.teleprompter_folders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#6366f1',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.teleprompter_scripts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  folder_id UUID REFERENCES public.teleprompter_folders(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  word_count INTEGER DEFAULT 0,
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tele_scripts_user ON public.teleprompter_scripts(user_id);
CREATE INDEX idx_tele_scripts_folder ON public.teleprompter_scripts(folder_id);
CREATE INDEX idx_tele_folders_user ON public.teleprompter_folders(user_id);

ALTER TABLE public.teleprompter_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teleprompter_scripts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own folders" ON public.teleprompter_folders
  FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own scripts" ON public.teleprompter_scripts
  FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.tele_touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER tele_folders_touch BEFORE UPDATE ON public.teleprompter_folders
  FOR EACH ROW EXECUTE FUNCTION public.tele_touch_updated_at();
CREATE TRIGGER tele_scripts_touch BEFORE UPDATE ON public.teleprompter_scripts
  FOR EACH ROW EXECUTE FUNCTION public.tele_touch_updated_at();
