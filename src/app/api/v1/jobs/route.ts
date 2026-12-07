import { paginate } from "@/lib/api/pagination";
import { problemResponse } from "@/lib/api/problem";
import { readJsonObject } from "@/lib/api/request";
import { getSession } from "@/lib/auth/session";
import { jobService } from "@/lib/domains/jobs/service";
import type { CreateJobInput } from "@/lib/domains/jobs/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get("q")?.trim().toLowerCase();
    const arrangement = searchParams.get("workArrangement");
    const employmentType = searchParams.get("employmentType");
    const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 20), 1), 50);

    let items = await jobService.listPublic();
    if (keyword) {
      items = items.filter((job) =>
        [job.title, job.description, ...job.requiredSkills, ...job.preferredSkills, ...job.roles]
          .join(" ")
          .toLowerCase()
          .includes(keyword),
      );
    }
    if (arrangement) items = items.filter((job) => job.workArrangement === arrangement);
    if (employmentType) items = items.filter((job) => job.employmentType === employmentType);

    const page = paginate(items, limit, searchParams.get("cursor"));
    return Response.json({
      data: page.items,
      nextCursor: page.nextCursor,
      meta: { total: items.length },
    });
  } catch (error) {
    return problemResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession("employer");
    const body = await readJsonObject(request);
    const created = await jobService.create(session, body as unknown as CreateJobInput);
    return Response.json({ data: created }, { status: 201 });
  } catch (error) {
    return problemResponse(error);
  }
}
