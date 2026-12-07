import { redirect } from "next/navigation";
import { SignupForm } from "@/components/domain/signup-form";
import { InfoPage } from "@/components/layout/info-page";
import { Card } from "@/components/ui/card";
import { dashboardForRole } from "@/lib/auth/roles";
import { getOptionalSession } from "@/lib/auth/session";

export const metadata = { title: "Sign up" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string | string[]; next?: string | string[] }>;
}) {
  const session = await getOptionalSession();
  if (session) redirect(dashboardForRole(session.role));

  const { role, next } = await searchParams;
  const initialRole = role === "employer" ? "employer" : "seeker";
  const safeNext =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "";

  return (
    <InfoPage
      eyebrow="Create an account"
      title="Join Talent/Opportunity"
      description="Choose how you want to use the platform. You can add the other role later, and organization membership stays separate from your personal profile."
    >
      <Card>
        <SignupForm initialRole={initialRole} next={safeNext} />
      </Card>
    </InfoPage>
  );
}
