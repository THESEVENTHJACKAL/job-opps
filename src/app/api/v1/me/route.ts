import { getSession, isDevSessionStub } from "@/lib/auth/session";

export function GET() {
  return Response.json({
    data: getSession("seeker"),
    devSessionStub: isDevSessionStub(),
  });
}
