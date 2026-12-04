import { DEFAULT_PROSPECT_TRACK_ENDPOINT } from '../constants';
import { isAutomatedCrawlerOrBot } from './botFilter';
import { getStoredProspect, TRACKED_KEY_PREFIX } from './storage';
import type { Prospect, TrackContactOptions, TrackVisitOptions } from './types';

export function resolveProspectEndpoint(endpoint?: string): string {
  if (endpoint && endpoint.trim()) {
    const trimmed = endpoint.trim().replace(/\/+$/, '');
    if (trimmed.endsWith('/prospects/track/click')) {
      return trimmed;
    }
    if (trimmed.endsWith('/api/notify/ping')) {
      return trimmed.replace(/\/api\/notify\/ping$/, '/api/prospects/track/click');
    }
    if (trimmed.endsWith('/notify/ping')) {
      return trimmed.replace(/\/notify\/ping$/, '/prospects/track/click');
    }
    if (trimmed.endsWith('/api')) {
      return `${trimmed}/prospects/track/click`;
    }
    return `${trimmed}/api/prospects/track/click`;
  }
  if (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_PRIVATE_API_URL) {
    return `${process.env.NEXT_PUBLIC_PRIVATE_API_URL.replace(/\/+$/, '')}/api/prospects/track/click`;
  }
  return DEFAULT_PROSPECT_TRACK_ENDPOINT;
}

/**
 * Record a prospect landing page visit to NX Private API
 */
export async function trackProspectVisit(
  pid: string,
  eid?: string | null,
  options: TrackVisitOptions = {}
): Promise<void> {
  if (typeof window === 'undefined' || !pid) return;

  // Only track real people, not automated bots/scanners
  if (isAutomatedCrawlerOrBot()) return;

  const trackKey = `${TRACKED_KEY_PREFIX}${pid}_${window.location.pathname}`;
  if (sessionStorage.getItem(trackKey)) {
    // Already tracked in this session for this specific landing page
    return;
  }

  const endpointUrl = resolveProspectEndpoint(options.endpoint);
  const targetUrl = window.location.href;
  const trackingEndpoint = new URL(endpointUrl, window.location.origin);
  trackingEndpoint.searchParams.set('pid', pid);
  if (eid) {
    trackingEndpoint.searchParams.set('eid', eid);
  }
  trackingEndpoint.searchParams.set('action', 'pitch_open');
  trackingEndpoint.searchParams.set('verified', '1');
  trackingEndpoint.searchParams.set('url', targetUrl);

  let devId: string | undefined = undefined;
  try {
    devId = localStorage.getItem('_gld_dev_id') || undefined;
    if (devId) {
      trackingEndpoint.searchParams.set('fp', devId);
    }
  } catch {
    // Ignore storage access errors
  }

  const payload = {
    pid,
    eid: eid || null,
    action: 'pitch_open',
    verified: true,
    human: true,
    url: targetUrl,
    interaction: options.interactionType || 'active',
    fingerprintId: devId || undefined,
  };

  try {
    // Prefer fetch with keepalive: true to prevent cross-origin sendBeacon CORS credentials blocks
    await fetch(trackingEndpoint.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      mode: 'cors',
      keepalive: true,
    });
    sessionStorage.setItem(trackKey, 'true');
  } catch {
    try {
      // Fallback to sendBeacon with text/plain (CORS-safelisted simple request, no preflight required)
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        const blob = new Blob([JSON.stringify(payload)], { type: 'text/plain' });
        navigator.sendBeacon(trackingEndpoint.toString(), blob);
        sessionStorage.setItem(trackKey, 'true');
      }
    } catch {
      // Fail silently so user experience is never blocked
    }
  }
}

/**
 * Record a high-intent prospect contact button click (WhatsApp, Email enquiry, etc.)
 */
export async function trackProspectContactAction(
  pid: string,
  options: TrackContactOptions
): Promise<void> {
  if (typeof window === 'undefined' || !pid) return;

  const endpointUrl = resolveProspectEndpoint(options.endpoint);
  const targetUrl = window.location.href;
  const trackingEndpoint = new URL(endpointUrl, window.location.origin);
  trackingEndpoint.searchParams.set('pid', pid);
  trackingEndpoint.searchParams.set('action', 'contact_click');
  trackingEndpoint.searchParams.set('channel', options.channel);
  if (options.label) trackingEndpoint.searchParams.set('label', options.label);
  trackingEndpoint.searchParams.set('url', targetUrl);

  try {
    const devId = localStorage.getItem('_gld_dev_id');
    if (devId) {
      trackingEndpoint.searchParams.set('fp', devId);
    }
  } catch {
    // Ignore storage access errors
  }

  const payload = {
    pid,
    action: 'contact_click',
    channel: options.channel,
    label: options.label,
    target: options.target,
    message: options.message,
    url: targetUrl,
  };

  try {
    await fetch(trackingEndpoint.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      mode: 'cors',
      keepalive: true,
    });
  } catch {
    try {
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        const blob = new Blob([JSON.stringify(payload)], { type: 'text/plain' });
        navigator.sendBeacon(trackingEndpoint.toString(), blob);
      }
    } catch {
      // Fail silently so contact action is never interrupted
    }
  }
}

/**
 * Convenience helper to track contact click using current URL or stored prospect
 */
export async function trackCurrentProspectContact(
  options: TrackContactOptions
): Promise<void> {
  if (typeof window === 'undefined') return;
  const urlParams = new URLSearchParams(window.location.search);
  const pid =
    urlParams.get('pid') ||
    urlParams.get('p') ||
    getStoredProspect()?.id;

  if (pid && pid !== 'session_prospect') {
    return trackProspectContactAction(pid, options);
  }
}

/**
 * Replace placeholders like {{name}}, {{company}}, {{role}} in copy with tailored prospect values.
 */
export function interpolateProspectCopy(template: string, prospect: Prospect | null): string {
  if (!template) return '';
  if (!prospect) {
    return template
      .replace(/\{\{\s*name\s*\}\}/gi, '')
      .replace(/\{\{\s*company\s*\}\}/gi, 'Your Team')
      .replace(/\{\{\s*role\s*\}\}/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  let result = template;
  if (prospect.name) {
    result = result.replace(/\{\{\s*name\s*\}\}/gi, prospect.name);
  } else {
    result = result.replace(/\{\{\s*name\s*\}\}/gi, '');
  }

  if (prospect.company) {
    result = result.replace(/\{\{\s*company\s*\}\}/gi, prospect.company);
  } else {
    result = result.replace(/\{\{\s*company\s*\}\}/gi, 'Your Team');
  }

  if (prospect.role) {
    result = result.replace(/\{\{\s*role\s*\}\}/gi, prospect.role);
  } else {
    result = result.replace(/\{\{\s*role\s*\}\}/gi, '');
  }

  if (prospect.email) {
    result = result.replace(/\{\{\s*email\s*\}\}/gi, prospect.email);
  }

  return result.replace(/\s{2,}/g, ' ').trim();
}
