export type Role = "ANONYMOUS" | "SEEKER" | "EMPLOYER" | "ADMIN";
export type OrgRole = "OWNER" | "ADMIN" | "RECRUITER" | "VIEWER";

export type Permission =
  | "profile:write"
  | "cv:write"
  | "job:read"
  | "job:write"
  | "job:publish"
  | "application:write"
  | "application:read:own"
  | "applicant:read"
  | "application:transition"
  | "candidate:read"
  | "ai:use"
  | "admin:review"
  | "admin:audit";

const rolePermissions: Record<Role, ReadonlySet<Permission>> = {
  ANONYMOUS: new Set(["job:read"]),
  SEEKER: new Set([
    "profile:write",
    "cv:write",
    "job:read",
    "application:write",
    "application:read:own",
    "ai:use",
  ]),
  EMPLOYER: new Set([
    "job:read",
    "job:write",
    "job:publish",
    "applicant:read",
    "application:transition",
    "candidate:read",
    "ai:use",
  ]),
  ADMIN: new Set(["job:read", "admin:review", "admin:audit"]),
};

const orgPermissions: Record<OrgRole, ReadonlySet<Permission>> = {
  OWNER: new Set(["job:write", "job:publish", "applicant:read", "application:transition", "candidate:read"]),
  ADMIN: new Set(["job:write", "job:publish", "applicant:read", "application:transition", "candidate:read"]),
  RECRUITER: new Set(["job:write", "applicant:read", "application:transition", "candidate:read"]),
  VIEWER: new Set(["job:read"]),
};

export function can(role: Role, permission: Permission) {
  return rolePermissions[role].has(permission);
}

export function orgCan(role: OrgRole, permission: Permission) {
  return orgPermissions[role].has(permission);
}

export function requirePermission(role: Role, permission: Permission) {
  if (!can(role, permission)) {
    const error = new Error(`Missing permission ${permission}`) as Error & { code: string };
    error.code = "FORBIDDEN";
    throw error;
  }
}
