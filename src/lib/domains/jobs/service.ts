import { ApiError } from "@/lib/api/errors";
import { assertEmployerPermission, assertOrgScope } from "@/lib/auth/guards";
import type { Session } from "@/lib/auth/session";
import { getOrganization } from "@/lib/domains/organizations/registry";
import { jobRepository } from "@/lib/repositories/memory";
import { jobDraftSchema, jobPatchSchema } from "@/lib/validation/job";
import { canTransitionJob, type JobStatus } from "./status";
import type { CreateJobInput, JobRecord } from "./types";

const editableStatuses: JobStatus[] = ["DRAFT", "PENDING_REVIEW", "PAUSED"];

export const jobService = {
  async create(session: Session, input: CreateJobInput): Promise<JobRecord> {
    assertEmployerPermission(session, "job:write");
    if (!session.organizationId) {
      throw new ApiError(403, "FORBIDDEN", "Employer is not a member of an organization.");
    }

    const { organizationId: _ignored, ...draft } = input;
    const parsed = jobDraftSchema.parse(draft);
    return jobRepository.create({ ...parsed, organizationId: session.organizationId });
  },

  async findById(id: string) {
    return jobRepository.findById(id);
  },

  async listPublic() {
    return jobRepository.list({ status: "ACTIVE" });
  },

  async listForEmployer(session: Session) {
    assertEmployerPermission(session, "job:read");
    if (!session.organizationId) return [];
    return jobRepository.list({ organizationId: session.organizationId });
  },

  async update(session: Session, id: string, patch: unknown): Promise<JobRecord> {
    const job = await jobRepository.findById(id);
    if (!job) throw new ApiError(404, "NOT_FOUND", "Job not found.");
    assertOrgScope(session, job.organizationId, "job:write");

    if (!editableStatuses.includes(job.status)) {
      throw new ApiError(409, "JOB_NOT_EDITABLE", `A ${job.status} job cannot be edited.`);
    }

    const parsed = jobPatchSchema.parse(patch);
    if (parsed.salaryMin != null && parsed.salaryMax != null && parsed.salaryMin > parsed.salaryMax) {
      throw new ApiError(422, "VALIDATION_FAILED", "Minimum salary must not exceed maximum salary.", [
        { field: "salaryMax", code: "INVALID_RANGE", message: "Minimum salary must not exceed maximum salary." },
      ]);
    }

    const updated = await jobRepository.update(id, parsed);
    if (!updated) throw new ApiError(404, "NOT_FOUND", "Job not found.");
    return updated;
  },

  async publish(session: Session, id: string): Promise<JobRecord> {
    const job = await jobRepository.findById(id);
    if (!job) throw new ApiError(404, "NOT_FOUND", "Job not found.");
    assertOrgScope(session, job.organizationId, "job:publish");

    const organization = getOrganization(job.organizationId);
    const target: JobStatus = organization.verificationStatus === "VERIFIED" ? "ACTIVE" : "PENDING_REVIEW";
    if (!canTransitionJob(job.status, target)) {
      throw new ApiError(409, "INVALID_TRANSITION", `Cannot publish a ${job.status} job.`);
    }

    const updated = await jobRepository.update(id, {
      status: target,
      publishedAt: target === "ACTIVE" ? new Date().toISOString() : undefined,
    });
    if (!updated) throw new ApiError(404, "NOT_FOUND", "Job not found.");
    return updated;
  },

  async pause(session: Session, id: string): Promise<JobRecord> {
    const job = await jobRepository.findById(id);
    if (!job) throw new ApiError(404, "NOT_FOUND", "Job not found.");
    assertOrgScope(session, job.organizationId, "job:write");
    if (!canTransitionJob(job.status, "PAUSED")) {
      throw new ApiError(409, "INVALID_TRANSITION", `Cannot pause a ${job.status} job.`);
    }
    const updated = await jobRepository.update(id, { status: "PAUSED" });
    if (!updated) throw new ApiError(404, "NOT_FOUND", "Job not found.");
    return updated;
  },

  async close(session: Session, id: string): Promise<JobRecord> {
    const job = await jobRepository.findById(id);
    if (!job) throw new ApiError(404, "NOT_FOUND", "Job not found.");
    assertOrgScope(session, job.organizationId, "job:write");
    if (!canTransitionJob(job.status, "CLOSED")) {
      throw new ApiError(409, "INVALID_TRANSITION", `Cannot close a ${job.status} job.`);
    }
    const updated = await jobRepository.update(id, { status: "CLOSED" });
    if (!updated) throw new ApiError(404, "NOT_FOUND", "Job not found.");
    return updated;
  },
};
