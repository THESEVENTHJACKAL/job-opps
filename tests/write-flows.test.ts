import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { getSession, type Session } from "@/lib/auth/session";
import { DEMO_CV_ID, DEMO_ORG_ID, DEMO_SEEKER_ID } from "@/lib/demo/constants";
import {
  applicationService,
  type SubmitApplicationInput,
} from "@/lib/domains/applications/service";
import { jobService } from "@/lib/domains/jobs/service";
import type { CreateJobInput } from "@/lib/domains/jobs/types";
import { resetMemoryStoreForTests, seedCvForTests } from "@/lib/repositories/memory";

let employer: Session;
let seeker: Session;

beforeAll(async () => {
  employer = await getSession("employer");
  seeker = await getSession("seeker");
});

function draft(): CreateJobInput {
  return {
    organizationId: DEMO_ORG_ID,
    title: "Graduate Data Analyst",
    description: "Analyse product data and present clear findings to the team each week.",
    responsibilities: "Prepare reports, define metrics, and document data sources.",
    employmentType: "CONTRACT",
    workArrangement: "REMOTE",
    location: "Remote",
    salaryMin: 600_000_000,
    salaryMax: 900_000_000,
    salaryDisclosed: true,
    currency: "NGN",
    minYearsExperience: 1,
    requiredSkills: ["SQL", "Excel"],
    preferredSkills: ["Power BI"],
    roles: ["Data Analyst"],
    closingAt: new Date(Date.now() + 86_400_000).toISOString(),
  };
}

function applicationInput(jobId: string, idempotencyKey?: string): SubmitApplicationInput {
  return {
    jobId,
    cvDocumentId: DEMO_CV_ID,
    answers: [],
    source: "ORGANIC",
    idempotencyKey,
  };
}

async function openJob() {
  const created = await jobService.create(employer, draft());
  return jobService.publish(employer, created.id);
}

beforeEach(() => {
  resetMemoryStoreForTests();
  seedCvForTests(DEMO_SEEKER_ID, DEMO_CV_ID);
});

describe("job and application write flows", () => {
  it("creates, publishes, and accepts an idempotent application", async () => {
    const job = await openJob();
    expect(job.status).toBe("ACTIVE");
    expect(job.publishedAt).toBeTruthy();

    const first = await applicationService.submit(seeker, applicationInput(job.id, "idem-1"));
    expect(first.status).toBe("SUBMITTED");
    expect(first.organizationId).toBe(DEMO_ORG_ID);

    const replay = await applicationService.submit(seeker, applicationInput(job.id, "idem-1"));
    expect(replay.id).toBe(first.id);

    await expect(applicationService.submit(seeker, applicationInput(job.id))).rejects.toMatchObject({
      status: 409,
      code: "DUPLICATE_APPLICATION",
    });
  });

  it("does not overwrite untouched fields on partial job updates", async () => {
    const created = await jobService.create(employer, draft());
    const updated = await jobService.update(employer, created.id, { title: "Data Analyst, Graduate" });

    expect(updated.title).toBe("Data Analyst, Graduate");
    expect(updated.minYearsExperience).toBe(1);
    expect(updated.salaryDisclosed).toBe(true);
    expect(updated.preferredSkills).toEqual(["Power BI"]);
    expect(updated.currency).toBe("NGN");
  });

  it("rejects wrong roles and cross-organization access", async () => {
    const job = await openJob();

    await expect(jobService.create(seeker, draft())).rejects.toMatchObject({ status: 403 });
    await expect(applicationService.submit(employer, applicationInput(job.id))).rejects.toMatchObject({ status: 403 });

    const otherOrg = { ...employer, organizationId: "00000000-0000-4000-8000-000000000999" };
    await expect(jobService.update(otherOrg, job.id, { title: "Stolen role title" })).rejects.toMatchObject({
      status: 404,
      code: "NOT_FOUND",
    });
    await expect(applicationService.listForJob(otherOrg, job.id)).rejects.toMatchObject({ status: 404 });
  });

  it("enforces application transitions and keeps private notes away from seekers", async () => {
    const job = await openJob();
    const application = await applicationService.submit(seeker, applicationInput(job.id));

    await expect(applicationService.transition(employer, application.id, "HIRED")).rejects.toMatchObject({
      code: "INVALID_TRANSITION",
    });

    const moved = await applicationService.transition(employer, application.id, "UNDER_REVIEW");
    expect(moved.status).toBe("UNDER_REVIEW");

    await expect(applicationService.listPrivateNotes(seeker, application.id)).rejects.toMatchObject({ status: 403 });
    const note = await applicationService.addPrivateNote(employer, application.id, "Strong SQL evidence.");
    expect(note.authorId).toBe(employer.userId);
    expect(note.body).toBe("Strong SQL evidence.");

    const otherSeeker = { ...seeker, userId: "00000000-0000-4000-8000-000000000099" };
    await expect(applicationService.getForActor(otherSeeker, application.id)).rejects.toMatchObject({ status: 404 });
  });

  it("scopes idempotency keys to the submitting applicant", async () => {
    const job = await openJob();
    const first = await applicationService.submit(seeker, applicationInput(job.id, "shared-key"));

    const otherSeeker = { ...seeker, userId: "00000000-0000-4000-8000-000000000099" };
    const result = await applicationService
      .submit(otherSeeker, applicationInput(job.id, "shared-key"))
      .catch((error: unknown) => error);

    expect(result).not.toMatchObject({ id: first.id });
    expect(result).toMatchObject({ status: 403 });
  });

  it("reports invalid drafts as validation errors", async () => {
    await expect(jobService.create(employer, { ...draft(), title: "bad" })).rejects.toMatchObject({
      name: "ZodError",
      issues: expect.any(Array),
    });
  });
});
