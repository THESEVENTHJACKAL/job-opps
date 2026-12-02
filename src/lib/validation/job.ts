import { z } from "zod";

const requiredSkills = z.array(z.string().min(1)).min(1, "Add at least one required skill.");

export const jobDraftBaseSchema = z.object({
  title: z.string().min(5, "Enter a descriptive role title.").max(120),
  description: z.string().min(20, "Add a longer description of the role."),
  responsibilities: z.string().default(""),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "TEMPORARY", "FREELANCE"]),
  workArrangement: z.enum(["ON_SITE", "HYBRID", "REMOTE"]),
  location: z.string().min(2, "Enter a location or write 'Remote'."),
  salaryMin: z.number().int().nonnegative().optional(),
  salaryMax: z.number().int().nonnegative().optional(),
  salaryDisclosed: z.boolean().default(false),
  currency: z.string().length(3).default("NGN"),
  minYearsExperience: z.number().int().nonnegative().default(0),
  requiredSkills,
  preferredSkills: z.array(z.string().min(1)).default([]),
  roles: z.array(z.string().min(1)).default([]),
  closingAt: z.string().datetime().optional(),
});

/**
 * Partial updates must not reapply create-time defaults to fields the caller
 * did not send, so this schema has no `.default()` wrappers.
 */
export const jobPatchSchema = z.object({
  title: z.string().min(5, "Enter a descriptive role title.").max(120).optional(),
  description: z.string().min(20, "Add a longer description of the role.").optional(),
  responsibilities: z.string().optional(),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "TEMPORARY", "FREELANCE"]).optional(),
  workArrangement: z.enum(["ON_SITE", "HYBRID", "REMOTE"]).optional(),
  location: z.string().min(2, "Enter a location or write 'Remote'.").optional(),
  salaryMin: z.number().int().nonnegative().optional(),
  salaryMax: z.number().int().nonnegative().optional(),
  salaryDisclosed: z.boolean().optional(),
  currency: z.string().length(3).optional(),
  minYearsExperience: z.number().int().nonnegative().optional(),
  requiredSkills: requiredSkills.optional(),
  preferredSkills: z.array(z.string().min(1)).optional(),
  roles: z.array(z.string().min(1)).optional(),
  closingAt: z.string().datetime().optional(),
});

export const jobDraftSchema = jobDraftBaseSchema.refine(
  (data) => data.salaryMin == null || data.salaryMax == null || data.salaryMin <= data.salaryMax,
  {
    message: "Minimum salary must not exceed maximum salary.",
    path: ["salaryMax"],
  },
);

export type JobDraftInput = z.infer<typeof jobDraftSchema>;
export type JobPatchInput = z.infer<typeof jobPatchSchema>;
