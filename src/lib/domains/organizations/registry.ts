import { DEMO_ORG_ID } from "@/lib/demo/constants";

export type VerificationStatus = "NOT_SUBMITTED" | "PENDING" | "VERIFIED" | "ACTION_REQUIRED" | "REJECTED";

export interface OrganizationSummary {
  id: string;
  name: string;
  verificationStatus: VerificationStatus;
}

const organizations: Record<string, OrganizationSummary> = {
  [DEMO_ORG_ID]: {
    id: DEMO_ORG_ID,
    name: "Northline Systems",
    verificationStatus: "VERIFIED",
  },
};

export function getOrganization(id: string): OrganizationSummary {
  return organizations[id] ?? {
    id,
    name: "Unregistered organization",
    verificationStatus: "NOT_SUBMITTED",
  };
}

/**
 * Registers an organization discovered from the signed-in employer's Supabase
 * metadata. The in-memory registry is replaced by the Postgres adapter later;
 * keeping this idempotent makes signup and session resolution safe to repeat.
 */
export function ensureOrganization(input: {
  id: string;
  name: string;
  verificationStatus?: VerificationStatus;
}): OrganizationSummary {
  const existing = organizations[input.id];
  if (existing) return existing;

  const organization: OrganizationSummary = {
    id: input.id,
    name: input.name,
    verificationStatus: input.verificationStatus ?? "NOT_SUBMITTED",
  };
  organizations[input.id] = organization;
  return organization;
}
