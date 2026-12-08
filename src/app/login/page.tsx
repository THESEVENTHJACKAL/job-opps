import { BadgeCheck, ListChecks, LockKeyhole } from "lucide-react";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/layout/auth-page";
import { LoginForm } from "@/components/domain/login-form";
import { dashboardForRole } from "@/lib/auth/roles";
import { getOptionalSession } from "@/lib/auth/session";

export const metadata = { title: "Log in" };

const errorMessages: Record<string, string> = {
  auth_not_configured:
    "Authentication is not configured yet. Add the Supabase URL and publishable/anon key to .env.local.",
  auth_callback: "That confirmation link is invalid or has expired. Try logging in again.",
};

const points = [
  {
    icon: BadgeCheck,
    title: "Verified employers",
    body: "A verified badge reflects an organization review, not a paid plan.",
  },
  {
    icon: ListChecks,
    title: "Matches that explain themselves",
    body: "Every recommendation shows the criteria behind it, including the gaps.",
  },
  {
    icon: LockKeyhole,
    title: "Private by default",
    body: "Your CV stays private until you choose to apply to a specific role.",
  },
];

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
    <AuthPage
      eyebrow="Account access"
      title="Your record, in your hands."
      description="Log in to review matches, applications, and the conversations attached to them."
      points={points}
    >
      <div className="mb-6">
        <h2 className="font-display text-2xl leading-tight">Log in</h2>
        <p className="mt-1 text-sm text-coffee/75">Use the email and password you signed up with.</p>
      </div>

      {message ? (
        <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {message}
        </p>
      ) : null}

      <LoginForm next={safeNext} />

      <p className="mt-8 border-t border-beige pt-4 text-xs leading-relaxed text-coffee/75">
        Sessions are stored in secure cookies. Signing out clears the session on this device.
      </p>
    </AuthPage>
  );
}
