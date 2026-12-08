import { afterEach, describe, expect, it, vi } from "vitest";
import { confirmationEmail } from "@/lib/email/confirmation-template";
import { getEmailConfig } from "@/lib/email/config";
import { sendEmail, type EmailMessage } from "@/lib/email/resend";

const message: EmailMessage = {
  to: "ada@example.com",
  subject: "Confirm your email",
  html: "<p>Confirm</p>",
  text: "Confirm",
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Resend email adapter", () => {
  it("reports no config when the API key is missing", async () => {
    vi.stubEnv("EMAIL_PROVIDER", "resend");
    vi.stubEnv("EMAIL_PROVIDER_API_KEY", "");
    vi.stubEnv("RESEND_API_KEY", "");

    const fetchMock = vi.fn();
    const result = await sendEmail(message, fetchMock as unknown as typeof fetch);

    expect(getEmailConfig()).toBeNull();
    expect(result).toEqual({ delivered: false, error: "EMAIL_NOT_CONFIGURED" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts the message to Resend with the configured sender", async () => {
    vi.stubEnv("EMAIL_PROVIDER", "resend");
    vi.stubEnv("EMAIL_PROVIDER_API_KEY", "re_test_key");
    vi.stubEnv("EMAIL_FROM", "Talent Opportunity <hello@example.com>");
    vi.stubEnv("EMAIL_REPLY_TO", "support@example.com");

    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ id: "email_123" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    const result = await sendEmail(message, fetchMock as unknown as typeof fetch);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;

    expect(result).toEqual({ delivered: true, id: "email_123" });
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers).toMatchObject({ Authorization: "Bearer re_test_key" });
    expect(body).toMatchObject({
      from: "Talent Opportunity <hello@example.com>",
      to: ["ada@example.com"],
      subject: "Confirm your email",
      reply_to: "support@example.com",
    });
  });

  it("flags a rejected sender so the app can roll back the account", async () => {
    vi.stubEnv("EMAIL_PROVIDER", "resend");
    vi.stubEnv("EMAIL_PROVIDER_API_KEY", "re_test_key");
    vi.stubEnv("EMAIL_FROM", "onboarding@resend.dev");

    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ message: "You can only send testing emails to your own email address." }), {
        status: 403,
      }),
    );
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const result = await sendEmail(message, fetchMock as unknown as typeof fetch);

    expect(result).toEqual({ delivered: false, error: "EMAIL_FROM_NOT_VERIFIED" });
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});

describe("confirmation email template", () => {
  it("escapes the recipient name and includes the confirmation link", () => {
    const email = confirmationEmail({
      name: "Ada<script>alert(1)</script>",
      confirmUrl: "https://example.com/auth/callback?token_hash=abc&type=signup",
    });

    expect(email.subject).toContain("Confirm your email");
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("Ada&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(email.html).toContain("https://example.com/auth/callback?token_hash=abc&amp;type=signup");
    expect(email.text).toContain("https://example.com/auth/callback?token_hash=abc&type=signup");
  });
});
