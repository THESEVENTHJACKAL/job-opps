import { InfoPage } from "@/components/layout/info-page";
import { JobCard } from "@/components/domain/job-card";
import { mockJobs } from "@/lib/mock/data";

export const metadata = { title: "Find Jobs" };

export default function FindJobsPage() {
  return (
    <InfoPage
      eyebrow="Job seekers"
      title="Find jobs"
      description="Browse the seeded demo listings. Search, filters, and recommendations are wired to the matching engine; database-backed discovery is the next integration step."
    >
      <div className="grid gap-5">
        {mockJobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
    </InfoPage>
  );
}
