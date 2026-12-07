import { AppShell } from "@/components/layout/app-shell";
import { requirePageSession } from "@/lib/auth/session";

export default async function SeekerLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageSession("seeker");

  return (
    <AppShell
      workspace="seeker"
      title="Your career workspace"
      description="Profile completeness, explainable matches, and application progress in one place."
      user={session}
    >
      {children}
    </AppShell>
  );
}
