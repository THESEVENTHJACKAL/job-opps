import type { JobRecord, CreateJobInput, UpdateJobInput } from "@/lib/domains/jobs/types";
import type { JobStatus } from "@/lib/domains/jobs/status";
import type {
  ApplicationRecord,
  CreateApplicationInput,
  PrivateNoteRecord,
} from "@/lib/domains/applications/types";
import type { ApplicationStatus } from "@/lib/domains/applications/status";

export interface CvRecord {
  id: string;
  profileId: string;
  fileName: string;
  scanStatus: "PENDING" | "CLEAN" | "INFECTED" | "FAILED";
}

export interface NotificationRecord {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  readAt?: string;
  createdAt: string;
}

export interface JobRepository {
  create(input: CreateJobInput): Promise<JobRecord>;
  findById(id: string): Promise<JobRecord | null>;
  update(id: string, patch: UpdateJobInput & Partial<Pick<JobRecord, "status" | "publishedAt">>): Promise<JobRecord | null>;
  list(filter?: { organizationId?: string; status?: JobStatus }): Promise<JobRecord[]>;
}

export interface ApplicationRepository {
  create(input: CreateApplicationInput): Promise<ApplicationRecord>;
  findById(id: string): Promise<ApplicationRecord | null>;
  findByIdempotencyKey(key: string, actorId: string): Promise<ApplicationRecord | null>;
  findActiveForJobAndApplicant(jobId: string, applicantProfileId: string): Promise<ApplicationRecord | null>;
  listForApplicant(applicantProfileId: string): Promise<ApplicationRecord[]>;
  listForJob(jobId: string): Promise<ApplicationRecord[]>;
  listForOrganization(organizationId: string): Promise<ApplicationRecord[]>;
  updateStatus(id: string, status: ApplicationStatus): Promise<ApplicationRecord | null>;
  addNote(note: PrivateNoteRecord): Promise<PrivateNoteRecord>;
  listNotes(applicationId: string): Promise<PrivateNoteRecord[]>;
}

export interface CvRepository {
  findById(id: string): Promise<CvRecord | null>;
  listForProfile(profileId: string): Promise<CvRecord[]>;
}

export interface NotificationRepository {
  create(input: Omit<NotificationRecord, "id" | "createdAt" | "readAt">): Promise<NotificationRecord>;
  listForUser(userId: string): Promise<NotificationRecord[]>;
  markRead(id: string, userId: string): Promise<NotificationRecord | null>;
}
