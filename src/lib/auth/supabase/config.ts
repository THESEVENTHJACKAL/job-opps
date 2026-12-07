export interface SupabaseConfig {
  url: string;
  /** The key used for user-facing auth calls (session cookies, sign in/up). */
  key: string;
  /** Present when the server has a service-role key for trusted metadata updates. */
  serviceKey?: string;
}

function clean(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "";
}

function validUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url =
    clean(process.env.NEXT_PUBLIC_SUPABASE_URL) ||
    clean(process.env.SUPABASE_URL) ||
    clean(process.env.AUTH_PROVIDER_URL);

  const publicKey =
    clean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ||
    clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    clean(process.env.SUPABASE_ANON_KEY);

  const serviceKey =
    clean(process.env.SUPABASE_SERVICE_ROLE_KEY) || clean(process.env.AUTH_PROVIDER_SERVICE_KEY);

  const key = publicKey || serviceKey;
  if (!url || !key || !validUrl(url)) return null;

  return {
    url,
    key,
    serviceKey: serviceKey || undefined,
  };
}

export function isSupabaseConfigured() {
  return getSupabaseConfig() !== null;
}
