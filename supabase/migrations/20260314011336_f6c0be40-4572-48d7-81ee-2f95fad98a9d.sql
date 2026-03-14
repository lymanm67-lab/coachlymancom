CREATE TABLE public.funnels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  headline text NOT NULL DEFAULT '',
  subheadline text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  hero_image_url text,
  vsl_video_url text,
  main_product_name text NOT NULL,
  main_price_id text NOT NULL,
  main_price_cents integer NOT NULL,
  main_image_url text,
  bump_enabled boolean NOT NULL DEFAULT false,
  bump_product_name text,
  bump_price_id text,
  bump_price_cents integer DEFAULT 0,
  bump_description text,
  otm_product_name text,
  otm_price_id text,
  otm_price_cents integer DEFAULT 0,
  otm_original_price_cents integer DEFAULT 0,
  otm_description text,
  otm_image_url text,
  otm_countdown_minutes integer NOT NULL DEFAULT 30,
  downsell_enabled boolean NOT NULL DEFAULT true,
  downsell_product_name text,
  downsell_price_id text,
  downsell_price_cents integer DEFAULT 0,
  downsell_description text,
  downsell_image_url text,
  calendly_url text NOT NULL DEFAULT 'https://calendly.com/coachlyman',
  calendly_cta_text text NOT NULL DEFAULT 'Book a Strategy Call',
  high_ticket_pitch text,
  thank_you_headline text NOT NULL DEFAULT 'Thank You for Your Purchase!',
  thank_you_message text,
  delivery_url text,
  exit_intent_enabled boolean NOT NULL DEFAULT true,
  exit_intent_headline text DEFAULT 'Wait! Before You Go...',
  exit_intent_offer text,
  pillar text NOT NULL DEFAULT 'general',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.funnels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone reads active funnels" ON public.funnels FOR SELECT TO public USING (is_active = true);

CREATE POLICY "Admins manage funnels" ON public.funnels FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.funnel_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  funnel_id uuid REFERENCES public.funnels(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text,
  step text NOT NULL DEFAULT 'landing',
  converted boolean NOT NULL DEFAULT false,
  stripe_session_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.funnel_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage funnel leads" ON public.funnel_leads FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone inserts funnel leads" ON public.funnel_leads FOR INSERT TO anon, authenticated WITH CHECK (length(email) > 5 AND length(email) < 255 AND email ~ '^[^@]+@[^@]+\.[^@]+$');