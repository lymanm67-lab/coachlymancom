
-- Add pathway and experience fields to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS primary_pathway text,
  ADD COLUMN IF NOT EXISTS experience_level text,
  ADD COLUMN IF NOT EXISTS goals text[] DEFAULT '{}'::text[];

-- Add pathway tagging to communities, courses, events
ALTER TABLE public.communities
  ADD COLUMN IF NOT EXISTS pathway text DEFAULT 'general';

ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS pathway text DEFAULT 'general';

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS pathway text DEFAULT 'general';
