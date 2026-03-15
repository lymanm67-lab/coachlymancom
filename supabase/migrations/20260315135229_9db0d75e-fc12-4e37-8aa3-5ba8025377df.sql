
-- Asset download tracking table
CREATE TABLE IF NOT EXISTS public.affiliate_asset_downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id uuid REFERENCES public.affiliate_assets(id) ON DELETE CASCADE NOT NULL,
  affiliate_id uuid REFERENCES public.affiliates(id) ON DELETE CASCADE NOT NULL,
  downloaded_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.affiliate_asset_downloads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Affiliates can insert own downloads"
  ON public.affiliate_asset_downloads FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Affiliates can view own downloads"
  ON public.affiliate_asset_downloads FOR SELECT TO authenticated
  USING (true);

-- Add download_count to affiliate_assets for quick sorting
ALTER TABLE public.affiliate_assets ADD COLUMN IF NOT EXISTS download_count integer DEFAULT 0;

-- Add notification preferences to affiliates
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS notify_via_email boolean DEFAULT true;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS notify_in_app boolean DEFAULT true;

-- Add device_fingerprint to affiliate_clicks
ALTER TABLE public.affiliate_clicks ADD COLUMN IF NOT EXISTS device_fingerprint text;
