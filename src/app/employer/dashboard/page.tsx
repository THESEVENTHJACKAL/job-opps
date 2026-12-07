import Link from "next/link";
import { CalendarDays, FilePlus2, Star, UsersRound, BriefcaseBusiness } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/components/domain/stat-card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { AiSuggestion } from "@/components/domain/ai-suggestion";
import { requirePageSession } from "@/lib/auth/session";
import { getOrganization } from "@/lib/domains/organizations/registry";
import { applicantsMock } from "@/lib/mock/data";

export default async function EmployerDashboardPage() {
  const session = await requirePageSession("employer");
  const organization = session.organizationId ? getOrganization(session.organizationId) : null;
  const verified = organization?.verificationStatus === "VERIFIED";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title={`${organization?.name ?? "Your organization"} · ${verified ? "Verified" : "Verification pending"}`}
          description={
            verified
              ? "Verification was approved. Badge status comes from the organization record, not from UI state."
              : "Submit verification evidence to move published roles through review. Badge status comes from the organization record."
          }
          action={<Badge tone={verified ? "success" : "neutral"}>{verified ? "Verified employer" : "Unverified"}</Badge>}
        />
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/employer/jobs"><FilePlus2 size={16} aria-hidden="true" /> Post a job</ButtonLink>
          <ButtonLink href="/employer/applicants" variant="outline">Review applicants</ButtonLink>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active vacancies" value={3} hint="1 draft" icon={BriefcaseBusiness} />
        <StatCard label="New applicants" value={12} hint="4 need review" icon={UsersRound} />
        <StatCard label="Shortlisted" value={5} icon={Star} />
        <StatCard label="Interviews" value={2} hint="Next: 4 December" icon={CalendarDays} />
      </div>

      <Card>
        <CardHeader title="Recent applicant activity" description="Status changes are recorded with actor and timestamp." />
        <ul className="divide-y divide-beige text-sm">
          {applicantsMock.slice(0, 3).map((applicant) => (
            <li key={applicant.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span className="font-medium">{applicant.name}</span>
              <span className="text-coffee/70">{applicant.role}</span>
              <Badge tone="accent">{applicant.status.replace("_", " ").toLowerCase()}</Badge>
            </li>
          ))}
        </ul>
      </Card>

      <AiSuggestion
        title="Recruitment assistant"
        text="Suggested interview question: describe a project where you had to balance accessibility with a tight delivery deadline. What trade-offs did you make?"
      />

      <Card>
        <CardHeader title="Recommended candidates" description="Candidate search respects seeker visibility and application context." />
        <p className="text-sm text-coffee/70">
          No opted-in profiles in the demo dataset. Candidates who apply to your jobs appear here with explainable match reasons.
        </p>
        <Link href="/employer/candidates" className="mt-3 inline-flex text-sm font-semibold text-caramel hover:underline">
          Open candidate search →
        </Link>
      </Card>
    </div>
  );
}
