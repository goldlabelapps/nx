export interface PromoShareEmailTemplateProps {
  /** Event title / heading */
  eventName?: string;
  title?: string;
  heading?: string;

  /** Promotional hero image / artwork URL (rendered full width/full size) */
  imageUrl?: string | null;
  image?: string | null;
  avatar?: string | null;
  avatarUrl?: string | null;

  /** Recipient email address */
  recipientEmail?: string;
  prospectEmail?: string;
  to?: string;

  /** Personal message or invitation body text (center-aligned) */
  message?: string;
  body?: string;
  description?: string;
  summaryText?: string;

  /** Call to action button label (default: 'View Promo') */
  ctaLabel?: string;
  /** Call to action URL */
  ctaUrl?: string;

  /** Brand header */
  appName?: string;
  appLogoUrl?: string;
  appUrl?: string;

  /** Badge chip displayed above title */
  badgeLabel?: string;

  /** Footer metadata */
  sentUsingLabel?: string;
  sentUsingUrl?: string;
  footerLabel?: string;

  /** Optional tracking pixel */
  trackingPixelUrl?: string;
}

export type PromoEmailTemplateProps = PromoShareEmailTemplateProps;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url?: string | null, fallback = "https://www.skiddle.com"): string {
  if (!url) return fallback;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:" || parsed.protocol === "data:") {
      return parsed.toString();
    }
  } catch {}
  if (url.startsWith("/")) {
    return `https://www.skiddle.com${url}`;
  }
  return fallback;
}

/**
 * Builds a responsive, light-mode promotional share email template.
 * Features:
 * - Full-size hero promotional artwork image (aspect ratio preserved, width: 100% up to card container)
 * - Center-aligned personal invitation message
 * - "View Promo" call-to-action button
 * - Button styled in Skiddle homepage search submit green (#00d26a)
 */
