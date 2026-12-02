import type { ApplicationStatus } from "./status";

export interface ApplicationAnswerRecord {
  questionId: string;
  answer: string;
}

export interface CreateApplicationInput {
  jobId: string;
  applicantProfileId: string;
  cvDocumentId: string;
  answers: ApplicationAnswerRecord[];
  source: "ORGANIC" | "RECOMMENDATION";
  idempotencyKey?: string;
  organizationId: string;
}

export interface ApplicationRecord extends CreateApplicationInput {
  id: string;
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
}

export interface ApplicationListItem extends ApplicationRecord {
  jobTitle: string;
}

export interface PrivateNoteRecord {
  id: string;
  applicationId: string;
  authorId: string;
  body: string;
  createdAt: string;
}
