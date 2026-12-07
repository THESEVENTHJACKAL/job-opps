import { cache } from "react";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api/errors";
import { ensureOrganization } from "@/lib/domains/organizations/registry";
import { ensureCvForProfile } from "@/lib/repositories/memory";
import { getAdminEmails, sessionFromClaims } from "./claims";
import { allowDevFallback, isDevSessionStub } from "./dev";
import { dashboardForRole, roleForWorkspace } from "./roles";
import { getSupabaseConfig, isSupabaseConfigured } from "./supabase/config";
import { createSupabaseServerClient } from "./supabase/server";
import type { Session, Workspace } from "./types";

export type { Session, Workspace } from "./types";
export { isDevSessionStub } from "./dev";

const devSessions: Record<Workspace, Session> = {
  seeker: {
    userId: "00000000-0000-4000-8000-000000000001",
    email: "ada@example.com",
    displayName: "Ada Okafor",
    role: "SEEKER",
  },
  employer: {
    userId: "00000000-0000-4000-8000-000000000002",
    email: "recruiter@example.com",
    displayName: "Chidi Balogun",
    role: "EMPLOYER",
    organizationId: "00000000-0000-4000-8000-000000000101",
    organizationName: "Northline Systems",
    organizationRole: "ADMIN",
  },
  admin: {
    userId: "00000000-0000-4000-8000-000000000003",
    email: "admin@example.com",
    displayName: "Platform Admin",
    role: "ADMIN",
  },
};

/**
 * Reads the verified Supabase session from cookies. Returns null when there is
 * no session or when Supabase is not configured; the caller decides whether to
 * fall back to the development stub or reject the request.
 */
export const getSupabaseSession = cache(async (): Promise<Session | null> => {
  if (!getSupabaseConfig()) return null;

  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getClaims();
    const session = sessionFromClaims(data?.claims, { adminEmails: getAdminEmails() });

    if (session?.role === "EMPLOYER" && session.organizationId) {
      ensureOrganization({
        id: session.organizationId,
        name: session.organizationName ?? "Organization",
      });
    }

    if (session?.role === "SEEKER") {
      ensureCvForProfile(session.userId);
    }

    return session;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Supabase session lookup failed:", error instanceof Error ? error.message : error);
    }
    return null;
  }
});

/**
 * Returns the authenticated application session.
 *
 * - A verified Supabase session takes precedence.
 * - Without one, the development stub is used only where it is allowed.
 * - In production, missing auth configuration or a missing session is rejected.
 */
export async function getSession(workspace: Workspace = "seeker"): Promise<Session> {
  const session = await getSupabaseSession();
  if (session) return session;

  if (allowDevFallback()) return devSessions[workspace];

  if (!isSupabaseConfigured()) {
    throw new ApiError(
      503,
      "AUTH_NOT_CONFIGURED",
      "Authentication is not configured. Set the Supabase URL and publishable/anon key.",
    );
  }

  throw new ApiError(401, "UNAUTHENTICATED", "Sign in to continue.");
}

/** Returns the real Supabase session only, without the development stub. */
export async function getOptionalSession(): Promise<Session | null> {
  return getSupabaseSession();
}

/**
 * Server-component guard for a workspace. Redirects visitors to log in when no
 * session exists, and redirects authenticated users to their own workspace
 * when they open a different role's area.
 */
export async function requirePageSession(workspace: Workspace): Promise<Session> {
  try {
    const session = await getSession(workspace);
    if (session.role !== roleForWorkspace(workspace)) {
      redirect(dashboardForRole(session.role));
    }
    return session;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 503)) {
      redirect(`/login?next=${encodeURIComponent(`/${workspace}/dashboard`)}`);
    }
    throw error;
  }
}
