import { Resend } from "resend";

const DEFAULT_TO_EMAIL = process.env.RESEND_TO_EMAIL || "";
const DEFAULT_FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "NX° <onboarding@resend.dev>";

export interface SendEmailOptions {
  to?: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
}

/**
 * Sends an email directly via Resend when RESEND_API_KEY is configured.
 */
export async function sendEmail(options: SendEmailOptions) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      data: null,
      error: { message: "RESEND_API_KEY is not configured" },
    };
  }

  const recipient = options.to || DEFAULT_TO_EMAIL;
  if (!recipient || (Array.isArray(recipient) && recipient.length === 0)) {
    return {
      data: null,
      error: { message: "No recipient email address configured (set RESEND_TO_EMAIL or pass 'to')" },
    };
  }

  const fromEmail = options.from || DEFAULT_FROM_EMAIL;

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: recipient,
      subject: options.subject,
      html: options.html || `<p>${options.text || ""}</p>`,
      text: options.text,
    });

    if (error) {
      return {
        data: null,
        error: { message: error.message || "Failed to send email via Resend" },
      };
    }

    return { data, error: null };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Failed to send email";
    console.error("[email] Error sending email via Resend:", err);
    return {
      data: null,
      error: { message: errorMessage },
    };
  }
}
