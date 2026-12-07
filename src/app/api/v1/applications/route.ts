import { ApiError } from "@/lib/api/errors";
import { problemResponse } from "@/lib/api/problem";
import { readIdempotencyKey, readJsonObject, readWorkspace } from "@/lib/api/request";
import { getSession } from "@/lib/auth/session";
import { applicationService } from "@/lib/domains/applications/service";
import type { ApplicationAnswerRecord } from "@/lib/domains/applications/types";

export async function GET(request: Request) {
  try {
    const workspace = readWorkspace(request);
    const session = await getSession(workspace);
    const data =
      workspace === "employer"
        ? await applicationService.listForOrganization(session)
        : await applicationService.listForApplicant(session);
    return Response.json({ data, meta: { workspace } });
  } catch (error) {
    return problemResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession("seeker");
    const body = await readJsonObject(request);
    const jobId = typeof body.jobId === "string" ? body.jobId.trim() : "";
    const cvDocumentId = typeof body.cvDocumentId === "string" ? body.cvDocumentId.trim() : "";
    if (!jobId || !cvDocumentId) {
      throw new ApiError(422, "VALIDATION_FAILED", "jobId and cvDocumentId are required.", [
        ...(!jobId ? [{ field: "jobId", code: "REQUIRED", message: "Select a job." }] : []),
        ...(!cvDocumentId ? [{ field: "cvDocumentId", code: "REQUIRED", message: "Select a CV." }] : []),
      ]);
    }

    const answers = Array.isArray(body.answers) ? (body.answers as ApplicationAnswerRecord[]) : [];
    const created = await applicationService.submit(session, {
      jobId,
      cvDocumentId,
      answers,
      source: body.source === "RECOMMENDATION" ? "RECOMMENDATION" : "ORGANIC",
      idempotencyKey: readIdempotencyKey(request),
    });
    return Response.json({ data: created }, { status: 201 });
  } catch (error) {
    return problemResponse(error);
  }
}
