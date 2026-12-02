import { statusLabels, type ApplicationStatus } from "@/lib/domains/applications/status";
import { Badge } from "./badge";

const tones = {
  SUBMITTED: "neutral",
  UNDER_REVIEW: "accent",
  SHORTLISTED: "success",
  INTERVIEW: "accent",
  OFFER: "success",
  HIRED: "success",
  REJECTED: "danger",
  WITHDRAWN: "neutral",
} as const;

export function StatusPill({ status }: { status: ApplicationStatus }) {
  return (
    <Badge tone={tones[status]}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {statusLabels[status]}
    </Badge>
  );
}
