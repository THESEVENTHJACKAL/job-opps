import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatMinorUnits } from "@/lib/utils";
import type { MockJob } from "@/lib/mock/data";
import type { MatchResult } from "@/lib/domains/matching/types";

export function JobCard({
  job,
  match,
  action,
  variant = "card",
}: {
  job: MockJob;
  match?: MatchResult;
  action?: React.ReactNode;
  variant?: "card" | "row";
}) {
  if (variant === "row") {
    return (
      <article className="border-b border-coffee/10 transition-colors last:border-b-0 hover:bg-white/70">
        <div className="grid gap-3 py-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto] md:items-center md:gap-6">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold leading-snug">
              <Link href={`/seeker/jobs?job=${encodeURIComponent(job.id)}`} className="hover:text-caramel-ink">
                {job.title}
              </Link>
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-coffee/75">
              {job.organization}
              {job.verified ? <Badge tone="success">Verified employer</Badge> : <Badge tone="neutral">Not verified</Badge>}
            </p>
          </div>

          <div className="min-w-0 text-sm text-coffee/75">
            <p>
              {job.locationLabel} · {job.employmentTypeLabel}
            </p>
            <p className="mt-0.5 text-xs text-coffee/75">Posted {formatDate(job.postedAt)}</p>
          </div>

          <div className="text-sm md:text-right">
            <p className="font-semibold text-coffee">
              {formatMinorUnits(job.salaryMin, job.currency)} – {formatMinorUnits(job.salaryMax, job.currency)}
            </p>
            <p className="mt-0.5 text-xs text-coffee/75">Closes {formatDate(job.closingAt)}</p>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="surface p-5 transition-colors hover:border-caramel/60">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold leading-snug">
            <Link href={`/seeker/jobs?job=${encodeURIComponent(job.id)}`} className="hover:text-caramel-ink">
              {job.title}
            </Link>
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-coffee/75">
            {job.organization}
            {job.verified ? <Badge tone="success">Verified employer</Badge> : <Badge tone="neutral">Not verified</Badge>}
          </p>
        </div>
        {match ? (
          <Badge tone={match.band === "STRONG" ? "success" : match.band === "WEAK" ? "danger" : "accent"}>
            {match.score}% alignment
          </Badge>
        ) : null}
      </div>

      <p className="mt-3 text-sm text-coffee/75">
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
        <span className="font-semibold text-coffee">
          {formatMinorUnits(job.salaryMin, job.currency)} – {formatMinorUnits(job.salaryMax, job.currency)}
        </span>
        <span className="text-coffee/75">Closes {formatDate(job.closingAt)}</span>
      </div>

      {action ? <div className="mt-4">{action}</div> : null}
    </article>
  );
}
