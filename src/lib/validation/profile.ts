import { z } from "zod";

export const profileSchema = z.object({
  headline: z.string().min(5, "Add a professional headline.").max(120),
  summary: z.string().min(40, "Write a short summary of your experience."),
  location: z.string().min(2),
  desiredRoles: z.array(z.string().min(1)).min(1, "Add at least one desired role."),
  workArrangements: z.array(z.enum(["ON_SITE", "HYBRID", "REMOTE"])).min(1),
  skills: z
    .array(
      z.object({
        name: z.string().min(1),
        years: z.number().min(0).max(60).optional(),
      }),
    )
    .min(1, "Add at least one skill."),
  salaryMin: z.number().int().nonnegative().optional(),
  salaryMax: z.number().int().nonnegative().optional(),
  openToRelocation: z.boolean().default(false),
});

export type ProfileInput = z.infer<typeof profileSchema>;
