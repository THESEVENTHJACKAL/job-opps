import { redirect } from "next/navigation";
import { LoginForm } from "@/components/domain/login-form";
import { InfoPage } from "@/components/layout/info-page";
import { Card } from "@/components/ui/card";
import { dashboardForRole } from "@/lib/auth/roles";
import { getOptionalSession } from "@/lib/auth/session";

export const metadata = { title: "Log in" };

const errorMessages: Record<string, string> = {
  auth_not_configured:
    "Authentication is not configured yet. Add the Supabase URL and publishable/anon key to .env.local.",
  auth_callback: "That confirmation link is invalid or has expired. Try logging in again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const session = await getOptionalSession();
  if (session) redirect(dashboardForRole(session.role));

  const { next, error } = await searchParams;
  const safeNext = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "";
  const message = error ? errorMessages[error] ?? "We could not complete that sign-in request." : "";

  return (
    <InfoPage
      eyebrow="Account"
      title="Log in"
      description="Access your saved profile, applications, or hiring workspace."
    >
      <Card>
        {message ? (
          <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
            {message}
          </p>
        ) : null}
        <LoginForm next={safeNext} />
      </Card>
    </InfoPage>
  );
}
