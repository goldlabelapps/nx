import { formatBritishDate } from "./newUserEmailTemplate";

export interface DefaultLightEmailTemplateProps {
  prospectName?: string;
  recipientName?: string;
  name?: string;
  prospectEmail?: string;
  recipientEmail?: string;
  email?: string;
  avatar?: string | null;
  avatarUrl?: string | null;
  icon?: string | null;
  iconUrl?: string | null;
  token?: string;
  prospectId?: string;
  id?: string;
  uid?: string;
  createdAt?: string | Date;
  appName?: string;
  appUrl?: string;
  appLogoUrl?: string;
  badgeLabel?: string;
  heading?: string;
  summaryText?: string;
  message?: string;
  body?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  pitchUrl?: string;
  sentUsingLabel?: string;
  sentUsingUrl?: string;
  footerLabel?: string;
  notes?: string;
  trackingPixelUrl?: string;
  unsubscribeUrl?: string;
  unsubscribeLabel?: string;
}

export type ProspectEmailTemplateProps = DefaultLightEmailTemplateProps;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url?: string, fallback = "https://goldlabel.pro"): string {
  if (!url) return fallback;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:" || parsed.protocol === "data:") {
      return parsed.toString();
    }
  } catch {}
  if (url.startsWith("/carl-cox") || url.includes("carl-cox-avatar")) {
    return "https://listingslab.com/carl-cox/og-carl-cox.png";
  }
  if (url.startsWith("/")) {
    return `https://goldlabel.pro${url}`;
  }
  return fallback;
}

export function buildUnsubscribeUrl(props: DefaultLightEmailTemplateProps): string {
  if (props.unsubscribeUrl && props.unsubscribeUrl.trim()) {
    return safeUrl(props.unsubscribeUrl.trim(), "https://listingslab.com/unsubscribe");
  }
  const email = (props.prospectEmail || props.recipientEmail || props.email || "").trim();
  const id = (props.prospectId || props.token || props.id || props.uid || "").trim();
  const params = new URLSearchParams();
  if (email) params.set("email", email);
  if (id) params.set("id", id);
  const qs = params.toString();
  return `https://listingslab.com/unsubscribe${qs ? `?${qs}` : ""}`;
}


/**
 * Builds a light-mode styled HTML email matching the "default light" template aesthetic.
 * Ideal for prospect outreach, pitches, and corporate communications.
 */
