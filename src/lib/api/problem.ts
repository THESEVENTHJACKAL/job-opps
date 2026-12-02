import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ApiError, type FieldError } from "./errors";

export { ApiError, type FieldError } from "./errors";

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  correlationId?: string;
  errors?: FieldError[];
}

const titles: Record<number, string> = {
  400: "Bad request",
  401: "Unauthenticated",
  403: "Forbidden",
  404: "Not found",
  409: "Conflict",
  413: "Payload too large",
  422: "Validation failed",
  429: "Rate limited",
  500: "Internal error",
  502: "AI provider unavailable",
};

export function toProblem(error: unknown): ProblemDetails {
  if (error instanceof ApiError) {
    return {
      type: `about:blank#${error.code}`,
      title: titles[error.status] ?? "Error",
      status: error.status,
      detail: error.message,
      errors: error.fieldErrors,
    };
  }

  if (error instanceof ZodError) {
    return {
      type: "about:blank#VALIDATION_FAILED",
      title: "Validation failed",
      status: 422,
      detail: "One or more fields are invalid.",
      errors: error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        code: issue.code,
        message: issue.message,
      })),
    };
  }

  console.error("Unhandled API error", error);
  return {
    type: "about:blank#INTERNAL_ERROR",
    title: "Internal error",
    status: 500,
    detail: "An unexpected error occurred.",
    correlationId: crypto.randomUUID(),
  };
}

export function problemResponse(error: unknown) {
  const problem = toProblem(error);
  return NextResponse.json(problem, {
    status: problem.status,
    headers: {
      "content-type": "application/problem+json",
      ...(problem.status === 429 ? { "retry-after": "60" } : {}),
    },
  });
}
