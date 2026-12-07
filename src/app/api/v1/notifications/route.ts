import { problemResponse } from "@/lib/api/problem";
import { getSession } from "@/lib/auth/session";
import { notificationService } from "@/lib/domains/notifications/service";

export async function GET() {
  try {
    const session = await getSession("seeker");
    const data = await notificationService.listForUser(session.userId);
    return Response.json({ data });
  } catch (error) {
    return problemResponse(error);
  }
}
