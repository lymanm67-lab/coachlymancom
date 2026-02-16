
-- Create storage bucket for AI-generated images
INSERT INTO storage.buckets (id, name, public) VALUES ('ai-images', 'ai-images', true);

-- Public read access
CREATE POLICY "AI images are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'ai-images');

-- Authenticated users can upload
CREATE POLICY "Authenticated users can upload AI images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'ai-images');
