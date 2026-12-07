import { problemResponse } from "@/lib/api/problem";
import { getSession } from "@/lib/auth/session";
import { applicationService } from "@/lib/domains/applications/service";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const updated = await applicationService.withdraw(await getSession("seeker"), id);
    return Response.json({ data: updated });
  } catch (error) {
    return problemResponse(error);
  }
}
