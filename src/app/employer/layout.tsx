import { AppShell } from "@/components/layout/app-shell";
import { requirePageSession } from "@/lib/auth/session";

export default async function EmployerLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageSession("employer");

  return (
    <AppShell
      workspace="employer"
      title="Recruitment workspace"
      description="Post roles, review applicants, and keep every hiring decision with your team."
      user={session}
    >
      {children}
    </AppShell>
  );
}
