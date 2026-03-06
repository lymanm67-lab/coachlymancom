import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export const TIERS = {
  premium: {
    price_id: "price_1T7lP4KM3bFtsNWNDWJVoUd0",
    product_id: "prod_U5xJ2rOdw2WwAL",
    name: "Premium",
    price: "$29/mo",
  },
  premiumAnnual: {
    price_id: "price_1T7mF1KM3bFtsNWNLOLsLmLP",
    product_id: "prod_U5yBfi9o2fT6hv",
    name: "Premium Annual",
    price: "$249/yr",
  },
} as const;

interface SubscriptionState {
  loading: boolean;
  subscribed: boolean;
  productId: string | null;
  subscriptionEnd: string | null;
  isPremium: boolean;
}

export function useSubscription() {
  const [state, setState] = useState<SubscriptionState>({
    loading: true,
    subscribed: false,
    productId: null,
    subscriptionEnd: null,
    isPremium: false,
  });

  const checkSubscription = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setState({ loading: false, subscribed: false, productId: null, subscriptionEnd: null, isPremium: false });
        return;
      }

      const { data, error } = await supabase.functions.invoke("check-subscription");
      if (error) throw error;

      setState({
        loading: false,
        subscribed: data.subscribed ?? false,
        productId: data.product_id ?? null,
        subscriptionEnd: data.subscription_end ?? null,
        isPremium: data.product_id === TIERS.premium.product_id || data.product_id === TIERS.premiumAnnual.product_id,
      });
    } catch {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    checkSubscription();
    const interval = setInterval(checkSubscription, 60000);
    return () => clearInterval(interval);
  }, [checkSubscription]);

  const subscribe = async (priceId?: string) => {
    const { data, error } = await supabase.functions.invoke("create-checkout", {
      body: { priceId: priceId || TIERS.premium.price_id, mode: "subscription" },
    });
    if (error) throw error;
    if (data?.url) window.open(data.url, "_blank");
  };

  const manageSubscription = async () => {
    const { data, error } = await supabase.functions.invoke("customer-portal");
    if (error) throw error;
    if (data?.url) window.open(data.url, "_blank");
  };

  return { ...state, checkSubscription, subscribe, manageSubscription };
}
