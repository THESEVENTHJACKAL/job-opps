import { Search } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { MatchExplanation } from "@/components/domain/match-explanation";
import { scoreMatch } from "@/lib/domains/matching/scorer";
import { mockJobs, seekerProfileMock } from "@/lib/mock/data";

export default function EmployerCandidatesPage() {
  const explanation = scoreMatch(mockJobs[0], seekerProfileMock).explanation;

  return (
    <div className="space-y-6">
      <EmptyState
        icon={<Search size={28} />}
        title="Candidate search is visibility-gated"
        description="Employers can view full profiles after an application, or when a seeker opts into organization visibility. There is no public CV directory."
      />
      <section>
        <h2 className="mb-3 text-lg font-semibold">Example match explanation for an applicant</h2>
        <MatchExplanation explanation={explanation} />
      </section>
    </div>
  );
}
