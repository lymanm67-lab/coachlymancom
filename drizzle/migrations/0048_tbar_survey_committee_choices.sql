ALTER TABLE public.ebn_tbar_surveys ADD COLUMN IF NOT EXISTS committees text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.ebn_tbar_surveys ADD CONSTRAINT ebn_tbar_surveys_committees_check
  CHECK (coalesce(array_length(committees, 1), 0) <= 12 AND length(array_to_string(committees, '|')) <= 1200);
UPDATE public.ebn_volunteer_signups SET committee = 'Event Setup & Decor' WHERE committee = 'Events';
UPDATE public.ebn_tbar_filled_chairs SET committee = 'Event Setup & Decor' WHERE committee = 'Events';