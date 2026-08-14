CREATE TABLE public.pos_show_assets (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  brand_id uuid REFERENCES public.pos_brands(id) ON DELETE SET NULL,
  kind text NOT NULL CHECK (kind IN ('intro','outro','commercial','stinger')),
  name text NOT NULL,
  storage_path text NOT NULL,
  file_name text,
  file_size bigint,
  file_type text,
  duration numeric,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_show_assets TO authenticated;
GRANT ALL ON public.pos_show_assets TO service_role;

ALTER TABLE public.pos_show_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their show assets"
ON public.pos_show_assets FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_pos_show_assets_updated_at
BEFORE UPDATE ON public.pos_show_assets
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX pos_show_assets_user_kind_idx ON public.pos_show_assets (user_id, kind, created_at DESC);

ALTER TABLE public.pos_projects
  ADD COLUMN IF NOT EXISTS intro_asset_id uuid REFERENCES public.pos_show_assets(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS outro_asset_id uuid REFERENCES public.pos_show_assets(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS transition_style text NOT NULL DEFAULT 'crossfade',
  ADD COLUMN IF NOT EXISTS transition_seconds numeric NOT NULL DEFAULT 0.8,
  ADD COLUMN IF NOT EXISTS music_duck_db numeric NOT NULL DEFAULT -14,
  ADD COLUMN IF NOT EXISTS host_name text,
  ADD COLUMN IF NOT EXISTS lower_thirds jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS ad_breaks jsonb NOT NULL DEFAULT '[]'::jsonb;