import { ApiError } from "@/lib/api/errors";
import { DEMO_CV_ID, DEMO_ORG_ID, DEMO_SEEKER_ID } from "@/lib/demo/constants";
import { applicantsMock, mockJobs } from "@/lib/mock/data";
import type { JobRecord, CreateJobInput, UpdateJobInput } from "@/lib/domains/jobs/types";
import type { JobStatus } from "@/lib/domains/jobs/status";
import type {
  ApplicationRecord,
  CreateApplicationInput,
  PrivateNoteRecord,
} from "@/lib/domains/applications/types";
import type { ApplicationStatus } from "@/lib/domains/applications/status";
import type {
  ApplicationRepository,
  CvRecord,
  CvRepository,
  JobRepository,
  NotificationRecord,
  NotificationRepository,
} from "./types";

/**
 * Module-scoped in-memory persistence for the local scaffold.
 * Single-process only; replace with the Postgres adapters before a multi-instance deployment.
 */
const jobs = new Map<string, JobRecord>();
const applications = new Map<string, ApplicationRecord>();
const idempotencyKeys = new Map<string, string>();
const cvs = new Map<string, CvRecord>();
const notes: PrivateNoteRecord[] = [];
const notifications: NotificationRecord[] = [];

for (const job of mockJobs) {
  jobs.set(job.id, {
    id: job.id,
    organizationId: DEMO_ORG_ID,
    title: job.title,
    description: `${job.title} at ${job.organization}. Define the role, its outcomes, and how success is measured.`,
    responsibilities: "Deliver high-quality work, collaborate with the team, and communicate progress clearly.",
    employmentType: job.employmentType as JobRecord["employmentType"],
    workArrangement: job.workArrangement as JobRecord["workArrangement"],
    location: job.location,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salaryDisclosed: true,
    currency: job.currency ?? "NGN",
    minYearsExperience: job.minYearsExperience,
    requiredSkills: job.requiredSkills,
    preferredSkills: job.preferredSkills,
    roles: job.roles,
    closingAt: job.closingAt,
    status: "ACTIVE",
    createdAt: job.postedAt,
    updatedAt: job.postedAt,
    publishedAt: job.postedAt,
  });
}

applicantsMock.forEach((applicant, index) => {
  const job = mockJobs.find((item) => item.title === applicant.role) ?? mockJobs[0];
  const id = `app-${index + 1}`;
  applications.set(id, {
    id,
    jobId: job.id,
    organizationId: DEMO_ORG_ID,
    applicantProfileId: applicant.name === "Ada Okafor" ? DEMO_SEEKER_ID : `profile-${index + 2}`,
    cvDocumentId: DEMO_CV_ID,
    answers: [],
    source: "ORGANIC",
    status: applicant.status,
    submittedAt: applicant.appliedAt,
    updatedAt: applicant.appliedAt,
  });
});

cvs.set(DEMO_CV_ID, {
  id: DEMO_CV_ID,
  profileId: DEMO_SEEKER_ID,
  fileName: "ada-okafor-cv.pdf",
  scanStatus: "CLEAN",
});

notifications.push(
  {
    id: "notif-1",
    userId: DEMO_SEEKER_ID,
    type: "APPLICATION_STATUS",
    title: "Application update",
    body: "Your application for Senior Frontend Engineer is under review.",
    createdAt: "2026-12-01T08:00:00Z",
  },
  {
    id: "notif-2",
    userId: "00000000-0000-4000-8000-000000000002",
    type: "NEW_APPLICATION",
    title: "New applicant",
    body: "A new application was submitted for Senior Frontend Engineer.",
    createdAt: "2026-12-01T07:45:00Z",
  },
);

export const jobRepository: JobRepository = {
  async create(input: CreateJobInput) {
    const now = new Date().toISOString();
    const record: JobRecord = {
      ...input,
      id: crypto.randomUUID(),
      status: "DRAFT",
      createdAt: now,
      updatedAt: now,
    };
    jobs.set(record.id, record);
    return record;
  },

  async findById(id) {
    return jobs.get(id) ?? null;
  },

  async update(id, patch: UpdateJobInput & Partial<Pick<JobRecord, "status" | "publishedAt">>) {
    const current = jobs.get(id);
    if (!current) return null;
    const updated: JobRecord = { ...current, ...patch, id: current.id, updatedAt: new Date().toISOString() };
    jobs.set(id, updated);
    return updated;
  },

  async list(filter?: { organizationId?: string; status?: JobStatus }) {
    return [...jobs.values()].filter(
      (job) =>
        (!filter?.organizationId || job.organizationId === filter.organizationId) &&
        (!filter?.status || job.status === filter.status),
    );
  },
};

