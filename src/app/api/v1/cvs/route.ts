import { problemResponse } from "@/lib/api/problem";
import { getSession } from "@/lib/auth/session";
import { cvRepository } from "@/lib/repositories/memory";

export async function GET() {
  try {
    const session = await getSession("seeker");
    const data = await cvRepository.listForProfile(session.userId);
    return Response.json({ data });
  } catch (error) {
    return problemResponse(error);
  }
}
