import { ApiError } from "@/lib/api/errors";
import { assertEmployerPermission, assertOrgScope, assertRole } from "@/lib/auth/guards";
import type { Session } from "@/lib/auth/session";
import { DEMO_EMPLOYER_ID } from "@/lib/demo/constants";
import { notificationService } from "@/lib/domains/notifications/service";
import { applicationRepository, cvRepository, jobRepository } from "@/lib/repositories/memory";
import { applicationSchema, privateNoteSchema } from "@/lib/validation/application";
import { canTransitionApplication, type ApplicationStatus } from "./status";
import type {
  ApplicationAnswerRecord,
  ApplicationListItem,
  ApplicationRecord,
} from "./types";

export interface SubmitApplicationInput {
  jobId: string;
  cvDocumentId: string;
  answers: ApplicationAnswerRecord[];
  source: "ORGANIC" | "RECOMMENDATION";
  idempotencyKey?: string;
}

async function withJobTitle(applications: ApplicationRecord[]): Promise<ApplicationListItem[]> {
  const jobs = await jobRepository.list();
  const titles = new Map(jobs.map((job) => [job.id, job.title]));
  return applications.map((application) => ({
    ...application,
    jobTitle: titles.get(application.jobId) ?? "Role no longer available",
  }));
}

async function updateAsApplicant(application: ApplicationRecord, to: ApplicationStatus) {
  if (!canTransitionApplication(application.status, to)) {
    throw new ApiError(409, "INVALID_TRANSITION", `Cannot move an application from ${application.status} to ${to}.`);
  }
  const updated = await applicationRepository.updateStatus(application.id, to);
  if (!updated) throw new ApiError(404, "NOT_FOUND", "Application not found.");
  return updated;
}

export const applicationService = {
  async submit(session: Session, input: SubmitApplicationInput): Promise<ApplicationRecord> {
    assertRole(session, "SEEKER");

    if (input.idempotencyKey) {
      const existing = await applicationRepository.findByIdempotencyKey(input.idempotencyKey, session.userId);
      if (existing) return existing;
    }

    const parsed = applicationSchema.parse({
      cvDocumentId: input.cvDocumentId,
      answers: input.answers,
      source: input.source,
    });

    const job = await jobRepository.findById(input.jobId);
    if (!job || job.status !== "ACTIVE") {
      throw new ApiError(409, "JOB_NOT_OPEN", "This job is not open for applications.");
    }
    if (job.closingAt && new Date(job.closingAt).getTime() < Date.now()) {
      throw new ApiError(409, "JOB_NOT_OPEN", "The application deadline has passed.");
    }

    const cv = await cvRepository.findById(parsed.cvDocumentId);
    if (!cv || cv.profileId !== session.userId) {
      throw new ApiError(403, "FORBIDDEN", "The selected CV does not belong to you.");
    }
    if (cv.scanStatus !== "CLEAN") {
      throw new ApiError(422, "CV_NOT_READY", "The selected CV is not ready for use.");
    }

    const duplicate = await applicationRepository.findActiveForJobAndApplicant(input.jobId, session.userId);
    if (duplicate) {
      throw new ApiError(409, "DUPLICATE_APPLICATION", "You already have an active application for this job.", [
        { field: "applicationId", code: "DUPLICATE", message: duplicate.id },
      ]);
    }

    const created = await applicationRepository.create({
      jobId: input.jobId,
      organizationId: job.organizationId,
      applicantProfileId: session.userId,
      cvDocumentId: parsed.cvDocumentId,
      answers: parsed.answers,
      source: parsed.source,
      idempotencyKey: input.idempotencyKey,
    });

    await notificationService.create(
      session.userId,
      "APPLICATION_STATUS",
      "Application submitted",
      `Your application for ${job.title} was received.`,
    );
    await notificationService.create(
      DEMO_EMPLOYER_ID,
      "NEW_APPLICATION",
      "New applicant",
      `A new application was submitted for ${job.title}.`,
    );

    return created;
  },

  async getForActor(session: Session, id: string): Promise<ApplicationRecord> {
    const application = await applicationRepository.findById(id);
    if (!application) throw new ApiError(404, "NOT_FOUND", "Application not found.");

    if (session.role === "SEEKER") {
      if (application.applicantProfileId !== session.userId) {
        throw new ApiError(404, "NOT_FOUND", "Application not found.");
      }
      return application;
    }

    assertOrgScope(session, application.organizationId, "applicant:read");
    return application;
  },

  async listForApplicant(session: Session): Promise<ApplicationListItem[]> {
    assertRole(session, "SEEKER");
    return withJobTitle(await applicationRepository.listForApplicant(session.userId));
  },

  async listForOrganization(session: Session): Promise<ApplicationListItem[]> {
    assertEmployerPermission(session, "applicant:read");
    if (!session.organizationId) return [];
    return withJobTitle(await applicationRepository.listForOrganization(session.organizationId));
  },

  async listForJob(session: Session, jobId: string): Promise<ApplicationListItem[]> {
    const job = await jobRepository.findById(jobId);
    if (!job) throw new ApiError(404, "NOT_FOUND", "Job not found.");
    assertOrgScope(session, job.organizationId, "applicant:read");
    return withJobTitle(await applicationRepository.listForJob(jobId));
  },

  async transition(session: Session, id: string, to: ApplicationStatus): Promise<ApplicationRecord> {
    const application = await applicationRepository.findById(id);
    if (!application) throw new ApiError(404, "NOT_FOUND", "Application not found.");
    assertOrgScope(session, application.organizationId, "application:transition");

    if (!canTransitionApplication(application.status, to)) {
      throw new ApiError(409, "INVALID_TRANSITION", `Cannot move an application from ${application.status} to ${to}.`);
    }

    const updated = await applicationRepository.updateStatus(id, to);
    if (!updated) throw new ApiError(404, "NOT_FOUND", "Application not found.");

    await notificationService.create(
      updated.applicantProfileId,
      "APPLICATION_STATUS",
      "Application update",
      `Your application status is now ${to.toLowerCase().replace(/_/g, " ")}.`,
    );
    return updated;
  },

  async withdraw(session: Session, id: string): Promise<ApplicationRecord> {
    const application = await applicationRepository.findById(id);
    if (!application) throw new ApiError(404, "NOT_FOUND", "Application not found.");
    assertRole(session, "SEEKER");
    if (application.applicantProfileId !== session.userId) {
      throw new ApiError(404, "NOT_FOUND", "Application not found.");
    }
    const updated = await updateAsApplicant(application, "WITHDRAWN");
    await notificationService.create(
      updated.applicantProfileId,
      "APPLICATION_STATUS",
      "Application withdrawn",
      `You withdrew your application for ${application.jobId}.`,
    );
    return updated;
  },

  async addPrivateNote(session: Session, id: string, body: string) {
    const application = await applicationRepository.findById(id);
    if (!application) throw new ApiError(404, "NOT_FOUND", "Application not found.");
    assertOrgScope(session, application.organizationId, "applicant:read");
    const parsed = privateNoteSchema.parse({ body });
    return applicationRepository.addNote({
      id: crypto.randomUUID(),
      applicationId: id,
      authorId: session.userId,
      body: parsed.body,
      createdAt: new Date().toISOString(),
    });
  },

  async listPrivateNotes(session: Session, id: string) {
    const application = await applicationRepository.findById(id);
    if (!application) throw new ApiError(404, "NOT_FOUND", "Application not found.");
    assertOrgScope(session, application.organizationId, "applicant:read");
    return applicationRepository.listNotes(id);
  },
};
