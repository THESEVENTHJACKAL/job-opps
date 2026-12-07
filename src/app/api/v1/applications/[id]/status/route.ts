import { ApiError } from "@/lib/api/errors";
import { problemResponse } from "@/lib/api/problem";
import { readJsonObject } from "@/lib/api/request";
import { getSession } from "@/lib/auth/session";
import { applicationService } from "@/lib/domains/applications/service";
import { applicationStatusSchema } from "@/lib/validation/application";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await readJsonObject(request);
    const status = applicationStatusSchema.parse(body.status);
    if (status === "WITHDRAWN") {
      throw new ApiError(403, "FORBIDDEN", "Employers cannot withdraw an application on a seeker's behalf.");
    }
    const updated = await applicationService.transition(await getSession("employer"), id, status);
    return Response.json({ data: updated });
  } catch (error) {
    return problemResponse(error);
  }
}
