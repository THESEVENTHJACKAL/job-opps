import { Card, CardHeader } from "@/components/ui/card";
import { JobCard } from "@/components/domain/job-card";
import { MatchExplanation } from "@/components/domain/match-explanation";
import { ApplyPanel } from "@/components/domain/apply-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { mockJobs, seekerProfileMock } from "@/lib/mock/data";
import { scoreMatch } from "@/lib/domains/matching/scorer";

export default async function SeekerJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ job?: string }>;
}) {
  const { job: selectedId } = await searchParams;
  const results = mockJobs.map((job) => ({ job, match: scoreMatch(job, seekerProfileMock) }));
  const selected = results.find((result) => result.job.id === selectedId);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Search and recommendations"
          description="Filters are represented by the seeded data; PostgreSQL full-text search is the next integration step."
        />
        <div className="flex flex-wrap gap-2 text-sm">
          {["Keyword", "Location", "Salary", "Experience", "Work arrangement", "Employment type", "Date posted"].map((filter) => (
            <span key={filter} className="rounded-full border border-beige bg-cream px-3 py-1.5 text-coffee/70">{filter}</span>
          ))}
        </div>
      </Card>

      {selected ? (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Why {selected.job.title} was recommended</h2>
          <MatchExplanation explanation={selected.match.explanation} />
        </section>
      ) : (
        <EmptyState
          title="Select a job to see its match explanation"
          description="Open any listing to view matched criteria, partial matches, gaps, and stated requirements."
        />
      )}

      <div className="grid gap-5">
        {results.map(({ job, match }) => (
          <JobCard key={job.id} job={job} match={match} action={<ApplyPanel jobId={job.id} />} />
        ))}
      </div>
    </div>
  );
}
