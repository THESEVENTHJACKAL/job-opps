export const config = {
  appName: "Talent Opportunity Platform",
  version: "0.1.0",
  ai: {
    provider: (process.env.AI_PROVIDER ?? (process.env.GEMINI_API_KEY ? "gemini" : "stub")) as "gemini" | "stub",
    apiKey: process.env.GEMINI_API_KEY ?? "",
    model: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
    dailyQuota: {
      SEEKER: Number(process.env.AI_DAILY_QUOTA_SEEKER ?? 50),
      EMPLOYER: Number(process.env.AI_DAILY_QUOTA_EMPLOYER ?? 100),
      ADMIN: 0,
    },
    monthlyBudgetUsd: Number(process.env.AI_MONTHLY_BUDGET_USD ?? 200),
  },
  storage: {
    bucket: process.env.STORAGE_BUCKET_PRIVATE ?? "jobopps-private",
    signedUrlTtlSeconds: Number(process.env.STORAGE_SIGNED_URL_TTL_SECONDS ?? 600),
  },
} as const;
