CREATE TABLE public.pos_transcript_versions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.pos_projects(id) on delete cascade,
  label text not null default 'Snapshot',
  segments jsonb not null default '[]'::jsonb,
  speakers jsonb not null default '[]'::jsonb,
  segment_count integer not null default 0,
  created_at timestamptz not null default now()
);
CREATE INDEX pos_transcript_versions_project_idx ON public.pos_transcript_versions(project_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_transcript_versions TO authenticated;
GRANT ALL ON public.pos_transcript_versions TO service_role;
ALTER TABLE public.pos_transcript_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners manage transcript versions" ON public.pos_transcript_versions
  FOR ALL TO authenticated
  USING (public.pos_owns_project(project_id))
  WITH CHECK (public.pos_owns_project(project_id));