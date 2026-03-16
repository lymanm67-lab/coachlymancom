import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Funnel {
  id: string;
  slug: string;
  name: string;
  is_active: boolean;
  headline: string;
  subheadline: string;
  description: string;
  hero_image_url: string | null;
  vsl_video_url: string | null;
  main_product_name: string;
  main_price_id: string;
  main_price_cents: number;
  main_image_url: string | null;
  bump_enabled: boolean;
  bump_video_url: string | null;
  bump_product_name: string | null;
  bump_price_id: string | null;
  bump_price_cents: number;
  bump_description: string | null;
  otm_product_name: string | null;
  otm_price_id: string | null;
  otm_price_cents: number;
  otm_original_price_cents: number;
  otm_description: string | null;
  otm_image_url: string | null;
  otm_video_url: string | null;
  otm_audio_url: string | null;
  otm_countdown_minutes: number;
  downsell_enabled: boolean;
  downsell_product_name: string | null;
  downsell_price_id: string | null;
  downsell_price_cents: number;
  downsell_description: string | null;
  downsell_image_url: string | null;
  downsell_video_url: string | null;
  downsell_audio_url: string | null;
  calendly_url: string;
  calendly_cta_text: string;
  high_ticket_pitch: string | null;
  high_ticket_video_url: string | null;
  thank_you_headline: string;
  thank_you_message: string | null;
  delivery_url: string | null;
  vsl_audio_url: string | null;
  exit_intent_enabled: boolean;
  exit_intent_headline: string | null;
  exit_intent_offer: string | null;
  pillar: string;
  seo_title: string | null;
  seo_description: string | null;
  target_keyword: string | null;
}

export const useFunnel = (slug: string | undefined) => {
  return useQuery({
    queryKey: ["funnel", slug],
    queryFn: async () => {
      if (!slug) return null;
      const { data, error } = await supabase
        .from("funnels" as any)
        .select("*")
        .eq("slug", slug)
        .eq("is_active", true)
        .single();
      if (error) throw error;
      return data as unknown as Funnel;
    },
    enabled: !!slug,
  });
};

export const useAllFunnels = () => {
  return useQuery({
    queryKey: ["funnels-admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("funnels" as any)
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as unknown as Funnel[];
    },
  });
};
