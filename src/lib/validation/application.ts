import { z } from "zod";

export const applicationStatusSchema = z.enum([
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW",
  "OFFER",
  "HIRED",
  "REJECTED",
  "WITHDRAWN",
]);

export const applicationSchema = z.object({
  cvDocumentId: z.string().uuid("Select a CV."),
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        answer: z.string().min(1).max(2000),
      }),
    )
    .default([]),
  source: z.enum(["ORGANIC", "RECOMMENDATION"]).default("ORGANIC"),
});

export const privateNoteSchema = z.object({
  body: z.string().min(1, "Note cannot be empty.").max(4000),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;
