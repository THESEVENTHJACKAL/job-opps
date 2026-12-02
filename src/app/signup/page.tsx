import Link from "next/link";
import { InfoPage } from "@/components/layout/info-page";
import { Card } from "@/components/ui/card";
import { BriefcaseBusiness, UserRoundSearch } from "lucide-react";

export const metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <InfoPage eyebrow="Account" title="Choose how you want to use the platform" description="You can add the other role later. Organization membership stays separate from your personal profile.">
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <UserRoundSearch className="text-caramel" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold">Find a job</h2>
          <p className="mt-2 text-sm text-coffee/70">Build a profile, discover relevant roles, and track applications.</p>
          <Link href="/seeker/dashboard" className="mt-4 inline-flex text-sm font-semibold text-caramel hover:underline">
            Open seeker workspace →
          </Link>
        </Card>
        <Card>
          <BriefcaseBusiness className="text-caramel" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold">Hire talent</h2>
          <p className="mt-2 text-sm text-coffee/70">Create an organization, verify it, post jobs, and review applicants.</p>
          <Link href="/employer/dashboard" className="mt-4 inline-flex text-sm font-semibold text-caramel hover:underline">
            Open employer workspace →
          </Link>
        </Card>
      </div>
    </InfoPage>
  );
}