export const applicationRepository: ApplicationRepository = {
  async create(input: CreateApplicationInput) {
    const now = new Date().toISOString();
    const record: ApplicationRecord = {
      ...input,
      id: crypto.randomUUID(),
      status: "SUBMITTED",
      submittedAt: now,
      updatedAt: now,
    };
    applications.set(record.id, record);
    if (input.idempotencyKey) {
      idempotencyKeys.set(`${input.applicantProfileId}:${input.idempotencyKey}`, record.id);
    }
    return record;
  },

  async findById(id) {
    return applications.get(id) ?? null;
  },

  async findByIdempotencyKey(key, actorId) {
    const id = idempotencyKeys.get(`${actorId}:${key}`);
    return id ? applications.get(id) ?? null : null;
  },

  async findActiveForJobAndApplicant(jobId, applicantProfileId) {
    return (
      [...applications.values()].find(
        (application) =>
          application.jobId === jobId &&
          application.applicantProfileId === applicantProfileId &&
          !["WITHDRAWN", "REJECTED"].includes(application.status),
      ) ?? null
    );
  },

  async listForApplicant(applicantProfileId) {
    return [...applications.values()].filter((application) => application.applicantProfileId === applicantProfileId);
  },

  async listForJob(jobId) {
    return [...applications.values()].filter((application) => application.jobId === jobId);
  },

  async listForOrganization(organizationId) {
    return [...applications.values()].filter((application) => application.organizationId === organizationId);
  },

  async updateStatus(id, status: ApplicationStatus) {
    const current = applications.get(id);
    if (!current) return null;
    const updated: ApplicationRecord = { ...current, status, updatedAt: new Date().toISOString() };
    applications.set(id, updated);
    return updated;
  },

  async addNote(note) {
    notes.push(note);
    return note;
  },

  async listNotes(applicationId) {
    return notes.filter((note) => note.applicationId === applicationId);
  },
};

export const cvRepository: CvRepository = {
  async findById(id) {
    return cvs.get(id) ?? null;
  },
  async listForProfile(profileId) {
    return [...cvs.values()].filter((cv) => cv.profileId === profileId);
  },
};

export const notificationRepository: NotificationRepository = {
  async create(input) {
    const record: NotificationRecord = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    notifications.unshift(record);
    return record;
  },
  async listForUser(userId) {
    return notifications.filter((notification) => notification.userId === userId);
  },
  async markRead(id, userId) {
    const notification = notifications.find((item) => item.id === id && item.userId === userId);
    if (!notification) return null;
    notification.readAt = new Date().toISOString();
    return notification;
  },
};

export function resetMemoryStoreForTests() {
  jobs.clear();
  applications.clear();
  idempotencyKeys.clear();
  cvs.clear();
  notes.length = 0;
  notifications.length = 0;
}

/**
 * Gives a newly registered seeker a usable, pre-scanned CV so the demo apply
 * flow works before real upload/storage is connected. Idempotent per profile.
 */
export function ensureCvForProfile(profileId: string): CvRecord {
  const existing = [...cvs.values()].find((cv) => cv.profileId === profileId);
  if (existing) return existing;

  const record: CvRecord = {
    id: crypto.randomUUID(),
    profileId,
    fileName: "demo-cv.pdf",
    scanStatus: "CLEAN",
  };
  cvs.set(record.id, record);
  return record;
}

export function seedCvForTests(profileId: string, id = crypto.randomUUID()) {
  const record: CvRecord = {
    id,
    profileId,
    fileName: "test-cv.pdf",
    scanStatus: "CLEAN",
  };
  cvs.set(id, record);
  return record;
}

export function assertMemoryJob(job: JobRecord | null) {
  if (!job) throw new ApiError(404, "NOT_FOUND", "Job not found.");
  return job;
}
