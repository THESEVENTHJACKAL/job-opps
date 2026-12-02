import { ApiError } from "@/lib/api/errors";
import { orgCan, type Permission, type Role } from "./rbac";
import type { Session } from "./session";

export function assertRole(session: Session, role: Role) {
  if (session.role !== role) {
    throw new ApiError(403, "FORBIDDEN", `This action requires the ${role} role.`);
  }
}

export function assertEmployerPermission(session: Session, permission: Permission) {
  assertRole(session, "EMPLOYER");
  if (!session.organizationId || !session.organizationRole) {
    throw new ApiError(403, "FORBIDDEN", "Employer is not a member of an organization.");
  }
  if (!orgCan(session.organizationRole, permission)) {
    throw new ApiError(403, "FORBIDDEN", `Organization role lacks ${permission}.`);
  }
}

export function assertOrgScope(session: Session, organizationId: string, permission: Permission = "applicant:read") {
  assertEmployerPermission(session, permission);
  if (session.organizationId !== organizationId) {
    throw new ApiError(404, "NOT_FOUND", "Resource not found.");
  }
}
