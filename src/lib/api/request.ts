import { ApiError } from "./errors";

export async function readJsonObject(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "INVALID_BODY", "A JSON object is required.");
  }
  return body as Record<string, unknown>;
}

export function readIdempotencyKey(request: Request) {
  const key = request.headers.get("idempotency-key")?.trim();
  if (!key) return undefined;
  if (!/^[A-Za-z0-9._:-]{1,200}$/.test(key)) {
    throw new ApiError(400, "INVALID_IDEMPOTENCY_KEY", "Idempotency-Key must be 1–200 safe characters.");
  }
  return key;
}

export function readWorkspace(request: Request) {
  const workspace = new URL(request.url).searchParams.get("workspace");
  return workspace === "employer" ? "employer" : "seeker";
}
