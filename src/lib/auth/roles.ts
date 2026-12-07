import type { Workspace } from "./types";

export type UserRole = "SEEKER" | "EMPLOYER" | "ADMIN";

export function normalizeUserRole(value: unknown): UserRole | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toUpperCase();
  return normalized === "SEEKER" || normalized === "EMPLOYER" || normalized === "ADMIN" ? normalized : null;
}

export function roleForWorkspace(workspace: Workspace): UserRole {
  if (workspace === "employer") return "EMPLOYER";
  if (workspace === "admin") return "ADMIN";
  return "SEEKER";
}

export function workspaceForRole(role: UserRole): Workspace {
  if (role === "EMPLOYER") return "employer";
  if (role === "ADMIN") return "admin";
  return "seeker";
}

export function dashboardForRole(role: UserRole): string {
  return `/${workspaceForRole(role)}/dashboard`;
}
