
ALTER TABLE public.brand_voice_profiles
  ADD COLUMN IF NOT EXISTS source_samples JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS voice_card JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_bvp_user ON public.brand_voice_profiles(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_bvp_user_default ON public.brand_voice_profiles(user_id) WHERE is_default = true;

ALTER TABLE public.brand_voice_profiles ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='brand_voice_profiles' AND policyname='Owners can select voice profiles') THEN
    CREATE POLICY "Owners can select voice profiles" ON public.brand_voice_profiles
      FOR SELECT USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='brand_voice_profiles' AND policyname='Owners can insert voice profiles') THEN
    CREATE POLICY "Owners can insert voice profiles" ON public.brand_voice_profiles
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='brand_voice_profiles' AND policyname='Owners can update voice profiles') THEN
    CREATE POLICY "Owners can update voice profiles" ON public.brand_voice_profiles
      FOR UPDATE USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='brand_voice_profiles' AND policyname='Owners can delete voice profiles') THEN
    CREATE POLICY "Owners can delete voice profiles" ON public.brand_voice_profiles
      FOR DELETE USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role));
  END IF;
END $$;
