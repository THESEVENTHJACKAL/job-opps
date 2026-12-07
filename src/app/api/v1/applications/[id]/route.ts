import { problemResponse } from "@/lib/api/problem";
import { readWorkspace } from "@/lib/api/request";
import { getSession } from "@/lib/auth/session";
import { applicationService } from "@/lib/domains/applications/service";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await applicationService.getForActor(await getSession(readWorkspace(request)), id);
    return Response.json({ data });
  } catch (error) {
    return problemResponse(error);
  }
}
