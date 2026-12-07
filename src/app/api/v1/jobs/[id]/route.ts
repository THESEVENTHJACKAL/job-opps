import { ApiError } from "@/lib/api/errors";
import { assertOrgScope } from "@/lib/auth/guards";
import { getSession } from "@/lib/auth/session";
import { problemResponse } from "@/lib/api/problem";
import { readJsonObject } from "@/lib/api/request";
import { jobService } from "@/lib/domains/jobs/service";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const job = await jobService.findById(id);
    if (!job) throw new ApiError(404, "NOT_FOUND", "Job not found.");

    if (job.status !== "ACTIVE") {
      assertOrgScope(await getSession("employer"), job.organizationId, "job:read");
    }
    return Response.json({ data: job });
  } catch (error) {
    return problemResponse(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const body = await readJsonObject(request);
    const updated = await jobService.update(await getSession("employer"), id, body);
    return Response.json({ data: updated });
  } catch (error) {
    return problemResponse(error);
  }
}
