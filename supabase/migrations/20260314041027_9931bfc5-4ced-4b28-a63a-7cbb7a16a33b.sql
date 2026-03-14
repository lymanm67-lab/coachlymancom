-- Create teleprompter-recordings bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('teleprompter-recordings', 'teleprompter-recordings', false)
ON CONFLICT (id) DO NOTHING;

-- RLS: authenticated users can upload their own recordings
CREATE POLICY "Users upload own recordings"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'teleprompter-recordings'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- RLS: users can read their own recordings
CREATE POLICY "Users read own recordings"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'teleprompter-recordings'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- RLS: users can delete their own recordings
CREATE POLICY "Users delete own recordings"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'teleprompter-recordings'
  AND (storage.foldername(name))[1] = auth.uid()::text
);