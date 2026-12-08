export interface EmailConfig {
  apiKey: string;
  from: string;
  replyTo?: string;
}

const defaultFrom = "Talent Opportunity <onboarding@resend.dev>";

/**
 * Resend is the only provider wired up. `EMAIL_PROVIDER_API_KEY` is also read
 * so existing deployments that already set the generic variable keep working.
 */
export function getEmailConfig(): EmailConfig | null {
  const provider = (process.env.EMAIL_PROVIDER ?? "resend").trim().toLowerCase();
  if (provider && provider !== "resend") return null;

  const apiKey = (process.env.RESEND_API_KEY ?? process.env.EMAIL_PROVIDER_API_KEY ?? "").trim();
  if (!apiKey) return null;

  const from = process.env.EMAIL_FROM?.trim() || defaultFrom;
  const replyTo = process.env.EMAIL_REPLY_TO?.trim() || undefined;

  return { apiKey, from, replyTo };
}

export function isEmailConfigured() {
  return getEmailConfig() !== null;
}
