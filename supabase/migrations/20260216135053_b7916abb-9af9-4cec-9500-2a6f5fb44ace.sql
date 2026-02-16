
-- User roles enum and table
CREATE TYPE public.app_role AS ENUM ('admin', 'coach', 'client');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can read own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Admins select roles" ON public.user_roles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert roles" ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update roles" ON public.user_roles FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete roles" ON public.user_roles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- User preferences
CREATE TABLE public.user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  faith_mode boolean NOT NULL DEFAULT false,
  goals text[] DEFAULT '{}',
  time_zone text DEFAULT 'America/New_York',
  notification_settings jsonb DEFAULT '{"daily_checkin": false, "weekly_reset": false}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users select own prefs" ON public.user_preferences FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users insert own prefs" ON public.user_preferences FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own prefs" ON public.user_preferences FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users delete own prefs" ON public.user_preferences FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Content items
CREATE TABLE public.content_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('framework','script','lesson','devotional','objection_card','scripture_reference','external_reference','checklist','template','prayer')),
  title text NOT NULL,
  description text,
  tags text[] DEFAULT '{}',
  tier int NOT NULL DEFAULT 1 CHECK (tier BETWEEN 1 AND 4),
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads content" ON public.content_items FOR SELECT USING (true);
CREATE POLICY "Admins insert content" ON public.content_items FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update content" ON public.content_items FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete content" ON public.content_items FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Content versions
CREATE TABLE public.content_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_item_id uuid REFERENCES public.content_items(id) ON DELETE CASCADE NOT NULL,
  version int NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','retired')),
  body jsonb NOT NULL DEFAULT '{}'::jsonb,
  approved_by uuid REFERENCES auth.users(id),
  effective_date timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (content_item_id, version)
);
ALTER TABLE public.content_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read approved versions" ON public.content_versions FOR SELECT
  USING (status = 'approved' OR (public.has_role(auth.uid(), 'admin')));
CREATE POLICY "Admins insert versions" ON public.content_versions FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update versions" ON public.content_versions FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete versions" ON public.content_versions FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Scripture references
CREATE TABLE public.scripture_references (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_version_id uuid REFERENCES public.content_versions(id) ON DELETE CASCADE,
  translation text NOT NULL DEFAULT 'NIV',
  exact_text text NOT NULL,
  book text NOT NULL,
  chapter int NOT NULL,
  verse_start int NOT NULL,
  verse_end int,
  citation text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.scripture_references ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads scriptures" ON public.scripture_references FOR SELECT USING (true);
CREATE POLICY "Admins insert scriptures" ON public.scripture_references FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update scriptures" ON public.scripture_references FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete scriptures" ON public.scripture_references FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Workers
CREATE TABLE public.workers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  icon text DEFAULT 'compass',
  template_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  thresholds jsonb DEFAULT '{"confidence_min": 0.7}'::jsonb,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads active workers" ON public.workers FOR SELECT USING (active = true);
CREATE POLICY "Admins insert workers" ON public.workers FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update workers" ON public.workers FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Worker runs
CREATE TABLE public.worker_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  worker_id uuid REFERENCES public.workers(id) NOT NULL,
  trigger text NOT NULL DEFAULT 'manual',
  inputs jsonb DEFAULT '{}'::jsonb,
  confidence numeric(3,2),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','completed','failed','escalated')),
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
ALTER TABLE public.worker_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own runs" ON public.worker_runs FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users create own runs" ON public.worker_runs FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Update runs" ON public.worker_runs FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Worker outputs
CREATE TABLE public.worker_outputs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_run_id uuid REFERENCES public.worker_runs(id) ON DELETE CASCADE NOT NULL,
  fields_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  saved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.worker_outputs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own outputs" ON public.worker_outputs FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.worker_runs wr WHERE wr.id = worker_run_id AND (wr.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));
CREATE POLICY "Insert outputs" ON public.worker_outputs FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.worker_runs wr WHERE wr.id = worker_run_id AND wr.user_id = auth.uid()));
CREATE POLICY "Update outputs" ON public.worker_outputs FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.worker_runs wr WHERE wr.id = worker_run_id AND wr.user_id = auth.uid()));

