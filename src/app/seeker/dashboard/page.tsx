import Link from "next/link";
import { Bookmark, CalendarDays, FileCheck2, Sparkles } from "lucide-react";
import { StatCard } from "@/components/domain/stat-card";
import { JobCard } from "@/components/domain/job-card";
import { AiSuggestion } from "@/components/domain/ai-suggestion";
import { NotificationsPanel } from "@/components/domain/notifications-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { mockJobs, seekerProfileMock } from "@/lib/mock/data";
import { scoreMatch } from "@/lib/domains/matching/scorer";
import { requirePageSession } from "@/lib/auth/session";

export default async function SeekerDashboardPage() {
  const session = await requirePageSession("seeker");
  const firstName = session.displayName.split(" ")[0] || "there";
  const recommendations = mockJobs
    .map((job) => ({ job, match: scoreMatch(job, seekerProfileMock) }))
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 2);

  return (
    <div className="space-y-6">
      <section className="surface p-6">
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center">
          <div>
            <p className="eyebrow">Your profile</p>
            <h2 className="mt-2 text-2xl leading-tight">Welcome back, {firstName}</h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-coffee/75">
              A complete profile helps us explain matches accurately. Add the detail that makes your evidence easy to
              read.
            </p>
            <Link href="/seeker/profile" className="mt-4 inline-flex text-sm font-semibold text-coffee hover:text-caramel-ink">
              Edit profile →
            </Link>
          </div>

          <div className="border-t border-beige pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <p className="text-xs font-semibold text-coffee/75">Profile completeness</p>
            <p className="tabular mt-1 font-display text-4xl leading-none">{seekerProfileMock.completeness}%</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-beige">
              <div className="h-full rounded-full bg-caramel" style={{ width: `${seekerProfileMock.completeness}%` }} />
            </div>
            <p className="mt-2 text-xs text-coffee/75">
              {100 - seekerProfileMock.completeness}% left to capture
            </p>
          </div>
        </div>
      </section>

      <div className="surface grid gap-px overflow-hidden bg-beige sm:grid-cols-3">
        <StatCard label="Applications" value={4} hint="1 status changed this week" icon={FileCheck2} />
        <StatCard label="Saved jobs" value={7} hint="Saved searches coming in P1" icon={Bookmark} />
        <StatCard label="Interviews" value={1} hint="Next: 4 December" icon={CalendarDays} />
      </div>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Recommended</p>
            <h2 className="mt-1 text-xl leading-tight">Roles matched to your record</h2>
          </div>
          <Link href="/seeker/jobs" className="shrink-0 text-sm font-semibold text-coffee hover:text-caramel-ink">
            See all →
          </Link>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          {recommendations.map(({ job, match }) => (
            <JobCard key={job.id} job={job} match={match} />
          ))}
        </div>
      </section>

      <NotificationsPanel />

      <AiSuggestion
        title="Career assistant"
        text="Based on your stated goal of frontend roles, your strongest evidence is React, TypeScript, and Next.js. Consider adding a short example of impact with each skill."
      />

      <EmptyState
        icon={<Sparkles size={28} />}
        title="Interview preparation is a P1 feature"
        description="Once enabled, the assistant will generate role-relevant practice questions from the job description you open."
      />
    </div>
  );
}
