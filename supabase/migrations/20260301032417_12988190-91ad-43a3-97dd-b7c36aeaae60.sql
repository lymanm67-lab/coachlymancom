-- Allow users to delete their own worker outputs
CREATE POLICY "Users delete own outputs" ON public.worker_outputs FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.worker_runs wr
    WHERE wr.id = worker_outputs.worker_run_id AND wr.user_id = auth.uid()
  ));

-- Allow users to delete citations on their own outputs
CREATE POLICY "Users delete own citations" ON public.output_citations FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.worker_outputs wo
    JOIN public.worker_runs wr ON wr.id = wo.worker_run_id
    WHERE wo.id = output_citations.worker_output_id AND wr.user_id = auth.uid()
  ));

-- Allow users to delete their own streaks
CREATE POLICY "Users delete own streaks" ON public.streaks FOR DELETE TO authenticated
  USING (auth.uid() = user_id);