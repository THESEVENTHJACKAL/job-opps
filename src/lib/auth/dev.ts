import { isSupabaseConfigured } from "./supabase/config";

/**
 * The development session stub is only available outside production, or in a
 * production build when explicitly opted in for a local smoke test.
 */
export function isDevSessionStub() {
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_DEV_SESSION_STUB === "true";
}

/**
 * The stub may fill in for a missing session only when Supabase auth is not
 * configured (credential-free local demos), or when an operator explicitly
 * enables it for a smoke test. Once Supabase is configured, a missing session
 * is treated as signed out.
 */
export function allowDevFallback() {
  if (process.env.ALLOW_DEV_SESSION_STUB === "true") return true;
  return !isSupabaseConfigured() && process.env.NODE_ENV !== "production";
}
