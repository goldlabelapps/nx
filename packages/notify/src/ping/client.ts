import { DEFAULT_PING_ENDPOINT, LOCAL_DEV_PING_ENDPOINT } from '../constants';
import { collectDeviceTelemetry, getUserInteracted } from './fingerprint';
import type { PingOptions, DeviceTelemetry, PingResult } from './types';

const SESSION_SENT_KEY = '_gld_ping_sent';
let isPingInProgress = false;

/**
 * Resolves the target ping endpoint, defaulting to `http://localhost:4000/api/notify/ping`
 * when running in local development unless a custom non-default endpoint is provided.
 */
export function resolvePingEndpoint(endpoint?: string): string {
  if (endpoint) {
    return endpoint;
  }

  const isLocalDev =
    (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development') ||
    (typeof window !== 'undefined' &&
      (window.location?.hostname === 'localhost' ||
        window.location?.hostname === '127.0.0.1'));

  if (isLocalDev) {
    return LOCAL_DEV_PING_ENDPOINT;
  }

  return DEFAULT_PING_ENDPOINT;
}

/**
 * Sends a device telemetry ping to the private notify ingestion API endpoint via POST.
 * Sends `apiKey` inside the JSON POST payload (as well as X-API-Key header).
 */
export async function sendPing(options: PingOptions): Promise<DeviceTelemetry | null> {
  if (typeof window === 'undefined') {
    return null;
  }

  const {
    apiKey,
    endpoint,
    metadata,
    force = false,
    waitForInteraction = false,
    onSuccess,
    onError,
  } = options;
  const targetEndpoint = resolvePingEndpoint(endpoint);

  if (!apiKey) {
    const err = new Error('[@goldlabelapps/notify] apiKey is required for sendPing.');
    onError?.(err);
    return null;
  }

  if (waitForInteraction && !getUserInteracted()) {
    return new Promise((resolve) => {
      const onFirstInteraction = () => {
        window.removeEventListener('pointerdown', onFirstInteraction);
        window.removeEventListener('keydown', onFirstInteraction);
        window.removeEventListener('scroll', onFirstInteraction);
        window.removeEventListener('touchstart', onFirstInteraction);
        resolve(sendPing({ ...options, waitForInteraction: false }));
      };
      window.addEventListener('pointerdown', onFirstInteraction, { once: true, passive: true });
      window.addEventListener('keydown', onFirstInteraction, { once: true, passive: true });
      window.addEventListener('scroll', onFirstInteraction, { once: true, passive: true });
      window.addEventListener('touchstart', onFirstInteraction, { once: true, passive: true });
    });
  }

  if (!force) {
    try {
      const storage = typeof window !== 'undefined' ? window.sessionStorage : (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
      if (storage && storage.getItem(SESSION_SENT_KEY) === 'true') {
        return null;
      }
    } catch {
      // sessionStorage restricted
    }
  }

  if (isPingInProgress) {
    return null;
  }

  isPingInProgress = true;

  try {
    let isSessionStart = false;
    try {
      const storage = typeof window !== 'undefined' ? window.sessionStorage : (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
      if (storage && storage.getItem(SESSION_SENT_KEY) !== 'true') {
        isSessionStart = true;
      }
    } catch {
      // sessionStorage restricted
    }

    const telemetry = await collectDeviceTelemetry(metadata);
    const payload: DeviceTelemetry = {
      apiKey,
      ...telemetry,
      isSessionStart,
    };

    const response = await fetch(targetEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
      },
      body: JSON.stringify(payload),
      keepalive: true,
    });

    if (!response.ok) {
      throw new Error(`[@goldlabelapps/notify] Ping request failed with status: ${response.status}`);
    }

    const resultData = (await response.json().catch(() => null)) as PingResult | null;

    try {
      const storage = typeof window !== 'undefined' ? window.sessionStorage : (typeof sessionStorage !== 'undefined' ? sessionStorage : null);
      storage?.setItem(SESSION_SENT_KEY, 'true');
    } catch {
      // ignore storage error
    }

    if (typeof window !== 'undefined') {
      if (resultData?.isNew) {
        try {
          window.dispatchEvent(
            new CustomEvent('notify:fingerprint-created', {
              detail: {
                result: resultData,
                telemetry: payload,
              },
            })
          );
        } catch {
          // ignore CustomEvent error
        }
      }
      if (resultData?.isRevisit) {
        try {
          window.dispatchEvent(
            new CustomEvent('notify:fingerprint-revisit', {
              detail: {
                result: resultData,
                telemetry: payload,
              },
            })
          );
        } catch {
          // ignore CustomEvent error
        }
      }
    }

    onSuccess?.(payload, resultData || undefined);
    return payload;
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    onError?.(error);
    return null;
  } finally {
    isPingInProgress = false;
  }
}

/**
 * Initializes device pinging in vanilla JavaScript / non-React environments.
 */
export function initPing(options: PingOptions): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  let intervalId: ReturnType<typeof setInterval> | null = null;
  let isCleanedUp = false;

  const startInterval = () => {
    if (isCleanedUp) return;
    if (options.intervalMs && options.intervalMs > 0 && !intervalId) {
      intervalId = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) {
          return;
        }
        void sendPing({ ...options, force: true, waitForInteraction: false });
      }, options.intervalMs);
    }
  };

  const trigger = () => {
    void sendPing(options).then((res) => {
      if (res && options.intervalMs) {
        startInterval();
      }
    });
  };

  const cleanup = () => {
    isCleanedUp = true;
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  if (document.readyState === 'loading') {
    const onLoaded = () => {
      trigger();
    };
    document.addEventListener('DOMContentLoaded', onLoaded, { once: true });
    return () => {
      document.removeEventListener('DOMContentLoaded', onLoaded);
      cleanup();
    };
  } else {
    trigger();
    return cleanup;
  }
}
