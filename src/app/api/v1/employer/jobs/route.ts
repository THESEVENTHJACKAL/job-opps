import { problemResponse } from "@/lib/api/problem";
import { getSession } from "@/lib/auth/session";
import { jobService } from "@/lib/domains/jobs/service";

export async function GET() {
  try {
    const data = await jobService.listForEmployer(await getSession("employer"));
    return Response.json({ data, meta: { total: data.length } });
  } catch (error) {
    return problemResponse(error);
  }
}
