
-- Courses table
CREATE TABLE public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  thumbnail_url text,
  category text NOT NULL DEFAULT 'Leadership',
  tier text NOT NULL DEFAULT 'free',
  is_published boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Course modules (video lessons)
CREATE TABLE public.course_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  video_url text,
  duration_minutes integer DEFAULT 0,
  sort_order integer NOT NULL DEFAULT 0,
  is_preview boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Course progress tracking
CREATE TABLE public.course_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  module_id uuid NOT NULL REFERENCES public.course_modules(id) ON DELETE CASCADE,
  completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, module_id)
);

-- Events table
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  event_date timestamptz NOT NULL,
  end_date timestamptz,
  location text,
  location_type text NOT NULL DEFAULT 'virtual',
  capacity integer,
  image_url text,
  tier text NOT NULL DEFAULT 'free',
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Event registrations
CREATE TABLE public.event_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'registered',
  registered_at timestamptz NOT NULL DEFAULT now(),
  cancelled_at timestamptz,
  UNIQUE(event_id, user_id)
);

-- Enable RLS
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

-- Courses: anyone reads published, admins manage
CREATE POLICY "Anyone reads published courses" ON public.courses FOR SELECT USING (is_published = true);
CREATE POLICY "Admins manage courses" ON public.courses FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Course modules: anyone reads modules of published courses, admins manage
CREATE POLICY "Anyone reads published course modules" ON public.course_modules FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.courses c WHERE c.id = course_modules.course_id AND c.is_published = true)
);
CREATE POLICY "Admins manage modules" ON public.course_modules FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Course progress: users manage own progress
CREATE POLICY "Users read own progress" ON public.course_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own progress" ON public.course_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own progress" ON public.course_progress FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own progress" ON public.course_progress FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins read all progress" ON public.course_progress FOR SELECT USING (has_role(auth.uid(), 'admin'));

-- Events: anyone reads published, admins manage
CREATE POLICY "Anyone reads published events" ON public.events FOR SELECT USING (is_published = true);
CREATE POLICY "Admins manage events" ON public.events FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Event registrations: users manage own, admins see all
CREATE POLICY "Users read own registrations" ON public.event_registrations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users register for events" ON public.event_registrations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users cancel own registrations" ON public.event_registrations FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own registrations" ON public.event_registrations FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins read all registrations" ON public.event_registrations FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage registrations" ON public.event_registrations FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Update triggers
CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON public.courses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
