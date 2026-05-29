-- =========================================================
-- 1. clarity_scores: hide email/name/user_id from anon
-- =========================================================
REVOKE SELECT ON public.clarity_scores FROM anon;
GRANT SELECT (id, pillar, answers, dimension_scores, total_score, tier, recommendations, ai_feedback, share_token, created_at)
  ON public.clarity_scores TO anon;

-- =========================================================
-- 2. gift_claims: admin-only SELECT
-- =========================================================
DROP POLICY IF EXISTS "Authenticated users can view gift claims" ON public.gift_claims;
CREATE POLICY "Admins view gift claims"
  ON public.gift_claims FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- =========================================================
-- 3. gift_shop_subscribers: admin-only SELECT/UPDATE
-- =========================================================
DROP POLICY IF EXISTS "Anyone can read gift shop subscribers" ON public.gift_shop_subscribers;
DROP POLICY IF EXISTS "Anyone can update gift shop subscribers" ON public.gift_shop_subscribers;

CREATE POLICY "Admins view gift shop subscribers"
  ON public.gift_shop_subscribers FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins update gift shop subscribers"
  ON public.gift_shop_subscribers FOR UPDATE
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- =========================================================
-- 4. offer_launches: hide email/user_id from anon
-- =========================================================
REVOKE SELECT ON public.offer_launches FROM anon;
GRANT SELECT (id, share_token, pillar, status, input, deck_outline, funnel_copy, vsl_script, email_sequence, social_posts, roi_preset, elapsed_seconds, created_at, completed_at)
  ON public.offer_launches TO anon;

-- Also tighten the anon policy to require a share token
DROP POLICY IF EXISTS "Anon read by share token" ON public.offer_launches;
CREATE POLICY "Anon read by share token"
  ON public.offer_launches FOR SELECT
  TO anon
  USING (share_token IS NOT NULL);

-- =========================================================
-- 5. promissory_notes: hide tracking PII + require share token for anon
-- =========================================================
REVOKE SELECT ON public.promissory_notes FROM anon;
GRANT SELECT (id, user_id, client_id, title, share_token, status, principal_cents, interest_rate, interest_type, term_months, payment_frequency, start_date, late_fee_cents, late_fee_type, grace_period_days, default_after_days, default_interest_rate, additional_terms, notes, signer_name, signed_at, signature_data_url, lender_signature_data_url, sent_at, viewed_at, valid_until, created_at, updated_at, tts_overview, demo_audio_url, demo_date, esign_consent_text, esign_consent_accepted_at)
  ON public.promissory_notes TO anon;

DROP POLICY IF EXISTS "Public can view promissory notes" ON public.promissory_notes;
CREATE POLICY "Anon view notes by share token"
  ON public.promissory_notes FOR SELECT
  TO anon
  USING (share_token IS NOT NULL);
CREATE POLICY "Authenticated view notes"
  ON public.promissory_notes FOR SELECT
  TO authenticated
  USING (share_token IS NOT NULL OR user_id = auth.uid() OR has_role(auth.uid(), 'admin'::app_role));

-- =========================================================
-- 6. promissory_payments: tighten anon access by parent share token
-- =========================================================
DROP POLICY IF EXISTS "Public can view payments" ON public.promissory_payments;
CREATE POLICY "Anon view payments by note share token"
  ON public.promissory_payments FOR SELECT
  TO anon
  USING (EXISTS (
    SELECT 1 FROM public.promissory_notes pn
    WHERE pn.id = promissory_payments.note_id AND pn.share_token IS NOT NULL
  ));
CREATE POLICY "Authenticated view payments"
  ON public.promissory_payments FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.promissory_notes pn
    WHERE pn.id = promissory_payments.note_id
      AND (pn.share_token IS NOT NULL OR pn.user_id = auth.uid() OR has_role(auth.uid(), 'admin'::app_role))
  ));

-- =========================================================
-- 7. proposals + line_items + sections: hide signer_ip, require share_token
-- =========================================================
REVOKE SELECT ON public.proposals FROM anon;
GRANT SELECT (id, client_id, created_by, share_token, template_type, title, summary, cover_image_url, valid_until, status, sent_at, viewed_at, accepted_at, declined_at, decline_reason, signature_data_url, signer_name, signed_at, notes, created_at, updated_at, tts_overview, demo_audio_url, demo_date)
  ON public.proposals TO anon;

DROP POLICY IF EXISTS "Public view shared proposals" ON public.proposals;
CREATE POLICY "Anon view proposals by share token"
  ON public.proposals FOR SELECT
  TO anon
  USING (share_token IS NOT NULL);

DROP POLICY IF EXISTS "Public view shared line_items" ON public.proposal_line_items;
CREATE POLICY "Anon view line_items by parent share token"
  ON public.proposal_line_items FOR SELECT
  TO anon
  USING (EXISTS (
    SELECT 1 FROM public.proposals p
    WHERE p.id = proposal_line_items.proposal_id AND p.share_token IS NOT NULL
  ));

DROP POLICY IF EXISTS "Public view shared sections" ON public.proposal_sections;
CREATE POLICY "Anon view sections by parent share token"
  ON public.proposal_sections FOR SELECT
  TO anon
  USING (EXISTS (
    SELECT 1 FROM public.proposals p
    WHERE p.id = proposal_sections.proposal_id AND p.share_token IS NOT NULL
  ));

-- =========================================================
-- 8. scheduling_hosts: never expose OAuth refresh tokens publicly
-- =========================================================
REVOKE SELECT ON public.scheduling_hosts FROM anon;
REVOKE SELECT ON public.scheduling_hosts FROM authenticated;
GRANT SELECT (id, user_id, slug, display_name, bio, avatar_url, timezone, google_calendar_id, outlook_calendar_id, outlook_email, outlook_connected_at, active, created_at, updated_at)
  ON public.scheduling_hosts TO anon, authenticated;
-- service_role keeps full access for edge functions that need the tokens
GRANT ALL ON public.scheduling_hosts TO service_role;