import type { Role } from "./rbac";

export type Workspace = "seeker" | "employer" | "admin";

export interface Session {
  userId: string;
  email: string;
  displayName: string;
  role: Exclude<Role, "ANONYMOUS">;
  organizationId?: string;
  organizationName?: string;
  organizationRole?: "OWNER" | "ADMIN" | "RECRUITER" | "VIEWER";
}
