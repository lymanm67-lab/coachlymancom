
CREATE TABLE public.dashboard_cta_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  button_text TEXT NOT NULL DEFAULT 'Open',
  url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

ALTER TABLE public.dashboard_cta_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view CTA settings"
ON public.dashboard_cta_settings FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can insert CTA settings"
ON public.dashboard_cta_settings FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update CTA settings"
ON public.dashboard_cta_settings FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete CTA settings"
ON public.dashboard_cta_settings FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_dashboard_cta_settings_updated_at
BEFORE UPDATE ON public.dashboard_cta_settings
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.dashboard_cta_settings (key, title, description, button_text, url)
VALUES (
  'ceo_primary',
  '5S Growth Accelerator™ Diagnostic',
  'Launch the $37 diagnostic starter — entry point for the flagship compliance program.',
  'Open Funnel',
  'https://www.coachlyman.com/funnel/5s-diagnostic-starter'
);
