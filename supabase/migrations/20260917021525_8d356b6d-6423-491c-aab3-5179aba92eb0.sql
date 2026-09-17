ALTER TABLE public.pos_projects
  ADD COLUMN IF NOT EXISTS highlight_voiceover_asset_id uuid REFERENCES public.pos_show_assets(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS highlight_voiceover_gap_seconds numeric NOT NULL DEFAULT 2,
  ADD COLUMN IF NOT EXISTS intro_to_episode_gap_seconds numeric NOT NULL DEFAULT 2;