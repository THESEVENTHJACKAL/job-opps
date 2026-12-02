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
