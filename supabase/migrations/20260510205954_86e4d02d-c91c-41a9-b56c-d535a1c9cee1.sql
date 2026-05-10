ALTER TABLE public.content_cadence_tasks REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.content_cadence_tasks;