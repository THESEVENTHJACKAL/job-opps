import { normalizeUserRole, type UserRole } from "./roles";
import type { Session } from "./types";

export interface AuthClaims {
  sub?: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface SessionClaimsOptions {
  adminEmails?: readonly string[];
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function normalizeOrgRole(value: unknown): Session["organizationRole"] {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().toUpperCase();
  return normalized === "OWNER" || normalized === "ADMIN" || normalized === "RECRUITER" || normalized === "VIEWER"
    ? normalized
    : undefined;
}

export function isAdminEmail(email: string | undefined, adminEmails: readonly string[] = []) {
  if (!email) return false;
  return adminEmails.some((candidate) => candidate.trim().toLowerCase() === email.toLowerCase());
}

export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);
}

/**
 * Maps verified Supabase JWT claims to the application session.
 *
 * The role in `app_metadata` is server-controlled and therefore trusted.
 * `user_metadata` is user-editable, so it is only used for the initial
 * seeker/employer experience and never to grant admin access. Admin access
 * requires `app_metadata.role` or an email in `ADMIN_EMAILS`.
 */
export function sessionFromClaims(
  claims: AuthClaims | null | undefined,
  options: SessionClaimsOptions = {},
): Session | null {
  if (!claims) return null;

  const userId = asString(claims.sub);
  if (!userId) return null;

  const userMetadata = asRecord(claims.user_metadata);
  const appMetadata = asRecord(claims.app_metadata);
  const email = asString(claims.email) ?? "";
  const trustedRole = normalizeUserRole(appMetadata.role);
  const claimedRole = normalizeUserRole(userMetadata.role);

  const role: UserRole =
    trustedRole ??
    (isAdminEmail(email, options.adminEmails) ? "ADMIN" : claimedRole === "ADMIN" ? "SEEKER" : claimedRole ?? "SEEKER");

  const displayName =
    asString(userMetadata.full_name) ??
    asString(userMetadata.name) ??
    (email ? email.split("@")[0] : "Member");

  if (role !== "EMPLOYER") {
    return { userId, email, displayName, role };
  }

  const organizationId =
    asString(appMetadata.organization_id) ?? asString(userMetadata.organization_id) ?? userId;
  const organizationRole =
    normalizeOrgRole(appMetadata.organization_role) ?? normalizeOrgRole(userMetadata.organization_role) ?? "OWNER";
  const organizationName =
    asString(appMetadata.organization_name) ??
    asString(userMetadata.organization_name) ??
    asString(userMetadata.company_name) ??
    `${displayName}'s organization`;

  return {
    userId,
    email,
    displayName,
    role,
    organizationId,
    organizationName,
    organizationRole,
  };
}