-- Output citations
CREATE TABLE public.output_citations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_output_id uuid REFERENCES public.worker_outputs(id) ON DELETE CASCADE NOT NULL,
  content_version_id uuid REFERENCES public.content_versions(id),
  scripture_reference_id uuid REFERENCES public.scripture_references(id),
  field_name text NOT NULL,
  excerpt_pointer text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.output_citations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own citations" ON public.output_citations FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.worker_outputs wo
    JOIN public.worker_runs wr ON wr.id = wo.worker_run_id
    WHERE wo.id = worker_output_id AND (wr.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  ));
CREATE POLICY "Insert citations" ON public.output_citations FOR INSERT TO authenticated
  WITH CHECK (true);

-- Plans
CREATE TABLE public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  week_start date NOT NULL,
  goals text[] DEFAULT '{}',
  habits_json jsonb DEFAULT '[]'::jsonb,
  review_json jsonb DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed','abandoned')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users select own plans" ON public.plans FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users insert own plans" ON public.plans FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own plans" ON public.plans FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users delete own plans" ON public.plans FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Streaks
CREATE TABLE public.streaks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  habit_key text NOT NULL,
  current_count int NOT NULL DEFAULT 0,
  best_count int NOT NULL DEFAULT 0,
  last_checkin timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, habit_key)
);
ALTER TABLE public.streaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users select own streaks" ON public.streaks FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users insert own streaks" ON public.streaks FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own streaks" ON public.streaks FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- Escalations
CREATE TABLE public.escalations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_run_id uuid REFERENCES public.worker_runs(id),
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewing','resolved','dismissed')),
  coach_notes text,
  resolved_at timestamptz,
  resolved_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.escalations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins select escalations" ON public.escalations FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update escalations" ON public.escalations FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Coaches select escalations" ON public.escalations FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'coach'));
CREATE POLICY "Insert escalations" ON public.escalations FOR INSERT TO authenticated
  WITH CHECK (true);

-- Audit log
CREATE TABLE public.audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  actor_id uuid,
  metadata_json jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read audit" ON public.audit_log FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Insert audit" ON public.audit_log FOR INSERT
  WITH CHECK (true);

-- Seed workers
INSERT INTO public.workers (name, slug, description, icon, template_json) VALUES
('Clarity Pathfinder', 'clarity-pathfinder', 'Route to the right path and get a concrete next step in 2 minutes.', 'compass', '{"intake_fields":["dealing_with","time_available","desired_outcome"],"dealing_with_options":["Decision","Discipline","Conflict","Burnout","Identity","Leadership","Faith tension"],"time_options":["2 min","10 min","30 min"],"outcome_options":["Clarity","Courage","Plan","Peace","Script"]}'),
('Session Prep Coach', 'session-prep', 'Show up prepared and translate insights into weekly actions.', 'clipboard-list', '{"phases":["before","after"],"before_framework":"GROW","after_fields":["commitments","risks","supports","calendar_plan"]}'),
('Mask Breaker', 'mask-breaker', 'Name the mask, identify the cost, choose one honest step today.', 'shield-off', '{"masks":["The Achiever","The Peacekeeper","The Controller","The Performer","The Rescuer","The Stoic","The Hustler","The People-Pleaser"],"output_fields":["mask_name","what_it_protects","what_it_costs","truth_statement","repair_step","prayer_prompt"]}'),
('Discipline Builder', 'discipline-builder', 'Turn goals into routines, remove friction, track streaks.', 'target', '{"output_fields":["daily_micro_plan","habit_stacking","distraction_rule","weekly_review","streak_tracking"]}'),
('Content Studio', 'content-studio', 'Generate short content assets from approved templates.', 'pen-tool', '{"content_types":["reel_script","teaching_outline","email_draft","carousel_outline"],"guardrails":["no_client_details","cite_scripture","no_medical_claims"]}');

-- Triggers
CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_content_items_updated_at BEFORE UPDATE ON public.content_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_content_versions_updated_at BEFORE UPDATE ON public.content_versions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_plans_updated_at BEFORE UPDATE ON public.plans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
