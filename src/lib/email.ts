import nodemailer from "nodemailer";

const hasSmtp = () =>
  !!process.env.BREVO_SMTP_HOST &&
  !!process.env.BREVO_SMTP_PORT &&
  !!process.env.BREVO_SMTP_LOGIN &&
  !!process.env.BREVO_SMTP_PASSWORD &&
  !!process.env.BREVO_EMAIL &&
  !!process.env.BREVO_SENDER;

const hasApi = () =>
  !!process.env.BREVO_API_KEY && !!process.env.BREVO_EMAIL && !!process.env.BREVO_SENDER;

function otpHtml(code: string, purpose: string): string {
  const heading =
    purpose === "signup"
      ? "Confirm your email address"
      : purpose === "reset"
        ? "Reset your password"
        : purpose === "resend"
          ? "Your verification code"
          : "Your security code";

  const bodyCopy =
    purpose === "reset"
      ? "Use the code below to create a new password. It expires in 15 minutes."
      : "Use the code below to verify your account. It expires in 15 minutes.";

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#F2E4D0">
  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#F2E4D0;padding:40px 0">
    <tr><td align="center">
      <table cellpadding="0" cellspacing="0" border="0" width="540" style="max-width:540px;width:100%;background:#FAF3E6;border-radius:20px;box-shadow:0 20px 40px rgba(14,42,32,0.12)">
        <tr>
          <td style="padding:36px 36px 8px;text-align:center">
            <div style="font-size:26px;font-weight:800;color:#0E2A20;font-family:Arial,sans-serif">Saurav Trades</div>
            <div style="margin:12px auto 0;width:44px;height:4px;border-radius:2px;background:#fdba74"></div>
          </td>
        </tr>
        <tr>
          <td style="padding:24px 36px;text-align:center">
            <h1 style="margin:0;color:#0E2A20;font-size:20px;font-family:Arial,sans-serif">${heading}</h1>
            <p style="margin:12px 0 0;color:#57534e;font-size:14px;line-height:1.6;font-family:Arial,sans-serif">${bodyCopy}</p>
            <div style="margin:26px auto;padding:18px 0;width:auto;max-width:220px;border-radius:14px;background:#0E2A20;color:#FFFFFF;font-size:34px;font-weight:800;letter-spacing:12px;font-family:monospace">${code}</div>
            <p style="margin:0;color:#948E71;font-size:12px;font-family:Arial,sans-serif">If you didn't request this, you can safely ignore this email.</p>
          </td>
        </tr>
      </table>
      <p style="text-align:center;font-size:12px;color:#948E71;font-family:Arial,sans-serif;margin:16px 0 0">&copy; ${new Date().getFullYear()} Saurav Trades. All rights reserved.</p>
    </td></tr>
  </table>
</body>
</html>`;
}

export interface OtpEmailPayload {
  to: string;
  code: string;
  purpose: "signup" | "reset" | "resend";
}

export async function sendOtpEmail({ to, code, purpose }: OtpEmailPayload): Promise<void> {
  const subject =
    purpose === "reset"
      ? "Reset your Saurav Trades password"
      : "Your Saurav Trades verification code";
  const htmlContent = otpHtml(code, purpose);
  const senderName = process.env.BREVO_SENDER || "Saurav Trades";
  const fromEmail = process.env.BREVO_EMAIL || "";

  // 1) SMTP relay (preferred when configured)
  if (hasSmtp()) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.BREVO_SMTP_HOST,
        port: Number(process.env.BREVO_SMTP_PORT),
        secure: Number(process.env.BREVO_SMTP_PORT) === 465,
        auth: {
          user: process.env.BREVO_SMTP_LOGIN || "",
          pass: process.env.BREVO_SMTP_PASSWORD || "",
        },
      });
      await transporter.sendMail({
        from: `"${senderName}" <${fromEmail}>`,
        to,
        subject,
        html: htmlContent,
      });
      return;
    } catch {
      // fall through to API
    }
  }

  // 2) HTTP API — fallback
  if (hasApi()) {
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": process.env.BREVO_API_KEY || "",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: { name: senderName, email: fromEmail },
          to: [{ email: to }],
          subject,
          htmlContent,
        }),
      });
      if (res.ok) return;
    } catch {
      // fall through to dev log
    }
  }

  // Development fallback: print the code so flows are testable without Brevo configured.
  console.log(`[Saurav Trades dev] OTP for ${to} (${purpose}): ${code}`);
}