export function buildDefaultLightEmailHtml(props: DefaultLightEmailTemplateProps): string {
  const appName = escapeHtml(props.appName || "NX°");
  const rawAppUrl = safeUrl(props.appUrl, "https://goldlabel.pro");

  const prospectName =
    props.prospectName || props.recipientName || props.name || "";

  const heading = escapeHtml(props.heading || (prospectName ? `Special Pitch for ${prospectName}` : "Exclusive Pitch Preview"));

  const rawCtaUrl = safeUrl(
    props.ctaUrl || props.pitchUrl || props.appUrl,
    rawAppUrl
  );
  const ctaUrl = escapeHtml(rawCtaUrl);
  const ctaLabel = escapeHtml(props.ctaLabel || "View Your Pitch →");

  const unsubscribeUrl = escapeHtml(buildUnsubscribeUrl(props));
  const unsubscribeLabel = escapeHtml(
    props.unsubscribeLabel ||
      (props.footerLabel && !props.footerLabel.toLowerCase().includes("sent by")
        ? props.footerLabel
        : "Unsubscribe")
  );

  // Prospect avatar or icon replaces the app logo in the header
  let rawAvatar = (
    props.avatar ||
    props.avatarUrl ||
    props.icon ||
    props.iconUrl ||
    ""
  ).trim();

  // Safeguard: Never allow large data: URIs (>1KB) to be embedded directly into email HTML.
  // Gmail has a strict 102KB message size limit and automatically clips any email exceeding it,
  // showing "[Message clipped] [View entire message]".
  const prospectOrTokenId = (props.prospectId || props.token)?.trim();
  const isPreviewSample = !prospectOrTokenId || prospectOrTokenId === "preview_sample";
  if (rawAvatar.startsWith("data:") && rawAvatar.length > 1024 && !isPreviewSample) {
    rawAvatar = `https://private.goldlabel.pro/api/prospects/${encodeURIComponent(prospectOrTokenId)}/avatar`;
  }
  const isEmoji =
    rawAvatar &&
    rawAvatar.length <= 4 &&
    !rawAvatar.includes("/") &&
    !rawAvatar.includes(".") &&
    !rawAvatar.includes(":");

  const faviconHtml = !isEmoji && rawAvatar
    ? `\n  <link rel="icon" href="${escapeHtml(safeUrl(rawAvatar, rawAvatar))}" />`
    : "";

  const avatarHtml = isEmoji
    ? `<div style="display:inline-block;width:48px;height:48px;border-radius:12px;border:1px solid #e2e8f0;background-color:#f8fafc;font-size:26px;line-height:48px;text-align:center;">${rawAvatar}</div>`
    : rawAvatar
    ? `<img src="${escapeHtml(safeUrl(rawAvatar, rawAvatar))}" alt="${escapeHtml(prospectName || appName)}" width="48" height="48" style="display:inline-block;border-radius:12px;border:1px solid #e2e8f0;background-color:#f8fafc;object-fit:cover;vertical-align:middle;" />`
    : "";

  const rawContent = (
    props.message ||
    props.summaryText ||
    props.body ||
    ""
  ).trim();
  const contentHtml = rawContent
    ? escapeHtml(rawContent).replace(/\n/g, "<br />")
    : "";

  const notesHtml = props.notes
    ? `<div style="margin-top:16px;padding:12px 14px;background-color:#ffffff;border:1px dashed #cbd5e1;border-radius:6px;font-size:13px;color:#475569;text-align:left;">
        <strong style="color:#0f172a;">Notes:</strong> ${escapeHtml(props.notes)}
      </div>`
    : "";

  const trackingPixelHtml = props.trackingPixelUrl
    ? `\n  <!-- Open tracking pixel -->\n  <img src="${escapeHtml(props.trackingPixelUrl)}" width="1" height="1" alt="" border="0" style="display:none;width:1px;height:1px;max-height:0;max-width:0;opacity:0;border:0;overflow:hidden;" />`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${heading}</title>${faviconHtml}
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f1f5f9;min-height:100vh;">
    <tr>
      <td align="center" valign="top" style="vertical-align:top;padding:40px 16px;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 10px 25px -5px rgba(0,0,0,0.05),0 8px 10px -6px rgba(0,0,0,0.03);">
          
          <!-- Brand Header -->
          <tr>
            <td style="padding:28px 32px 32px 32px;background:linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);border-bottom:1px solid #e2e8f0;text-align:center;" align="center">
              ${avatarHtml ? `
              <!-- Centered Prospect Icon -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:16px;">
                <tr>
                  <td align="center" style="text-align:center;">
                    ${avatarHtml}
                  </td>
                </tr>
              </table>` : ""}

              <!-- Centered Title (Subject) with Space Above and Below -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:8px;">
                <tr>
                  <td align="center" style="text-align:center;">
                    <h1 style="margin:0;font-size:22px;font-weight:600;color:#0f172a;line-height:1.35;text-align:center;">
                      ${heading}
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content Body -->
          <tr>
            <td style="padding:28px 32px 32px 32px;">
              ${(contentHtml || notesHtml) ? `
              <!-- Message -->
              <div style="color:#1e293b;font-size:16px;line-height:1.65;word-break:break-word;margin-bottom:28px;text-align:center;" align="center">
                ${contentHtml}
                ${notesHtml}
              </div>` : ""}

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:8px;">
                <tr>
                  <td align="center">
                    <table cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" style="background-color:#10b981;background:linear-gradient(135deg, #10b981 0%, #059669 100%);border-radius:10px;box-shadow:0 8px 16px -4px rgba(16, 185, 129, 0.35);">
                          <a href="${ctaUrl}" target="_blank" style="display:inline-block;padding:16px 42px;font-size:16px;font-weight:800;color:#ffffff;text-decoration:none;letter-spacing:0.3px;border-radius:10px;">
                            ${ctaLabel}
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer Attribution / Unsubscribe -->
          <tr>
            <td style="padding:16px 32px;background-color:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;" align="center">
              <div style="text-align:center;" align="center">
                <a href="${unsubscribeUrl}" target="_blank" style="display:inline-block;background-color:#f1f5f9;border:1px solid #e2e8f0;color:#64748b;font-size:10px;font-weight:600;letter-spacing:0.3px;text-decoration:none;padding:3px 10px;border-radius:9999px;">
                  ${unsubscribeLabel}
                </a>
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
 * Builds a plain-text fallback representation for the default light / prospect email.
 */
export function buildDefaultLightEmailText(props: DefaultLightEmailTemplateProps): string {
  const appName = props.appName || "NX°";
  const rawAppUrl = safeUrl(props.appUrl, "https://goldlabel.pro");
  const formattedDate = formatBritishDate(props.createdAt);
  const prospectName =
    props.prospectName || props.recipientName || props.name || "";
  const prospectEmail =
    props.prospectEmail || props.recipientEmail || props.email || "";
  const recipientDisplay = prospectName || prospectEmail || "Prospect";
  const heading = props.heading || (prospectName ? `Special Pitch for ${prospectName}` : "Exclusive Pitch Preview");
  const ctaUrl = safeUrl(props.ctaUrl || props.pitchUrl || props.appUrl, rawAppUrl);
  const summary = (
    props.message ||
    props.summaryText ||
    props.body ||
    ""
  ).trim();

  return `${heading} - ${appName}

Recipient: ${recipientDisplay}
Organization: ${appName}
Date: ${formattedDate}
${props.token || props.prospectId ? `Access Token: ${props.token || props.prospectId}\n` : ""}${summary ? `Summary:\n${summary}\n` : ""}${props.notes ? `\nNotes: ${props.notes}\n` : ""}Open Pitch: ${ctaUrl}

---
Unsubscribe: ${buildUnsubscribeUrl(props)}`;
}

// Aliases for convenience when dealing with prospect campaigns
export const buildProspectEmailHtml = buildDefaultLightEmailHtml;
export const buildProspectEmailText = buildDefaultLightEmailText;
