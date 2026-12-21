import { createClient } from "@supabase/supabase-js";
import { getSupabaseServiceKey, getSupabaseUrl, isSupabaseConfigured } from "./config";

export function getSupabaseServiceClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabaseUrl = getSupabaseUrl()!;
  const serviceKey = getSupabaseServiceKey();

  if (!serviceKey || serviceKey.includes("your-service-role-key-here")) {
    return null;
  }

  return createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
