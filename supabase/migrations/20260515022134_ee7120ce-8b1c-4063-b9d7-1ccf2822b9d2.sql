CREATE TABLE IF NOT EXISTS public.ai_provider_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL UNIQUE,
  enabled BOOLEAN NOT NULL DEFAULT true,
  last_tested_at TIMESTAMPTZ,
  last_status TEXT NOT NULL DEFAULT 'untested',
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_provider_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view ai provider settings"
  ON public.ai_provider_settings FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert ai provider settings"
  ON public.ai_provider_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update ai provider settings"
  ON public.ai_provider_settings FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete ai provider settings"
  ON public.ai_provider_settings FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_ai_provider_settings_updated_at
  BEFORE UPDATE ON public.ai_provider_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.ai_provider_settings (provider, enabled, last_status) VALUES
  ('openai', true, 'untested'),
  ('anthropic', true, 'untested'),
  ('elevenlabs', true, 'untested'),
  ('perplexity', true, 'untested'),
  ('fal', true, 'untested'),
  ('heygen', true, 'untested'),
  ('replicate', true, 'untested'),
  ('hedra', true, 'untested')
ON CONFLICT (provider) DO NOTHING;