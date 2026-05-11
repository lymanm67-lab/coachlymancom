
-- ===== FINANCING OPTIONS =====
CREATE TABLE public.financing_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  display_name TEXT NOT NULL,
  description TEXT,
  min_amount_cents INTEGER NOT NULL DEFAULT 5000,
  max_amount_cents INTEGER NOT NULL DEFAULT 3000000,
  application_url TEXT,
  apr_estimate TEXT,
  term_months_min INTEGER,
  term_months_max INTEGER,
  enabled BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.financing_options ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view enabled financing options"
  ON public.financing_options FOR SELECT
  USING (enabled = true OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins manage financing options"
  ON public.financing_options FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_financing_options_updated_at
  BEFORE UPDATE ON public.financing_options
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed defaults
INSERT INTO public.financing_options (provider, display_name, description, min_amount_cents, max_amount_cents, apr_estimate, term_months_min, term_months_max, display_order) VALUES
('affirm', 'Affirm', 'Pay over 3, 6, 12 or 36 months. Soft credit check, instant decision.', 5000, 3000000, '0-36% APR', 3, 36, 1),
('klarna', 'Klarna Pay-in-4', 'Split into 4 interest-free payments every 2 weeks.', 1000, 100000, '0% APR (Pay-in-4)', 1, 1, 2),
('afterpay', 'Afterpay', '4 interest-free payments every 2 weeks.', 1000, 200000, '0% APR', 1, 1, 3),
('paypal_paylater', 'PayPal Pay Later', 'Pay in 4 or monthly installments through PayPal.', 3000, 1000000, '0% (Pay-in-4) / 9.99-29.99% APR', 1, 24, 4),
('bread', 'Bread Financial', 'White-label financing with longer terms for high-ticket coaching.', 50000, 5000000, '0-29.99% APR', 6, 36, 5),
('uplift', 'Uplift', 'Monthly installments up to 24 months for premium programs.', 50000, 5000000, '0-36% APR', 6, 24, 6),
('promissory_note', 'In-House Payment Plan', 'Custom payment plan via promissory note with auto-pay.', 100000, 10000000, 'Custom', 3, 24, 7);

-- ===== LEARNING TRACKS =====
CREATE TABLE public.learning_tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  pillar TEXT NOT NULL DEFAULT 'coaching',
  description TEXT,
  hero_image_url TEXT,
  price_cents INTEGER NOT NULL DEFAULT 0,
  stripe_price_id TEXT,
  modules JSONB NOT NULL DEFAULT '[]'::jsonb,
  drip_days INTEGER NOT NULL DEFAULT 0,
  certificate_template TEXT,
  outcomes JSONB DEFAULT '[]'::jsonb,
  duration_minutes INTEGER,
  level TEXT DEFAULT 'beginner',
  published BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.learning_tracks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published tracks"
  ON public.learning_tracks FOR SELECT
  USING (published = true OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins manage learning tracks"
  ON public.learning_tracks FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_learning_tracks_updated_at
  BEFORE UPDATE ON public.learning_tracks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.learning_track_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  track_id UUID NOT NULL REFERENCES public.learning_tracks(id) ON DELETE CASCADE,
  current_module_index INTEGER NOT NULL DEFAULT 0,
  completed_module_indices INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[],
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  certificate_issued_at TIMESTAMPTZ,
  last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, track_id)
);

ALTER TABLE public.learning_track_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own progress"
  ON public.learning_track_progress FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users insert own progress"
  ON public.learning_track_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own progress"
  ON public.learning_track_progress FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins manage all progress"
  ON public.learning_track_progress FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_learning_track_progress_updated_at
  BEFORE UPDATE ON public.learning_track_progress
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_lt_progress_user ON public.learning_track_progress(user_id);
CREATE INDEX idx_lt_progress_track ON public.learning_track_progress(track_id);
