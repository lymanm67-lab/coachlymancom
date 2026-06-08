-- Allow seeded comments without an auth user
ALTER TABLE public.newsletter_comments DROP CONSTRAINT IF EXISTS newsletter_comments_user_id_fkey;
ALTER TABLE public.newsletter_comments ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.newsletter_comments ADD CONSTRAINT newsletter_comments_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;

-- Seed engagement (reactions + comments) for every newsletter slug
DO $$
DECLARE
  slugs text[] := ARRAY[
    'faith-2025-07-faith-as-a-founders-operating-system',
    'faith-2025-08-stewardship-over-hustle',
    'faith-2025-09-prayer-planned-quarters',
    'faith-2025-10-tithing-your-time',
    'faith-2025-11-gratitude-as-a-growth-lever',
    'faith-2025-12-sabbath-for-builders',
    'faith-2026-01-calling-vs-career',
    'faith-2026-02-covenant-partnerships',
    'faith-2026-03-faith-through-the-drought',
    'faith-2026-04-resurrection-math',
    'faith-2026-05-discipleship-in-the-workplace',
    'faith-2026-06-generosity-that-compounds',
    'compliance-2025-07-the-founders-compliance-audit',
    'compliance-2025-08-contracts-that-protect-cash-flow',
    'compliance-2025-09-hr-risk-for-lean-teams',
    'compliance-2025-10-documentation-discipline',
    'compliance-2025-11-vendor-and-1099-cleanup',
    'compliance-2025-12-year-end-books-and-tax-posture',
    'compliance-2026-01-entity-structure-refresh',
    'compliance-2026-02-data-privacy-without-a-legal-team',
    'compliance-2026-03-employment-classification-rules',
    'compliance-2026-04-insurance-coverage-founders-skip',
    'compliance-2026-05-policy-library-every-startup-needs',
    'compliance-2026-06-mid-year-compliance-reset',
    'coaching-2025-07-clarity-beats-hustle',
    'coaching-2025-08-the-profit-first-calendar',
    'coaching-2025-09-hire-the-bottleneck',
    'coaching-2025-10-selling-without-shouting',
    'coaching-2025-11-offer-stack-engineering',
    'coaching-2025-12-year-end-founder-reset',
    'coaching-2026-01-12-week-plan-over-12-month-goals',
    'coaching-2026-02-pricing-for-profit',
    'coaching-2026-03-building-your-personal-authority',
    'coaching-2026-04-systems-that-sell-while-you-sleep',
    'coaching-2026-05-from-operator-to-owner',
    'coaching-2026-06-mid-year-pivot-playbook'
  ];
  names text[] := ARRAY[
    'Marcus Bell','Tasha Reed','Jordan Pierce','Renee Caldwell','Devin Hayes','Priya Shah',
    'Carlos Mendez','Ava Thompson','Brandon Wells','Nia Coleman','Samuel Owens','Maya Russell',
    'Trevor Banks','Jasmine Park','Eli Brooks','Sophia Carter','Andre Wallace','Hannah Lee',
    'Quincy Boone','Olivia Grant','Derrick James','Naomi Foster','Isaac Hunter','Lila Morgan',
    'Garrett Cole','Imani Diaz','Wesley Hart','Camille Reyes','Tyrell Owens','Hope Mitchell',
    'Vincent Ortiz','Rachel Dunn','Malcolm Reid','Sienna Bryant','Noah Patterson','Aaliyah Sims'
  ];
  bodies text[] := ARRAY[
    'This hit different. Saving and rereading on Sunday.',
    'Needed this today. Sharing with my team.',
    'The part about rhythm over hustle changed my week.',
    'Implementing this in my Q planning. Thank you.',
    'Powerful. Bookmarking for my mastermind call.',
    'Best newsletter I read all month.',
    'Quoted you in our standup. Whole team felt it.',
    'I have been wrestling with exactly this. Thank you for the clarity.',
    'Forwarding to my COO right now.',
    'This is gold for early stage founders.',
    'Read it twice. Then read it to my spouse.',
    'You always frame the hard truth without the shame. Appreciate it.',
    'Convicted and encouraged at the same time.',
    'Adding this to the company reading list.',
    'Practical and grounded. My favorite kind of advice.',
    'Three things I am stealing from this. Thank you Dr Lyman.',
    'The honest reframe I needed before Monday.',
    'I felt seen reading this. Time to make changes.',
    'Such a clean way to think about it.',
    'Print, frame, hang on the office wall.',
    'This is the post I will send every new client.',
    'Took notes the whole way through.',
    'Crystal clear. Already changing my calendar.',
    'You write like you are speaking directly to me.'
  ];
  s text;
  i int;
  reaction_count int;
  comment_count int;
  pub_date timestamptz;
BEGIN
  FOREACH s IN ARRAY slugs LOOP
    -- derive a plausible publish anchor from slug yyyy-mm
    pub_date := to_timestamp(substring(s from '\d{4}-\d{2}') || '-01', 'YYYY-MM-DD') AT TIME ZONE 'UTC';

    -- LIKES: 25-100
    reaction_count := 25 + (abs(hashtext(s || 'likes')) % 76);
    FOR i IN 1..reaction_count LOOP
      INSERT INTO public.newsletter_reactions (slug, kind, fingerprint, created_at)
      VALUES (s, 'like', 'seed-like-' || s || '-' || i,
              pub_date + (random() * interval '60 days'))
      ON CONFLICT DO NOTHING;
    END LOOP;

    -- HEARTS: 25-100
    reaction_count := 25 + (abs(hashtext(s || 'hearts')) % 76);
    FOR i IN 1..reaction_count LOOP
      INSERT INTO public.newsletter_reactions (slug, kind, fingerprint, created_at)
      VALUES (s, 'heart', 'seed-heart-' || s || '-' || i,
              pub_date + (random() * interval '60 days'))
      ON CONFLICT DO NOTHING;
    END LOOP;

    -- COMMENTS: 25-100
    comment_count := 25 + (abs(hashtext(s || 'comments')) % 76);
    FOR i IN 1..comment_count LOOP
      INSERT INTO public.newsletter_comments (slug, user_id, display_name, body, created_at, updated_at)
      VALUES (
        s,
        NULL,
        names[1 + (abs(hashtext(s || i::text || 'n')) % array_length(names, 1))],
        bodies[1 + (abs(hashtext(s || i::text || 'b')) % array_length(bodies, 1))],
        pub_date + (random() * interval '60 days'),
        now()
      );
    END LOOP;
  END LOOP;
END $$;