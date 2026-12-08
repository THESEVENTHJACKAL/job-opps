import { redirect } from "next/navigation";
import { BadgeCheck, FileText, ShieldCheck } from "lucide-react";
import { AuthPage } from "@/components/layout/auth-page";
import { SignupForm } from "@/components/domain/signup-form";
import { dashboardForRole } from "@/lib/auth/roles";
import { getOptionalSession } from "@/lib/auth/session";

export const metadata = { title: "Sign up" };

const points = [
  {
    icon: FileText,
    title: "One profile, reusable everywhere",
    body: "Skills, experience, and preferences stay in one record you control.",
  },
  {
    icon: BadgeCheck,
    title: "Employers have to show their work",
    body: "Verification evidence is reviewed before a verified badge appears.",
  },
  {
    icon: ShieldCheck,
    title: "Decisions stay human",
    body: "Matching advises. It never rejects, ranks out, or hires on its own.",
  },
];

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
    <AuthPage
      eyebrow="Create an account"
      title="Start with what you can prove."
      description="A clear profile and honest job posts make the match easier to explain — for everyone involved."
      points={points}
    >
      <div className="mb-6">
        <h2 className="font-display text-2xl leading-tight">Create your account</h2>
        <p className="mt-1 text-sm text-coffee/75">
          Choose how you will use the platform. You can add the other role later.
        </p>
      </div>

      <SignupForm initialRole={initialRole} next={safeNext} />
    </AuthPage>
  );
}
