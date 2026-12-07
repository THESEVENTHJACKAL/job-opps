import { getSession, isDevSessionStub } from "@/lib/auth/session";

export async function GET() {
  return Response.json({
    data: await getSession("seeker"),
    devSessionStub: isDevSessionStub(),
  });
}
