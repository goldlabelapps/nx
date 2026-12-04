import { DEFAULT_EMAIL_ENDPOINT } from '../constants';
import { EmailConfigurationError, EmailProviderError, EmailValidationError } from './errors';
import type { SendTemplatedEmailOptions } from './types';

/**
 * Sends a templated email by delegating to the private notify API
 * (https://private.goldlabel.pro/api/notify/email) via POST with `apiKey`.
 */
export async function sendTemplatedEmail(options: SendTemplatedEmailOptions & { endpoint?: string }) {
  // During CI testing, suppress all test emails
  if (
    typeof process !== 'undefined' &&
    (process.env?.CI_SKIP_TEST_EMAILS === 'true' ||
      (process.env?.CI && process.env?.NODE_ENV === 'test'))
  ) {
    return { id: 'simulated-ci-test-email' };
  }

  const apiKey =
    options.apiKey ||
    (typeof process !== 'undefined'
      ? process.env?.NOTIFY_API_KEY ||
        process.env?.NEXT_PUBLIC_NOTIFY_API_KEY ||
        process.env?.DEVICEPING_API_KEY
      : undefined);

  if (!apiKey) {
    throw new EmailConfigurationError('API key is not configured for sendTemplatedEmail.');
  }

  const { payload } = options;
  if (!payload.to || (Array.isArray(payload.to) && payload.to.length === 0)) {
    throw new EmailValidationError('Recipient (to) is required.');
  }
  if (!payload.subject) {
    throw new EmailValidationError('Subject is required.');
  }

  const defaultSenderName = options.defaultSenderName || 'Goldlabel';
  const envFromAddress =
    typeof process !== 'undefined' && process.env?.RESEND_FROM_EMAIL
      ? process.env.RESEND_FROM_EMAIL.includes('<')
        ? process.env.RESEND_FROM_EMAIL.replace(/^.*<([^>]+)>.*$/, '$1')
        : process.env.RESEND_FROM_EMAIL
      : undefined;
  const fromAddress = options.fromAddress || envFromAddress || 'weizang@goldlabel.pro';
  const from = payload.from || `${defaultSenderName} <${fromAddress}>`;
  const endpoint = options.endpoint || DEFAULT_EMAIL_ENDPOINT;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
      },
      body: JSON.stringify({
        apiKey,
        to: payload.to,
        subject: payload.subject,
        body: payload.body,
        message: payload.message,
        icon: payload.icon,
        avatar: payload.avatar,
        html: payload.html,
        text: payload.text,
        template: payload.template,
        templateProps: payload.templateProps,
        from,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      success?: boolean;
      severity?: string;
      message?: string;
      error?: string;
      data?: { id?: string };
    };

    if (!response.ok || data.success === false || data.severity === 'error') {
      throw new EmailProviderError(
        data.error || data.message || `Email API request failed with status ${response.status}`,
        data
      );
    }

    return data.data || { id: 'sent' };
  } catch (err) {
    if (
      err instanceof EmailProviderError ||
      err instanceof EmailValidationError ||
      err instanceof EmailConfigurationError
    ) {
      throw err;
    }
    const message = err instanceof Error ? err.message : 'Unknown email provider error';
    throw new EmailProviderError(message, err);
  }
}
