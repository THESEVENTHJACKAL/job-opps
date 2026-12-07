import { ApiError } from "@/lib/api/errors";
import { problemResponse } from "@/lib/api/problem";
import { can } from "@/lib/auth/rbac";
import { getSession } from "@/lib/auth/session";
import { jobService } from "@/lib/domains/jobs/service";
import { toMatchInput } from "@/lib/domains/jobs/types";
import { defaultMatchConfig, scoreMatch } from "@/lib/domains/matching/scorer";
import { seekerProfileMock } from "@/lib/mock/data";

export async function GET() {
  try {
    const session = await getSession("seeker");
    if (!can(session.role, "job:read")) {
      throw new ApiError(403, "FORBIDDEN", "Job discovery is not enabled for this role.");
    }

    const jobs = await jobService.listPublic();
    const data = jobs
      .map((job) => scoreMatch(toMatchInput(job), seekerProfileMock, defaultMatchConfig))
      .sort((a, b) => b.score - a.score);

    return Response.json({
      data,
      meta: { configVersion: defaultMatchConfig.version, advisoryOnly: true, total: data.length },
    });
  } catch (error) {
    return problemResponse(error);
  }
}
