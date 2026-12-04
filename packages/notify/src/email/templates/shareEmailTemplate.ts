import type { ShareEmailTemplateProps } from '../types';

const DEFAULTS = {
  heading: 'Check out this route',
  ctaLabel: 'View Route',
  productName: 'GpxRoute°',
  logoUrl: 'https://gpxroute.pro/png/favicon.png',
  sentUsingUrl: 'https://nx.goldlabel.pro/',
  sentUsingLabel: 'NX°',
  websiteUrl: 'https://gpxroute.pro',
  websiteLabel: 'GpxRoute°',
  licensingUrl: 'https://gpxroute.pro/licensing',
  licensingLabel: 'Licence GpxRoute°',
} as const;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url: string, fallback: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Invalid URL falls through to fallback
  }

  return fallback;
}

export function buildShareEmailHtml(props: ShareEmailTemplateProps): string {
  const urlRaw = safeUrl(props.url, DEFAULTS.websiteUrl);
  const url = escapeHtml(urlRaw);
  const title = escapeHtml(props.title || DEFAULTS.heading);
  const description = props.description ? escapeHtml(props.description) : '';
  const message = props.message ? escapeHtml(props.message) : '';
  const ctaLabel = escapeHtml(props.ctaLabel || DEFAULTS.ctaLabel);
  const productName = escapeHtml(props.productName || DEFAULTS.productName);
  const logoUrl = escapeHtml(safeUrl(props.logoUrl || DEFAULTS.logoUrl, DEFAULTS.logoUrl));
  const websiteUrl = escapeHtml(safeUrl(props.websiteUrl || DEFAULTS.websiteUrl, DEFAULTS.websiteUrl));
  const licensingUrl = escapeHtml(safeUrl(props.licensingUrl || DEFAULTS.licensingUrl, DEFAULTS.licensingUrl));
  const licensingLabel = escapeHtml(props.licensingLabel || DEFAULTS.licensingLabel);
  const sentUsingUrl = escapeHtml(safeUrl(props.sentUsingUrl || DEFAULTS.sentUsingUrl, DEFAULTS.sentUsingUrl));
  const sentUsingLabel = escapeHtml(props.sentUsingLabel || DEFAULTS.sentUsingLabel);

  // If there is a personal message, replace the description with it; otherwise show description
  const bodyText = message || description;
  const bodyBlock = bodyText
    ? `<p style="margin:0 0 24px 0;font-size:15px;color:#94a3b8;line-height:1.6;text-align:center;white-space:pre-wrap;">${bodyText}</p>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title} - ${productName}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b1120;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f8fafc;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0b1120;min-height:100vh;">
        <tr>
            <td align="center" style="padding:40px 16px;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;background-color:#0f172a;border-radius:16px;overflow:hidden;border:1px solid #1e293b;box-shadow:0 10px 25px -5px rgba(0, 0, 0, 0.5);">
                    <!-- Header -->
                    <tr>
                        <td align="center" style="padding:24px 24px 20px 24px;border-bottom:1px solid #1e293b;background-color:#0f172a;">
                            <a href="${websiteUrl}" style="text-decoration:none;display:inline-block;" target="_blank">
                                <table cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;">
                                    <tr>
                                        <td align="center" valign="middle" style="padding-right:10px;">
                                            <img src="${logoUrl}" alt="${productName}" width="34" height="34" style="display:block;border:0;border-radius:8px;" />
                                        </td>
                                        <td align="center" valign="middle">
                                            <span style="color:#f8fafc;font-size:20px;font-weight:800;letter-spacing:-0.5px;text-decoration:none;">${productName}</span>
                                        </td>
                                    </tr>
                                </table>
                            </a>
                        </td>
                    </tr>
                    <!-- Main Body -->
                    <tr>
                        <td style="padding:32px 28px 24px 28px;">
                            <p style="margin:0 0 8px 0;font-size:13px;font-weight:600;color:#10b981;text-transform:uppercase;letter-spacing:1px;text-align:center;">
                                Shared Route
                            </p>
                            <h1 style="margin:0 0 16px 0;font-size:24px;font-weight:800;color:#f8fafc;line-height:1.3;text-align:center;">
                                ${title}
                            </h1>
                            ${bodyBlock}

                            <!-- CTA Button -->
                            <table align="center" cellpadding="0" cellspacing="0" border="0" style="margin:28px auto 8px auto;">
                                <tr>
                                    <td align="center" style="background-color:#10b981;border-radius:12px;box-shadow:0 4px 14px 0 rgba(16, 185, 129, 0.39);">
                                        <a href="${url}" style="display:inline-block;padding:16px 36px;font-size:16px;font-weight:700;color:#022c22;text-decoration:none;letter-spacing:0.3px;">
                                            ${ctaLabel} →
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <!-- Footer -->
                    <tr>
                        <td style="padding:22px 24px;border-top:1px solid #1e293b;background-color:#0b1120;text-align:center;">
                            <p style="margin:0 0 10px 0;font-size:13px;color:#94a3b8;">
                                <a href="${licensingUrl}" style="color:#10b981;text-decoration:none;font-weight:600;" target="_blank">
                                    ${licensingLabel}
                                </a>
                            </p>
                            <p style="margin:0;font-size:12px;color:#64748b;">
                                Powered by 
                                <a href="${sentUsingUrl}" style="color:#94a3b8;text-decoration:none;font-weight:600;" target="_blank">
                                    ${sentUsingLabel}
                                </a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
}
