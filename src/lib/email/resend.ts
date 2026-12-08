import { getEmailConfig } from "./config";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export type EmailDelivery =
  | { delivered: true; id: string }
  | { delivered: false; error: "EMAIL_NOT_CONFIGURED" | "EMAIL_FROM_NOT_VERIFIED" | "EMAIL_PROVIDER_ERROR" };

const endpoint = "https://api.resend.com/emails";

/**
 * Sends one transactional email through Resend's REST API.
 *
 * Returns a result instead of throwing so the signup flow can clean up a
 * half-created account and show the person a useful message.
 */
export async function sendEmail(
  message: EmailMessage,
  fetchImpl: typeof fetch = fetch,
): Promise<EmailDelivery> {
  const config = getEmailConfig();
  if (!config) return { delivered: false, error: "EMAIL_NOT_CONFIGURED" };

  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: config.from,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        ...(config.replyTo ? { reply_to: config.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("Resend rejected the confirmation email", response.status, detail);
      return {
        delivered: false,
        error: response.status === 401 || response.status === 403 ? "EMAIL_FROM_NOT_VERIFIED" : "EMAIL_PROVIDER_ERROR",
      };
    }

    const payload = (await response.json().catch(() => ({}))) as { id?: string };
    return { delivered: true, id: payload.id ?? "" };
  } catch (error) {
    console.error("Resend request failed", error);
    return { delivered: false, error: "EMAIL_PROVIDER_ERROR" };
  }
}
