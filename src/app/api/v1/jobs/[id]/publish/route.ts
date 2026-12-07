import { problemResponse } from "@/lib/api/problem";
import { getSession } from "@/lib/auth/session";
import { jobService } from "@/lib/domains/jobs/service";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const updated = await jobService.publish(await getSession("employer"), id);
    return Response.json({ data: updated });
  } catch (error) {
    return problemResponse(error);
  }
}
