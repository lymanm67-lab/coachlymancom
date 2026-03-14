
-- Insert Free Guide Funnel
INSERT INTO funnels (slug, name, pillar, headline, subheadline, description, is_active,
  main_product_name, main_price_id, main_price_cents,
  bump_enabled, bump_product_name, bump_price_id, bump_price_cents, bump_description,
  otm_product_name, otm_price_id, otm_price_cents, otm_original_price_cents, otm_description, otm_countdown_minutes,
  downsell_enabled, downsell_product_name, downsell_price_id, downsell_price_cents, downsell_description,
  exit_intent_enabled, exit_intent_headline, exit_intent_offer,
  thank_you_headline, thank_you_message, calendly_url, calendly_cta_text)
VALUES (
  'free-guide', 'Free Clarity Checklist Funnel', 'coaching',
  'Grab Your Free Clarity Checklist — Then Accelerate Your Growth',
  'Most leaders stay stuck because they lack clarity. This checklist fixes that in under 10 minutes.',
  'Download the free Clarity Checklist, then grab the Start, Grow playbook to accelerate your next move.',
  true,
  'Start, Grow Book', 'price_1TAgl5KM3bFtsNWNLHBSgWQr', 2700,
  true, 'Start, Grow Audiobook', 'price_1TAgl9KM3bFtsNWNMTkZEMJU', 900, 'Add the audiobook — listen on the go for just $9',
  'Business Accelerator Module', 'price_1TAgl6KM3bFtsNWNyJyuAUU9', 4700, 14700, 'Complete business accelerator module with frameworks for rapid growth.', 15,
  true, 'Business Launch Checklist', 'price_1TAgl7KM3bFtsNWNM8TWzChB', 700, 'Step-by-step checklist to launch your business with confidence — just $7.',
  true, 'Wait — Don''t Leave Without Your Checklist!', 'Download the free Clarity Checklist before you go.',
  'You''re All Set! 🎉', 'Your Clarity Checklist is ready. Check your email for the download link.',
  'https://calendly.com/coachlyman/clarity', 'Book a Free Clarity Call'
);

-- Insert Webinar Registration Funnel
INSERT INTO funnels (slug, name, pillar, headline, subheadline, description, is_active,
  main_product_name, main_price_id, main_price_cents,
  bump_enabled, bump_product_name, bump_price_id, bump_price_cents, bump_description,
  otm_product_name, otm_price_id, otm_price_cents, otm_original_price_cents, otm_description, otm_countdown_minutes,
  downsell_enabled, downsell_product_name, downsell_price_id, downsell_price_cents, downsell_description,
  exit_intent_enabled,
  thank_you_headline, thank_you_message, calendly_url, calendly_cta_text)
VALUES (
  'webinar-funnel', 'Webinar Registration Funnel', 'compliance',
  'You''re Registered! Now Prepare for the $1M Agency Blueprint',
  'While you wait for the live event, grab the playbook that the top agencies use to scale.',
  'Post-webinar registration offer for the Focused Driven 5 Systems book.',
  true,
  'Focused Driven™ Agency: 5 Systems Book', 'price_1TAglBKM3bFtsNWN5aL2vaS3', 3700,
  true, 'Focused Driven™ Agency Audiobook', 'price_1TAglDKM3bFtsNWNiuNC1UIq', 900, 'Add the audiobook — listen on the go for just $9',
  'Systems Implementation Course', 'price_1TAglCKM3bFtsNWNCNsX9unC', 6700, 29700, 'Complete systems implementation course for DODD agencies.', 15,
  true, 'Business Launch Checklist', 'price_1TAgl7KM3bFtsNWNM8TWzChB', 700, 'Not ready for the full course? Grab the launch checklist for just $7.',
  false,
  'You''re All Set for the Webinar! 🎉', 'Check your email for the webinar details and any resources you purchased.',
  'https://calendly.com/coachlyman/clarity', 'Book a Free Clarity Call'
);

-- Insert Join Community Funnel
INSERT INTO funnels (slug, name, pillar, headline, subheadline, description, is_active,
  main_product_name, main_price_id, main_price_cents,
  bump_enabled, bump_product_name, bump_price_id, bump_price_cents, bump_description,
  otm_product_name, otm_price_id, otm_price_cents, otm_original_price_cents, otm_description, otm_countdown_minutes,
  downsell_enabled, downsell_product_name, downsell_price_id, downsell_price_cents, downsell_description,
  exit_intent_enabled,
  thank_you_headline, thank_you_message, calendly_url, calendly_cta_text)
VALUES (
  'join-funnel', 'Join Community Funnel', 'coaching',
  'Welcome to the Community! Start Strong with This Resource',
  'Most members who grab the Start, Grow playbook see results within 30 days.',
  'Post-community signup offer for the Start, Grow book.',
  true,
  'Start, Grow Book', 'price_1TAgl5KM3bFtsNWNLHBSgWQr', 2700,
  true, 'Harmony in the Hustle Audiobook', 'price_1TAgkyKM3bFtsNWNDF3LIpK0', 900, 'Add the Harmony in the Hustle audiobook for just $9',
  'Balance Blueprint Course', 'price_1TAgkwKM3bFtsNWNEYaljUbO', 4700, 14700, 'Complete course on building sustainable work-life harmony.', 15,
  true, 'Daily Rhythm Planner', 'price_1TAgkxKM3bFtsNWNLdTF5kc8', 700, 'Printable daily rhythm planner for sustainable productivity — just $7.',
  false,
  'Welcome to the Community! 🎉', 'You''re officially part of the Coach Lyman network. Check your email for next steps.',
  'https://calendly.com/coachlyman/clarity', 'Book a Free Clarity Call'
);

-- Update DODD (focused-driven-agency) funnel to add missing downsell
UPDATE funnels SET
  downsell_enabled = true,
  downsell_product_name = 'Business Launch Checklist',
  downsell_price_id = 'price_1TAgl7KM3bFtsNWNM8TWzChB',
  downsell_price_cents = 700,
  downsell_description = 'Not ready for the full course? Grab the launch checklist for just $7.'
WHERE slug = 'focused-driven-agency';
