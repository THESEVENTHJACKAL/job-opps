export type JobStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "ACTIVE"
  | "PAUSED"
  | "CLOSED"
  | "REMOVED";

const transitions: Record<JobStatus, JobStatus[]> = {
  DRAFT: ["PENDING_REVIEW", "ACTIVE"],
  PENDING_REVIEW: ["ACTIVE", "DRAFT", "REMOVED"],
  ACTIVE: ["PAUSED", "CLOSED", "REMOVED"],
  PAUSED: ["ACTIVE", "CLOSED", "REMOVED"],
  CLOSED: [],
  REMOVED: [],
};

export function canTransitionJob(from: JobStatus, to: JobStatus) {
  return transitions[from].includes(to);
}

export function nextJobStatuses(from: JobStatus) {
  return transitions[from];
}

export function isPubliclyVisible(status: JobStatus) {
  return status === "ACTIVE";
}
