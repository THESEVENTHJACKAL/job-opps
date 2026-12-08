import Link from "next/link";
import { CalendarDays, FilePlus2, Star, UsersRound, BriefcaseBusiness } from "lucide-react";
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
      <section className="surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-beige pb-5">
          <div>
            <p className="eyebrow">Organization</p>
            <h2 className="mt-2 text-2xl leading-tight">{organization?.name ?? "Your organization"}</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-coffee/75">
              {verified
                ? "Verification was approved. Badge status comes from the organization record, not from UI state."
                : "Submit verification evidence to move published roles through review. Badge status comes from the organization record."}
            </p>
          </div>
          <Badge tone={verified ? "success" : "neutral"}>{verified ? "Verified employer" : "Verification pending"}</Badge>
        </div>
        <div className="flex flex-wrap gap-3 pt-5">
          <ButtonLink href="/employer/jobs">
            <FilePlus2 size={16} aria-hidden="true" /> Post a job
          </ButtonLink>
          <ButtonLink href="/employer/applicants" variant="outline">
            Review applicants
          </ButtonLink>
        </div>
      </section>

      <div className="surface grid gap-px overflow-hidden bg-beige sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active vacancies" value={3} hint="1 draft" icon={BriefcaseBusiness} />
        <StatCard label="New applicants" value={12} hint="4 need review" icon={UsersRound} />
        <StatCard label="Shortlisted" value={5} icon={Star} />
        <StatCard label="Interviews" value={2} hint="Next: 4 December" icon={CalendarDays} />
      </div>

      <section className="surface p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-beige pb-4">
          <div>
            <p className="eyebrow">Pipeline</p>
            <h2 className="mt-1 text-xl leading-tight">Recent applicant activity</h2>
          </div>
          <p className="text-xs text-coffee/75">Status changes are recorded with actor and timestamp.</p>
        </div>
        <ul className="divide-y divide-beige text-sm">
          {applicantsMock.slice(0, 3).map((applicant) => (
            <li key={applicant.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
              <span className="font-semibold">{applicant.name}</span>
              <span className="text-coffee/75">{applicant.role}</span>
              <Badge tone="accent">{applicant.status.replace("_", " ").toLowerCase()}</Badge>
            </li>
          ))}
        </ul>
      </section>

      <AiSuggestion
        title="Recruitment assistant"
        text="Suggested interview question: describe a project where you had to balance accessibility with a tight delivery deadline. What trade-offs did you make?"
      />

      <section className="surface p-6">
        <p className="eyebrow">Candidate search</p>
        <h2 className="mt-1 text-xl leading-tight">Recommended candidates</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-coffee/75">
          Candidate search respects seeker visibility and application context. No opted-in profiles exist in the demo
          dataset. Candidates who apply to your jobs appear here with explainable match reasons.
        </p>
        <Link href="/employer/candidates" className="mt-3 inline-flex text-sm font-semibold text-coffee hover:text-caramel-ink">
          Open candidate search →
        </Link>
      </section>
    </div>
  );
}
