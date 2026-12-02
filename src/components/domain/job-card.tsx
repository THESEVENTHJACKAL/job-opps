import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatMinorUnits } from "@/lib/utils";
import type { MockJob } from "@/lib/mock/data";
import type { MatchResult } from "@/lib/domains/matching/types";

export function JobCard({
  job,
  match,
  action,
}: {
  job: MockJob;
  match?: MatchResult;
  action?: React.ReactNode;
}) {
  return (
    <article className="surface p-5 transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">
            <Link href={`/seeker/jobs?job=${encodeURIComponent(job.id)}`} className="hover:text-caramel">
              {job.title}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-coffee/70">
            {job.organization}
            {job.verified ? (
              <Badge tone="success" className="ml-2">
                Verified employer
              </Badge>
            ) : (
              <Badge tone="neutral" className="ml-2">
                Not verified
              </Badge>
            )}
          </p>
        </div>
        {match ? <Badge tone={match.band === "STRONG" ? "success" : match.band === "WEAK" ? "danger" : "accent"}>{match.score}% alignment</Badge> : null}
      </div>

      <p className="mt-3 text-sm text-coffee/80">
        {job.locationLabel} · {job.employmentTypeLabel} · Posted {formatDate(job.postedAt)}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {job.requiredSkills.map((skill) => (
          <Badge key={skill} tone="neutral">
            {skill}
          </Badge>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-beige pt-4 text-sm">
        <span className="font-semibold text-coffee">{formatMinorUnits(job.salaryMin, job.currency)} – {formatMinorUnits(job.salaryMax, job.currency)}</span>
        <span className="text-coffee/60">Closes {formatDate(job.closingAt)}</span>
      </div>

      {action ? <div className="mt-4">{action}</div> : null}
    </article>
  );
}
