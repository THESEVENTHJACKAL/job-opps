import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

/**
 * Server-only Supabase client backed by the service-role key.
 *
 * It is used to write `app_metadata`, which is the trusted role source. Never
 * import this module from client components.
 */
export function createSupabaseAdminClient() {
  const config = getSupabaseConfig();
  if (!config?.serviceKey) return null;

  return createClient(config.url, config.serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
