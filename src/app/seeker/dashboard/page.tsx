import Link from "next/link";
import { Bookmark, CalendarDays, FileCheck2, Sparkles } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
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
      <Card>
        <CardHeader
          title={`Welcome back, ${firstName}`}
          description={`Your profile is ${seekerProfileMock.completeness}% complete. A complete profile helps us explain matches accurately.`}
          action={<Link href="/seeker/profile" className="text-sm font-semibold text-caramel hover:underline">Edit profile →</Link>}
        />
        <div className="h-2 overflow-hidden rounded-full bg-beige">
          <div className="h-full rounded-full bg-caramel" style={{ width: `${seekerProfileMock.completeness}%` }} />
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Applications" value={4} hint="1 status changed this week" icon={FileCheck2} />
        <StatCard label="Saved jobs" value={7} hint="Saved searches coming in P1" icon={Bookmark} />
        <StatCard label="Interviews" value={1} hint="Next: 4 December" icon={CalendarDays} />
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Recommended for you</h2>
          <Link href="/seeker/jobs" className="text-sm font-semibold text-caramel hover:underline">See all →</Link>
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
