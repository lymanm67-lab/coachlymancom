import { supabase } from "@/integrations/supabase/client";

export async function gbpAction(action: string, params: Record<string, unknown> = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Not authenticated");

  const { data, error } = await supabase.functions.invoke("gbp-manager", {
    body: { action, ...params },
  });

  if (error) throw new Error(error.message || "GBP API call failed");
  if (data?.error) throw new Error(data.error);
  return data?.data;
}
