export interface NewUserEmailTemplateProps {
  uid: string;
  email?: string | null;
  displayName?: string | null;
  createdAt?: string | Date;
  appName?: string;
  appUrl?: string;
  appLogoUrl?: string;
  badgeLabel?: string;
  heading?: string;
  summaryText?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  sentUsingLabel?: string;
}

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
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {}
  return fallback;
}

/**
 * Formats a date in the standard British format (e.g. "19 October 2026 at 09:23").
 */
export function formatBritishDate(dateInput?: string | Date): string {
  try {
    const date = dateInput ? new Date(dateInput) : new Date();
    if (isNaN(date.getTime())) return String(dateInput || "");
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Europe/London",
    }).format(date);
  } catch {
    return new Date().toUTCString();
  }
}

/**
 * Builds a dark-mode styled HTML email for new user registrations, matching the echopay email aesthetic.
 */
export function buildNewUserEmailHtml(props: NewUserEmailTemplateProps): string {
  const appName = escapeHtml(props.appName || "NX°");
  const rawAppUrl = safeUrl(props.appUrl, "https://goldlabel.pro");
  const appUrl = escapeHtml(rawAppUrl);

  const uid = escapeHtml(props.uid || "N/A");
  const userIdentifier = props.email || props.displayName || props.uid || "New User";
  const escapedUserIdentifier = escapeHtml(userIdentifier);
  const userEmail = props.email ? escapeHtml(props.email) : undefined;
  const formattedDate = escapeHtml(formatBritishDate(props.createdAt));
  const badgeLabel = escapeHtml(props.badgeLabel || "✦ New User");
  const heading = escapeHtml(props.heading || "🎉 New User Registration");
  const ctaLabel = escapeHtml(props.ctaLabel || `Open ${props.appName || "App"} →`);
  const ctaUrl = escapeHtml(safeUrl(props.ctaUrl || props.appUrl, rawAppUrl));
  const sentUsingLabel = escapeHtml(props.sentUsingLabel || "NX° Guardrails");

  const rawLogo = props.appLogoUrl || `${rawAppUrl.replace(/\/$/, "")}/png/favicon.png`;
  const appLogoUrl = escapeHtml(safeUrl(rawLogo, rawLogo));

  const summary = props.summaryText
    ? escapeHtml(props.summaryText)
    : `A new user has just registered on <strong>${appName}</strong>: <strong>${escapedUserIdentifier}</strong>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b0f17;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f8fafc;-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0b0f17;min-height:100vh;">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#111827;border-radius:16px;overflow:hidden;border:1px solid #1f2937;box-shadow:0 20px 30px -10px rgba(0,0,0,0.5);">
          
          <!-- Brand Header -->
          <tr>
            <td style="padding:28px 32px 24px 32px;background:linear-gradient(180deg, #1f2937 0%, #111827 100%);border-bottom:1px solid #1f2937;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" style="vertical-align:middle;">
                    <span style="display:inline-block;background-color:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.3);color:#fbbf24;font-size:11px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;padding:5px 12px;border-radius:9999px;">
                      ${badgeLabel}
                    </span>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <a href="${appUrl}" target="_blank" style="display:inline-block;text-decoration:none;" title="${appName}">
                      <img src="${appLogoUrl}" alt="${appName}" width="28" height="28" style="display:block;border-radius:6px;border:0;" />
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Title and Logo -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;">
                <tr>
                  <td style="width:52px;vertical-align:middle;padding-right:16px;">
                    <img src="${appLogoUrl}" alt="${appName}" width="48" height="48" style="display:block;border-radius:12px;border:1px solid #374151;background-color:#0f172a;object-fit:cover;" />
                  </td>
                  <td style="vertical-align:middle;">
                    <h1 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;line-height:1.25;letter-spacing:-0.5px;">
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
              <!-- 1. Highlight / Summary Section -->
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#94a3b8;margin-bottom:8px;">
                User Summary
              </div>
              <div style="background-color:#0b1120;border-left:4px solid #f59e0b;padding:18px 20px;border-radius:8px;border-top:1px solid #1e293b;border-right:1px solid #1e293b;border-bottom:1px solid #1e293b;color:#f1f5f9;font-size:15px;line-height:1.6;word-break:break-word;margin-bottom:24px;">
                ${summary}
              </div>

              <!-- 2. Lead Metadata Card -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0f172a;border-radius:12px;border:1px solid #1e293b;margin-bottom:28px;">
                <tr>
                  <td style="padding:16px 20px;border-bottom:1px solid #1e293b;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#64748b;margin-bottom:4px;">
                      User Identifier
                    </div>
                    ${
                      userEmail
                        ? `<a href="mailto:${userEmail}" style="font-size:16px;font-weight:700;color:#38bdf8;text-decoration:none;">${escapedUserIdentifier}</a>`
                        : `<span style="font-size:16px;font-weight:700;color:#38bdf8;">${escapedUserIdentifier}</span>`
                    }
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px 20px;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="left" style="width:50%;padding-bottom:12px;">
                          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#64748b;margin-bottom:4px;">
                            App
                          </div>
                          <div style="font-size:14px;font-weight:600;color:#f8fafc;">
                            ${appName}
                          </div>
                        </td>
                        <td align="left" style="width:50%;padding-bottom:12px;">
                          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#64748b;margin-bottom:4px;">
                            Registered
                          </div>
                          <div style="font-size:13px;color:#94a3b8;">
                            ${formattedDate}
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td align="left" style="width:50%;">
                          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#64748b;margin-bottom:4px;">
                            User ID
                          </div>
                          <div style="font-size:12px;font-family:monospace;color:#94a3b8;">
                            ${uid}
                          </div>
                        </td>
                        <td align="left" style="width:50%;">
                          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#64748b;margin-bottom:4px;">
                            Status
                          </div>
                          <div style="font-size:13px;font-weight:600;color:#10b981;">
                            Active
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- 3. CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center">
                    <table cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" style="background:linear-gradient(135deg, #f59e0b 0%, #d97706 100%);border-radius:10px;box-shadow:0 8px 16px -4px rgba(245, 158, 11, 0.4);">
                          <a href="${ctaUrl}" target="_blank" style="display:inline-block;padding:16px 42px;font-size:16px;font-weight:800;color:#0f172a;text-decoration:none;letter-spacing:0.3px;border-radius:10px;">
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

          <!-- Footer Attribution -->
          <tr>
            <td style="padding:20px 32px;background-color:#0b0f17;border-top:1px solid #1f2937;text-align:center;">
              <a href="https://nx.goldlabel.pro/" target="_blank" style="color:#9ca3af;text-decoration:none;font-size:12px;font-weight:500;">
                Sent with ${sentUsingLabel}
              </a>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Builds a plain-text fallback representation for new user registrations.
 */
export function buildNewUserEmailText(props: NewUserEmailTemplateProps): string {
  const appName = props.appName || "NX°";
  const appUrl = safeUrl(props.appUrl, "https://goldlabel.pro");
  const formattedDate = formatBritishDate(props.createdAt);
  const userIdentifier = props.email || props.displayName || props.uid || "New User";

  return `[New User]
New User Registration - ${appName}

User Summary:
A new user has registered: ${userIdentifier}

User Identifier: ${userIdentifier}
App: ${appName}
User ID: ${props.uid}
Registered: ${formattedDate}
Status: Active

Open ${appName}: ${props.ctaUrl || appUrl}

---
Sent with NX°
https://nx.goldlabel.pro/`;
}
