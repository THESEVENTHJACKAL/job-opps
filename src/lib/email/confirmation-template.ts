interface ConfirmationEmailInput {
  name: string;
  confirmUrl: string;
  expiresInHours?: number;
}

interface ConfirmationEmail {
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Transactional confirmation email for the app. The link goes to our own
 * `/auth/callback` so the verification happens server-side and does not depend
 * on Supabase's Site URL or redirect allowlist configuration.
 */
export function confirmationEmail({ name, confirmUrl, expiresInHours = 24 }: ConfirmationEmailInput): ConfirmationEmail {
  const firstName = name.trim().split(/\s+/)[0] || "there";
  const safeName = escapeHtml(firstName);
  const safeUrl = escapeHtml(confirmUrl);

  const text = [
    `Hi ${firstName},`,
    "",
    "Confirm your email address to finish creating your Talent Opportunity account:",
    "",
    confirmUrl,
    "",
    `This link expires in ${expiresInHours} hours and can only be used once.`,
    "If you did not create this account, ignore this email and nothing will change.",
    "",
    "— Talent Opportunity",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f8f1e7;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Confirm your email to finish creating your account.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f1e7;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e8d8c5;border-radius:12px;overflow:hidden;font-family:'Public Sans',Helvetica,Arial,sans-serif;color:#513025;">
            <tr>
              <td style="padding:24px 28px;border-bottom:1px solid #e8d8c5;">
                <span style="font-size:13px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#9a5c2f;">Talent Opportunity</span>
              </td>
            </tr>
            <tr>
              <td style="padding:32px 28px 8px;">
                <h1 style="margin:0;font-size:26px;line-height:1.25;font-weight:700;color:#321c16;">Confirm your email address</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 28px 0;">
                <p style="margin:0;font-size:16px;line-height:1.6;color:#513025;">Hi ${safeName},</p>
                <p style="margin:12px 0 0;font-size:16px;line-height:1.6;color:#513025;">
                  One click and your account is ready. Confirming proves this inbox belongs to you and keeps your applications and messages tied to the right person.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 28px 8px;">
                <a href="${safeUrl}" style="display:inline-block;background:#513025;color:#f8f1e7;text-decoration:none;font-size:16px;font-weight:600;padding:14px 22px;border-radius:8px;">Confirm email address</a>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 28px 0;">
                <p style="margin:0;font-size:13px;line-height:1.6;color:#836a5f;">
                  This link expires in ${expiresInHours} hours and can only be used once.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px 32px;">
                <p style="margin:0;font-size:13px;line-height:1.6;color:#836a5f;">
                  Button not working? Paste this address into your browser:
                </p>
                <p style="margin:6px 0 0;font-size:13px;line-height:1.6;word-break:break-all;">
                  <a href="${safeUrl}" style="color:#9a5c2f;">${safeUrl}</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px;border-top:1px solid #e8d8c5;background:#fdf9f3;">
                <p style="margin:0;font-size:12px;line-height:1.6;color:#836a5f;">
                  If you did not create this account, ignore this email and nothing will change. Your CV stays private until you apply.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    subject: "Confirm your email for Talent Opportunity",
    html,
    text,
  };
}