export function buildPromoShareEmailHtml(props: PromoShareEmailTemplateProps): string {
  const appName = escapeHtml(props.appName || "Skiddle");
  const rawAppUrl = safeUrl(props.appUrl, "https://www.skiddle.com");
  const appUrl = escapeHtml(rawAppUrl);
  const appLogoUrl = escapeHtml(safeUrl(props.appLogoUrl, "https://www.skiddle.com/favicon.ico"));

  const eventName = props.eventName || props.title || "Skiddle Event";
  const heading = escapeHtml(
    props.heading || props.title || `Check out ${eventName} on Skiddle!`
  );

  const rawCtaUrl = safeUrl(props.ctaUrl || props.appUrl, rawAppUrl);
  const ctaUrl = escapeHtml(rawCtaUrl);
  const ctaLabel = escapeHtml(props.ctaLabel || "View Promo");

  // Hero artwork image - rendered full size
  const rawImage = (
    props.imageUrl ||
    props.image ||
    props.avatar ||
    props.avatarUrl ||
    ""
  ).trim();

  const imageUrl = rawImage ? escapeHtml(safeUrl(rawImage, rawImage)) : "";

  // Center-aligned message body
  const rawMessage = (
    props.message ||
    props.body ||
    props.description ||
    props.summaryText ||
    `You've been invited to check out ${eventName} on Skiddle.`
  ).trim();

  const messageHtml = rawMessage
    ? escapeHtml(rawMessage).replace(/\n/g, "<br />")
    : "";

  const sentUsingLabel = escapeHtml(props.sentUsingLabel || "Skiddle Promo");
  const sentUsingUrl = escapeHtml(safeUrl(props.sentUsingUrl, "https://www.skiddle.com"));
  const footerLabel = props.footerLabel ? escapeHtml(props.footerLabel) : "";

  const trackingPixelHtml = props.trackingPixelUrl
    ? `\n  <!-- Open tracking pixel -->\n  <img src="${escapeHtml(props.trackingPixelUrl)}" width="1" height="1" alt="" border="0" style="display:none;width:1px;height:1px;max-height:0;max-width:0;opacity:0;border:0;overflow:hidden;" />`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f1f5f9;min-height:100vh;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 10px 25px -5px rgba(0,0,0,0.05),0 8px 10px -6px rgba(0,0,0,0.03);">
          
          <!-- Brand Header -->
          <tr>
            <td style="padding:28px 32px;background:linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);border-bottom:1px solid #e2e8f0;text-align:center;" align="center">
              <a href="${appUrl}" target="_blank" style="text-decoration:none;display:inline-block;">
                <table cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;">
                  <tr>
                    <td align="center" valign="middle" style="padding-right:10px;">
                      <img src="${appLogoUrl}" alt="${appName}" width="32" height="32" style="display:block;border:0;border-radius:8px;" />
                    </td>
                    <td align="center" valign="middle">
                      <span style="color:#0f172a;font-size:20px;font-weight:800;letter-spacing:-0.5px;text-decoration:none;">${appName}</span>
                    </td>
                  </tr>
                </table>
              </a>
            </td>
          </tr>

          <!-- Main Content Body -->
          <tr>
            <td style="padding:32px 32px 28px 32px;" align="center">
              
              <!-- Event Title Heading -->
              <h1 style="margin:0 0 20px 0;font-size:24px;font-weight:800;color:#0f172a;line-height:1.3;text-align:center;">
                ${heading}
              </h1>

              ${imageUrl ? `
              <!-- Full Size Hero Promotional Artwork -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 24px auto;">
                <tr>
                  <td align="center" style="padding:0;text-align:center;">
                    <a href="${ctaUrl}" target="_blank" style="display:block;text-decoration:none;">
                      <img src="${imageUrl}" alt="${heading}" width="536" style="width:100%;max-width:536px;height:auto;display:block;border-radius:12px;border:1px solid #e2e8f0;box-shadow:0 6px 18px rgba(0,0,0,0.08);margin:0 auto;object-fit:cover;" />
                    </a>
                  </td>
                </tr>
              </table>` : ""}

              ${messageHtml ? `
              <!-- Center-aligned Personal / Invitation Message -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 28px auto;">
                <tr>
                  <td align="center" style="text-align:center;padding:0 8px;">
                    <div style="font-size:16px;line-height:1.65;color:#334155;text-align:center;word-break:break-word;max-width:480px;margin:0 auto;">
                      ${messageHtml}
                    </div>
                  </td>
                </tr>
              </table>` : ""}

              <!-- CTA Button (Skiddle Homepage Search Green #00d26a) -->
              <table align="center" cellpadding="0" cellspacing="0" border="0" style="margin:8px auto 20px auto;">
                <tr>
                  <td align="center" style="background-color:#00d26a;border-radius:12px;box-shadow:0 6px 18px -2px rgba(0, 210, 106, 0.45);text-align:center;">
                    <a href="${ctaUrl}" target="_blank" style="display:inline-block;padding:16px 42px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;letter-spacing:0.3px;border-radius:12px;background-color:#00d26a;">
                      ${ctaLabel}
                    </a>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer Attribution -->
          <tr>
            <td style="padding:24px 32px;background-color:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;" align="center">
              <div style="font-size:13px;color:#64748b;line-height:1.6;text-align:center;">
                ${footerLabel ? `<p style="margin:0 0 6px 0;font-weight:600;color:#475569;">${footerLabel}</p>` : ""}
                <p style="margin:0;font-size:12px;color:#94a3b8;">
                  Sent using <a href="${sentUsingUrl}" target="_blank" style="color:#00d26a;text-decoration:none;font-weight:600;">${sentUsingLabel}</a>
                </p>
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>${trackingPixelHtml}
</body>
</html>`;
}

/**
 * Builds plaintext fallback for the promotional share email.
 */
export function buildPromoShareEmailText(props: PromoShareEmailTemplateProps): string {
  const eventName = props.eventName || props.title || "Skiddle Event";
  const heading = props.heading || props.title || `Check out ${eventName} on Skiddle!`;
  const ctaUrl = safeUrl(props.ctaUrl || props.appUrl, "https://www.skiddle.com");
  const ctaLabel = props.ctaLabel || "View Promo";
  const rawMessage = (
    props.message ||
    props.body ||
    props.description ||
    props.summaryText ||
    `You've been invited to check out ${eventName} on Skiddle.`
  ).trim();

  return `${heading}\n\n${rawMessage}\n\n${ctaLabel}: ${ctaUrl}`;
}
