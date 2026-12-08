import { InfoPage } from "@/components/layout/info-page";
import { JobCard } from "@/components/domain/job-card";
import { mockJobs } from "@/lib/mock/data";

export const metadata = { title: "Find Jobs" };

export default function FindJobsPage() {
  return (
    <InfoPage
      title="Find jobs"
      description="Browse the seeded demo listings. Search, filters, and recommendations are wired to the matching engine; database-backed discovery is the next integration step."
    >
      <div className="surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-beige bg-cream/60 px-5 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-coffee/75">{mockJobs.length} seeded roles</p>
          <p className="text-xs text-coffee/75">Demo data · live search arrives with the database integration</p>
        </div>
        <div className="px-5">
          {mockJobs.map((job) => (
            <JobCard key={job.id} job={job} variant="row" />
          ))}
        </div>
      </div>
    </InfoPage>
  );
}
