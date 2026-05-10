
ALTER TABLE public.quick_send_videos
  ADD COLUMN IF NOT EXISTS mp4_url text,
  ADD COLUMN IF NOT EXISTS processing_status text NOT NULL DEFAULT 'ready',
  ADD COLUMN IF NOT EXISTS processing_error text,
  ADD COLUMN IF NOT EXISTS expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS password_hash text,
  ADD COLUMN IF NOT EXISTS captions_url text,
  ADD COLUMN IF NOT EXISTS thumbnail_variants jsonb NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_qsv_expires_at ON public.quick_send_videos(expires_at) WHERE expires_at IS NOT NULL;

-- Update public-read policy so expired videos are hidden
DROP POLICY IF EXISTS "Public can view quick send videos by slug" ON public.quick_send_videos;
CREATE POLICY "Public can view quick send videos by slug"
  ON public.quick_send_videos
  FOR SELECT
  TO anon, authenticated
  USING (is_archived = false AND (expires_at IS NULL OR expires_at > now()));

-- Hide password_hash column from public reads
REVOKE SELECT (password_hash) ON public.quick_send_videos FROM anon, authenticated;
GRANT SELECT (password_hash) ON public.quick_send_videos TO service_role;

-- Profiles: notification preference for video views
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS qsv_notify_threshold text NOT NULL DEFAULT 'cta_only';

-- Constrain to expected values
DO $$ BEGIN
  ALTER TABLE public.profiles
    ADD CONSTRAINT qsv_notify_threshold_check
    CHECK (qsv_notify_threshold IN ('off','any','half','cta_only'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
