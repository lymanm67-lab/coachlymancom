
-- 1. Channels (connected platform accounts)
CREATE TABLE public.social_channels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  platform TEXT NOT NULL CHECK (platform IN ('telegram','twitter','instagram','facebook')),
  account_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  credentials_ref TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (platform, account_id)
);
ALTER TABLE public.social_channels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage channels" ON public.social_channels FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_social_channels_updated BEFORE UPDATE ON public.social_channels
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. Subscribers (unified CRM)
CREATE TABLE public.social_subscribers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  platform TEXT NOT NULL,
  platform_user_id TEXT NOT NULL,
  channel_id UUID REFERENCES public.social_channels(id) ON DELETE SET NULL,
  name TEXT,
  username TEXT,
  avatar_url TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  custom_fields JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_seen_at TIMESTAMPTZ,
  opted_in BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (platform, platform_user_id)
);
ALTER TABLE public.social_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage subscribers" ON public.social_subscribers FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE INDEX idx_social_subscribers_tags ON public.social_subscribers USING GIN(tags);
CREATE INDEX idx_social_subscribers_last_seen ON public.social_subscribers(last_seen_at DESC);
CREATE TRIGGER trg_social_subscribers_updated BEFORE UPDATE ON public.social_subscribers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. Conversations
CREATE TABLE public.social_conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  subscriber_id UUID NOT NULL REFERENCES public.social_subscribers(id) ON DELETE CASCADE,
  channel_id UUID NOT NULL REFERENCES public.social_channels(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed','snoozed','spam')),
  last_message_at TIMESTAMPTZ,
  last_message_preview TEXT,
  unread_count INTEGER NOT NULL DEFAULT 0,
  assigned_to UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (subscriber_id, channel_id)
);
ALTER TABLE public.social_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage conversations" ON public.social_conversations FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE INDEX idx_social_conversations_last_msg ON public.social_conversations(last_message_at DESC);
CREATE INDEX idx_social_conversations_status ON public.social_conversations(status);
CREATE TRIGGER trg_social_conversations_updated BEFORE UPDATE ON public.social_conversations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4. Messages
CREATE TABLE public.social_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.social_conversations(id) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('inbound','outbound')),
  sender_type TEXT NOT NULL CHECK (sender_type IN ('subscriber','admin','bot','trigger')),
  sender_id UUID,
  text TEXT,
  attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
  platform_message_id TEXT,
  sent_via TEXT,
  trigger_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.social_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage messages" ON public.social_messages FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE INDEX idx_social_messages_conv ON public.social_messages(conversation_id, created_at DESC);
CREATE UNIQUE INDEX idx_social_messages_platform_msg ON public.social_messages(conversation_id, platform_message_id) WHERE platform_message_id IS NOT NULL;

-- 5. Triggers (keyword/event auto-reply rules)
CREATE TABLE public.social_triggers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  channel_id UUID REFERENCES public.social_channels(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  trigger_type TEXT NOT NULL CHECK (trigger_type IN ('keyword','exact_match','contains','first_message','new_follower','comment','story_reply')),
  match_pattern TEXT,
  case_sensitive BOOLEAN NOT NULL DEFAULT false,
  response_text TEXT,
  response_attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
  workflow_id UUID,
  add_tags TEXT[] NOT NULL DEFAULT '{}',
  remove_tags TEXT[] NOT NULL DEFAULT '{}',
  priority INTEGER NOT NULL DEFAULT 100,
  active BOOLEAN NOT NULL DEFAULT true,
  fire_count INTEGER NOT NULL DEFAULT 0,
  last_fired_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.social_triggers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage triggers" ON public.social_triggers FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE INDEX idx_social_triggers_channel_active ON public.social_triggers(channel_id, active, priority);
CREATE TRIGGER trg_social_triggers_updated BEFORE UPDATE ON public.social_triggers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 6. Bot polling state (per channel)
CREATE TABLE public.social_bot_state (
  channel_id UUID NOT NULL PRIMARY KEY REFERENCES public.social_channels(id) ON DELETE CASCADE,
  update_offset BIGINT NOT NULL DEFAULT 0,
  last_polled_at TIMESTAMPTZ,
  last_error TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.social_bot_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage bot state" ON public.social_bot_state FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_social_bot_state_updated BEFORE UPDATE ON public.social_bot_state
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Realtime for inbox UI
ALTER PUBLICATION supabase_realtime ADD TABLE public.social_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.social_conversations;
