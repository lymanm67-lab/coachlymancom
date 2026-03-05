
-- Profiles table for member data
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  display_name text,
  avatar_url text,
  bio text,
  professional_background text,
  interests text[] DEFAULT '{}',
  leadership_focus text[] DEFAULT '{}',
  location text,
  website text,
  linkedin_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read any profile" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own profile" ON public.profiles FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_profile();

-- Communities table
CREATE TABLE public.communities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  icon text DEFAULT 'users',
  color text DEFAULT 'hsl(30, 80%, 55%)',
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads communities" ON public.communities FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage communities" ON public.communities FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'));

-- Community members
CREATE TABLE public.community_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role text NOT NULL DEFAULT 'member',
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(community_id, user_id)
);

ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read community members" ON public.community_members FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users join communities" ON public.community_members FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users leave communities" ON public.community_members FOR DELETE TO authenticated USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'));

-- Community posts
CREATE TABLE public.community_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
  author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text,
  content text NOT NULL,
  is_pinned boolean NOT NULL DEFAULT false,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read posts" ON public.community_posts FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.community_members cm WHERE cm.community_id = community_posts.community_id AND cm.user_id = auth.uid())
  OR has_role(auth.uid(), 'admin')
);
CREATE POLICY "Members create posts" ON public.community_posts FOR INSERT TO authenticated WITH CHECK (
  auth.uid() = author_id AND
  EXISTS (SELECT 1 FROM public.community_members cm WHERE cm.community_id = community_posts.community_id AND cm.user_id = auth.uid())
);
CREATE POLICY "Authors update own posts" ON public.community_posts FOR UPDATE TO authenticated USING (auth.uid() = author_id OR has_role(auth.uid(), 'admin'));
CREATE POLICY "Authors delete own posts" ON public.community_posts FOR DELETE TO authenticated USING (auth.uid() = author_id OR has_role(auth.uid(), 'admin'));

-- Post comments
CREATE TABLE public.post_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid REFERENCES public.community_posts(id) ON DELETE CASCADE NOT NULL,
  author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read comments on accessible posts" ON public.post_comments FOR SELECT TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.community_posts cp
    JOIN public.community_members cm ON cm.community_id = cp.community_id
    WHERE cp.id = post_comments.post_id AND cm.user_id = auth.uid()
  ) OR has_role(auth.uid(), 'admin')
);
CREATE POLICY "Members comment on posts" ON public.post_comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Authors delete own comments" ON public.post_comments FOR DELETE TO authenticated USING (auth.uid() = author_id OR has_role(auth.uid(), 'admin'));

-- Post reactions
CREATE TABLE public.post_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid REFERENCES public.community_posts(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  reaction_type text NOT NULL DEFAULT '👍',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(post_id, user_id, reaction_type)
);

ALTER TABLE public.post_reactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read reactions" ON public.post_reactions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users react" ON public.post_reactions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users unreact" ON public.post_reactions FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Storage bucket for profile avatars
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

CREATE POLICY "Users upload own avatar" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users update own avatar" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Anyone reads avatars" ON storage.objects FOR SELECT TO public USING (bucket_id = 'avatars');

-- Seed default communities
INSERT INTO public.communities (name, slug, description, icon, color) VALUES
  ('Sacred Greeks Community', 'sacred-greeks', 'Faith and identity for Greek-letter leaders. Explore the intersection of divine purpose and fraternal legacy.', 'book-open', 'hsl(15, 75%, 55%)'),
  ('FocusOS Provider Network', 'focusos-providers', 'DODD compliance professionals building scalable, faith-aligned agencies.', 'shield', 'hsl(220, 70%, 50%)'),
  ('Shattered Masks Growth Community', 'shattered-masks', 'Personal development through authentic identity. Break free from performance and embrace purpose.', 'heart', 'hsl(280, 60%, 50%)'),
  ('Leadership & Personal Development', 'leadership-dev', 'Sharpen your leadership edge with frameworks, accountability, and community wisdom.', 'target', 'hsl(35, 85%, 50%)');
