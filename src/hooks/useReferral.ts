import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

const REFERRALS_PER_REWARD = 3;

interface ReferralState {
  loading: boolean;
  code: string | null;
  referralCount: number;
  signedUpCount: number;
  convertedCount: number;
  rewards: { id: string; redeemed: boolean; created_at: string }[];
  unredeemedRewards: number;
}

export function useReferral() {
  const [state, setState] = useState<ReferralState>({
    loading: true,
    code: null,
    referralCount: 0,
    signedUpCount: 0,
    convertedCount: 0,
    rewards: [],
    unredeemedRewards: 0,
  });

  const fetchReferralData = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setState(prev => ({ ...prev, loading: false }));
        return;
      }

      const userId = session.user.id;

      // Fetch referral code
      const { data: codeData } = await supabase
        .from("referral_codes")
        .select("code")
        .eq("user_id", userId)
        .single();

      // Fetch referrals
      const { data: referrals } = await supabase
        .from("referrals")
        .select("id, status, created_at")
        .eq("referrer_id", userId);

      // Fetch rewards
      const { data: rewards } = await supabase
        .from("referral_rewards")
        .select("id, redeemed, created_at")
        .eq("user_id", userId);

      const refs = referrals || [];
      const rews = rewards || [];

      setState({
        loading: false,
        code: codeData?.code || null,
        referralCount: refs.length,
        signedUpCount: refs.filter(r => r.status === "signed_up").length,
        convertedCount: refs.filter(r => r.status === "converted").length,
        rewards: rews,
        unredeemedRewards: rews.filter(r => !r.redeemed).length,
      });
    } catch {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    fetchReferralData();
  }, [fetchReferralData]);

  const referralLink = state.code
    ? `${window.location.origin}/join?ref=${state.code}`
    : null;

  const progressToNextReward = state.referralCount % REFERRALS_PER_REWARD;
  const referralsNeeded = REFERRALS_PER_REWARD - progressToNextReward;

  return {
    ...state,
    referralLink,
    progressToNextReward,
    referralsNeeded,
    referralsPerReward: REFERRALS_PER_REWARD,
    refresh: fetchReferralData,
  };
}
