// Product PRD §15 event catalogue. Ingest must validate against this allowlist.
export const EVENTS = [
  "signup_started",
  "signup_completed",
  "email_verified",
  "profile_completed",
  "cv_uploaded",
  "employer_verification_submitted",
  "employer_verified",
  "job_draft_created",
  "job_published",
  "job_viewed",
  "job_saved",
  "application_submitted",
  "application_status_changed",
  "candidate_shortlisted",
  "message_sent",
  "match_viewed",
  "match_feedback_submitted",
  "ai_assistant_used",
  "job_reported",
] as const;

export type EventName = (typeof EVENTS)[number];

export interface AnalyticsEvent {
  event: EventName;
  occurredAt: string;
  correlationId: string;
  actor?: { userId: string; role: string };
  anonymousId?: string;
  context?: Record<string, string>;
  properties?: Record<string, string | number | boolean | null>;
  schemaVersion: 1;
}

export function isEventName(value: string): value is EventName {
  return (EVENTS as readonly string[]).includes(value);
}
