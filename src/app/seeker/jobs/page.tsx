import { JobCard } from "@/components/domain/job-card";
import { MatchExplanation } from "@/components/domain/match-explanation";
import { ApplyPanel } from "@/components/domain/apply-panel";
import { EmptyState } from "@/components/ui/empty-state";
import { mockJobs, seekerProfileMock } from "@/lib/mock/data";
import { scoreMatch } from "@/lib/domains/matching/scorer";

const filters = ["Keyword", "Location", "Salary", "Experience", "Work arrangement", "Employment type", "Date posted"];

export default async function SeekerJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ job?: string }>;
}) {
  const { job: selectedId } = await searchParams;
  const results = mockJobs.map((job) => ({ job, match: scoreMatch(job, seekerProfileMock) }));
  const selected = results.find((result) => result.job.id === selectedId);

  return (
    <div className="space-y-8">
      <section className="surface p-5">
        <p className="eyebrow">Search</p>
        <h2 className="mt-1 text-lg font-semibold">Find the right role</h2>
        <p className="mt-1 max-w-2xl text-sm text-coffee/75">
          Filters are represented by seeded data for now. PostgreSQL full-text search is the next integration step.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <span key={filter} className="rounded-md border border-coffee/15 bg-cream px-3 py-1.5 text-xs font-medium text-coffee/75">
              {filter}
            </span>
          ))}
        </div>
      </section>

      {selected ? (
        <section>
          <p className="eyebrow">Match explanation</p>
          <h2 className="mb-3 mt-1 text-xl leading-tight">Why {selected.job.title} was recommended</h2>
          <MatchExplanation explanation={selected.match.explanation} />
        </section>
      ) : (
        <EmptyState
          title="Select a job to see its match explanation"
          description="Open any listing to view matched criteria, partial matches, gaps, and stated requirements."
        />
      )}

      <section className="space-y-4">
        <div>
          <p className="eyebrow">Results</p>
          <h2 className="mt-1 text-xl leading-tight">Open roles</h2>
        </div>
        <div className="grid gap-5">
          {results.map(({ job, match }) => (
            <JobCard key={job.id} job={job} match={match} action={<ApplyPanel jobId={job.id} />} />
          ))}
        </div>
      </section>
    </div>
  );
}
