import { AppShell } from "@/components/layout/app-shell";
import { requirePageSession } from "@/lib/auth/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageSession("admin");

  return (
    <AppShell
      workspace="admin"
      title="Operations workspace"
      description="Verification review, moderation, reports, and auditable enforcement actions."
      user={session}
    >
      {children}
    </AppShell>
  );
}
