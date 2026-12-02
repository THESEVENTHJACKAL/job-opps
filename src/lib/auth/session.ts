import type { Role } from "./rbac";

export type Workspace = "seeker" | "employer" | "admin";

export interface Session {
  userId: string;
  email: string;
  displayName: string;
  role: Role;
  organizationId?: string;
  organizationRole?: "OWNER" | "ADMIN" | "RECRUITER" | "VIEWER";
}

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
    organizationRole: "ADMIN",
  },
  admin: {
    userId: "00000000-0000-4000-8000-000000000003",
    email: "admin@example.com",
    displayName: "Platform Admin",
    role: "ADMIN",
  },
};

function stubAllowed() {
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_DEV_SESSION_STUB === "true";
}

/**
 * Development-only session stub. Production must replace this with the
 * cookie-backed provider session (ADR-0002). The explicit flag prevents
 * accidental exposure of a privileged dev identity in a deployed environment.
 */
export function getSession(workspace: Workspace = "seeker"): Session {
  if (!stubAllowed()) {
    throw new Error(
      "Auth provider session is not wired. Dev session stub is disabled in production; set ALLOW_DEV_SESSION_STUB=true only for local smoke tests.",
    );
  }
  return devSessions[workspace];
}

export function isDevSessionStub() {
  return stubAllowed();
}
