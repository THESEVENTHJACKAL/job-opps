import { ApiError } from "@/lib/api/errors";
import { problemResponse } from "@/lib/api/problem";
import { getSession } from "@/lib/auth/session";
import { can } from "@/lib/auth/rbac";
import { aiGateway } from "@/lib/domains/ai/gateway";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = await getSession("seeker");
    if (!can(session.role, "ai:use")) {
      throw new ApiError(403, "FORBIDDEN", "AI access is not enabled for this role.");
    }

    const body = (await request.json().catch(() => ({}))) as { prompt?: unknown };
    if (typeof body.prompt !== "string" || !body.prompt.trim()) {
      throw new ApiError(422, "VALIDATION_FAILED", "Prompt is required.", [
        { field: "prompt", code: "REQUIRED", message: "Enter a question or instruction." },
      ]);
    }

    const result = await aiGateway.generate({
      kind: "CHAT",
      prompt: body.prompt,
      userId: session.userId,
      role: session.role,
      contextRefs: [`conversation:${id}`],
    });

    return Response.json({ data: result }, { status: 201 });
  } catch (error) {
    return problemResponse(error);
  }
}
