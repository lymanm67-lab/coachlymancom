ALTER TABLE public.generated_decks
  ADD COLUMN IF NOT EXISTS theme text NOT NULL DEFAULT 'focusos',
  ADD COLUMN IF NOT EXISTS slides jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS schema_version integer NOT NULL DEFAULT 2,
  ADD COLUMN IF NOT EXISTS share_slug text,
  ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS view_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS revision integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS settings jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE UNIQUE INDEX IF NOT EXISTS generated_decks_share_slug_key ON public.generated_decks(share_slug) WHERE share_slug IS NOT NULL;

-- Repeatable migration of legacy deck_json into v2 slides
UPDATE public.generated_decks d SET
  slides = COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', gen_random_uuid()::text,
      'layout', CASE WHEN s->>'type' = 'title' THEN 'title' WHEN s->>'type' = 'quote' THEN 'quote' ELSE 'bullets' END,
      'title', COALESCE(s->>'headline',''),
      'subtitle', COALESCE(s->>'subhead',''),
      'bullets', COALESCE(s->'bullets','[]'::jsonb),
      'quote', COALESCE(s->>'headline',''),
      'attribution', '',
      'notes', COALESCE(s->>'note','')
    ) ORDER BY ord)
    FROM jsonb_array_elements(d.deck_json->'slides') WITH ORDINALITY AS t(s, ord)
  ), '[]'::jsonb),
  schema_version = 2
WHERE d.deck_json IS NOT NULL AND jsonb_array_length(d.slides) = 0;

CREATE TABLE IF NOT EXISTS public.deck_views (
  deck_id uuid NOT NULL REFERENCES public.generated_decks(id) ON DELETE CASCADE,
  session_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (deck_id, session_id)
);
ALTER TABLE public.deck_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read deck views" ON public.deck_views FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.generated_decks g WHERE g.id = deck_id AND (g.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'))));
GRANT SELECT ON public.deck_views TO authenticated;

CREATE OR REPLACE FUNCTION public.get_public_deck(_slug text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'title', g.title,
    'theme', g.theme,
    'slides', COALESCE((SELECT jsonb_agg(s - 'notes' ORDER BY ord) FROM jsonb_array_elements(g.slides) WITH ORDINALITY t(s, ord)), '[]'::jsonb)
  )
  FROM public.generated_decks g
  WHERE g.share_slug = _slug AND g.is_public = true AND length(_slug) >= 16
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.record_deck_view(_slug text, _session_id text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _id uuid; _n int;
BEGIN
  IF _session_id IS NULL OR length(_session_id) < 8 OR length(_session_id) > 64 THEN RETURN; END IF;
  SELECT id INTO _id FROM public.generated_decks WHERE share_slug = _slug AND is_public = true;
  IF _id IS NULL THEN RETURN; END IF;
  INSERT INTO public.deck_views(deck_id, session_id) VALUES (_id, _session_id) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS _n = ROW_COUNT;
  IF _n > 0 THEN UPDATE public.generated_decks SET view_count = view_count + 1 WHERE id = _id; END IF;
END $$;

REVOKE ALL ON FUNCTION public.get_public_deck(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.record_deck_view(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_deck(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_deck_view(text, text) TO anon, authenticated;

DROP TRIGGER IF EXISTS generated_decks_updated_at ON public.generated_decks;
CREATE TRIGGER generated_decks_updated_at BEFORE UPDATE ON public.generated_decks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE POLICY "Owners read deck images" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'deck-images' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(),'admin')));
CREATE POLICY "Owners delete deck images" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'deck-images' AND (storage.foldername(name))[1] = auth.uid()::text);