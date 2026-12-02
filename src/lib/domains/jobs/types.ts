import type { JobDraftInput, JobPatchInput } from "@/lib/validation/job";
import type { JobStatus } from "./status";

export type CreateJobInput = JobDraftInput & { organizationId: string };
export type UpdateJobInput = JobPatchInput;

export interface JobRecord {
  id: string;
  organizationId: string;
  title: string;
  description: string;
  responsibilities: string;
  employmentType: JobDraftInput["employmentType"];
  workArrangement: JobDraftInput["workArrangement"];
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryDisclosed: boolean;
  currency: string;
  minYearsExperience: number;
  requiredSkills: string[];
  preferredSkills: string[];
  roles: string[];
  closingAt?: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export function toMatchInput(job: JobRecord) {
  return {
    id: job.id,
    title: job.title,
    requiredSkills: job.requiredSkills,
    preferredSkills: job.preferredSkills,
    minYearsExperience: job.minYearsExperience,
    roles: job.roles.length ? job.roles : [job.title],
    location: job.location,
    workArrangement: job.workArrangement,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    currency: job.currency,
  };
}
