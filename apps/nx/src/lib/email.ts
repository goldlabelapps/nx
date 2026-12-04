import {
  sendTemplatedEmail,
  buildNewUserEmailHtml,
  buildNewUserEmailText,
  type BasicEmailTemplateProps,
} from "@goldlabelapps/notify";

const DEFAULT_OWNER_EMAIL = "weizang@goldlabel.pro";
const DEFAULT_FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "NX° <nx@goldlabel.pro>";
const DEFAULT_NOTIFY_API_KEY =
  process.env.NOTIFY_API_KEY || process.env.RESEND_API_KEY || "pk_live_nx";

export interface SendEmailOptions {
  to?: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
  heading?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  templateProps?: Partial<BasicEmailTemplateProps>;
}

/**
 * Sends an email using the @goldlabelapps/notify package.
 */
export async function sendEmail(options: SendEmailOptions) {
  const apiKey = DEFAULT_NOTIFY_API_KEY;
  const recipient = options.to || DEFAULT_OWNER_EMAIL;
  const fromEmail = options.from || DEFAULT_FROM_EMAIL;

  try {
    const result = await sendTemplatedEmail({
      apiKey,
      defaultSenderName: "NX°",
      fromAddress: "onboarding@goldlabel.pro",
      payload: {
        to: recipient,
        subject: options.subject,
        body: options.text || options.html,
        html: options.html,
        text: options.text,
        from: fromEmail,
        templateProps: {
          heading: options.heading || options.subject,
          body: options.text || options.html || "",
          ctaLabel: options.ctaLabel,
          ctaUrl: options.ctaUrl,
          productName: "NX°",
          sentUsingLabel: "NX°",
          ...options.templateProps,
        },
      },
    });

    return {
      data: result,
      error: null,
    };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Failed to send email";
    console.error("[email] Error sending email via @goldlabelapps/notify:", err);
    return {
      data: null,
      error: { message: errorMessage },
    };
  }
}

export interface NewUserEventData {
  uid: string;
  email: string | null;
  displayName?: string | null;
  createdAt?: string;
}

/**
 * Sends a notification email when a new user is created.
 */
export async function sendNewUserNotification(user: NewUserEventData) {
  const userIdentifier = user.email || user.displayName || user.uid;
  const subject = `[NX°] 🎉 New User: ${userIdentifier}`;
  const appName = "NX°";
  const appUrl = "https://nx.goldlabel.pro";

  const html = buildNewUserEmailHtml({
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    createdAt: user.createdAt,
    appName,
    appUrl,
    appLogoUrl: "https://nx.goldlabel.pro/png/favicon.png",
    ctaLabel: "Open NX° →",
    ctaUrl: appUrl,
  });

  const text = buildNewUserEmailText({
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    createdAt: user.createdAt,
    appName,
    appUrl,
  });

  return sendEmail({
    to: DEFAULT_OWNER_EMAIL,
    subject,
    html,
    text,
    heading: "🎉 New User Registration",
    ctaLabel: "Open NX°",
    ctaUrl: appUrl,
  });
}

