ALTER TABLE public.ebn_tbar_surveys ADD COLUMN IF NOT EXISTS text_opt_in boolean NOT NULL DEFAULT false;

DROP POLICY IF EXISTS "Anyone can submit a T-BAR survey" ON public.ebn_tbar_surveys;
CREATE POLICY "Anyone can submit a T-BAR survey" ON public.ebn_tbar_surveys
FOR INSERT TO anon, authenticated
WITH CHECK (
  length(connection) BETWEEN 1 AND 200 AND length(attended) BETWEEN 1 AND 200
  AND length(daytime) BETWEEN 1 AND 200 AND length(greek) BETWEEN 1 AND 200
  AND length(party) BETWEEN 1 AND 200 AND length(lodging) BETWEEN 1 AND 200
  AND length(basic_view) BETWEEN 1 AND 200 AND length(all_access_view) BETWEEN 1 AND 200
  AND length(vip_view) BETWEEN 1 AND 200 AND length(payment_plan) BETWEEN 1 AND 200
  AND (recognition IS NULL OR length(recognition) <= 200)
  AND COALESCE(array_length(memorable, 1), 0) <= 20
  AND (change_note IS NULL OR length(change_note) <= 1000)
  AND (name IS NULL OR length(name) <= 100)
  AND (email IS NULL OR (length(email) <= 255 AND email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'))
  AND (phone IS NULL OR length(phone) <= 30)
  AND (NOT text_opt_in OR (phone IS NOT NULL AND length(regexp_replace(phone, '\D', '', 'g')) >= 10))
);