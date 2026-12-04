import FingerprintJS from '@fingerprintjs/fingerprintjs';
import { UAParser } from 'ua-parser-js';
import type {
  DeviceTelemetry,
  PingMetadata,
  FingerprintData,
  UAParserBrowser,
  UAParserOS,
  UAParserDevice,
  UAParserCPU,
  UAParserEngine,
  PageMetadata,
} from './types';

const STORAGE_KEY = '_gld_dev_id';
let inMemoryDeviceId: string | null = null;
let hasUserInteracted = false;
let fpPromise: ReturnType<typeof FingerprintJS.load> | null = null;

if (typeof window !== 'undefined') {
  const onInteraction = () => {
    hasUserInteracted = true;
    window.removeEventListener('pointerdown', onInteraction);
    window.removeEventListener('keydown', onInteraction);
    window.removeEventListener('scroll', onInteraction);
    window.removeEventListener('touchstart', onInteraction);
  };
  window.addEventListener('pointerdown', onInteraction, { once: true, passive: true });
  window.addEventListener('keydown', onInteraction, { once: true, passive: true });
  window.addEventListener('scroll', onInteraction, { once: true, passive: true });
  window.addEventListener('touchstart', onInteraction, { once: true, passive: true });
}

/**
 * Returns true if the user has performed any input interaction on the page.
 */
export function getUserInteracted(): boolean {
  return hasUserInteracted;
}

/**
 * Retrieves or generates a persistent device UUID.
 * Falls back to memory storage if localStorage is unavailable or blocked.
 */
export function getPersistentDeviceId(): string {
  if (typeof window === 'undefined') {
    return 'ssr-pending';
  }

  try {
    const existing = window.localStorage.getItem(STORAGE_KEY);
    if (existing) {
      return existing;
    }
  } catch {
    // localStorage restricted / cookies blocked
  }

  if (inMemoryDeviceId) {
    return inMemoryDeviceId;
  }

  let newId: string;
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    newId = crypto.randomUUID();
  } else {
    newId = 'dev_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, newId);
  } catch {
    inMemoryDeviceId = newId;
  }

  return newId;
}

/**
 * Loads FingerprintJS agent singleton.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getFingerprintAgent(): Promise<any> | null {
  if (typeof window === 'undefined') return null;
  if (!fpPromise) {
    try {
      fpPromise = FingerprintJS.load();
    } catch {
      fpPromise = null;
    }
  }
  return fpPromise;
}

/**
 * Retrieves visitor identification data from FingerprintJS (fingerprint.com).
 * Returns null if running in SSR or blocked by browser security.
 */
export async function getFingerprintData(): Promise<FingerprintData | null> {
  if (typeof window === 'undefined') return null;

  try {
    const fpAgent = await getFingerprintAgent();
    if (fpAgent) {
      const result = await fpAgent.get();
      return {
        visitorId: result.visitorId,
        confidence: result.confidence
          ? {
              score: result.confidence.score,
              comment: result.confidence.comment,
            }
          : undefined,
        visitorFound: result.visitorFound,
      };
    }
  } catch {
    // Blocked by ad-blocker or CSP
  }

  return null;
}

/**
 * Parses user agent string using UAParser to extract rich browser, OS, device, engine, and CPU details.
 */
export function parseUserAgent(uaString?: string): {
  browser: UAParserBrowser;
  os: UAParserOS;
  device: UAParserDevice;
  cpu: UAParserCPU;
  engine: UAParserEngine;
} {
  try {
    const rawUa = uaString || (typeof navigator !== 'undefined' ? navigator.userAgent : '');
    const parser = new UAParser(rawUa);
    const result = parser.getResult();

    let deviceType = result.device.type;
    let deviceVendor = result.device.vendor;
    let deviceModel = result.device.model;
    const osName = result.os.name;

    if (!deviceType) {
      if (/mobi|iphone|ipod|android.*mobile/i.test(rawUa)) {
        deviceType = 'mobile';
      } else if (/ipad|tablet|android(?!.*mobile)/i.test(rawUa)) {
        deviceType = 'tablet';
      } else if (
        osName &&
        ['macOS', 'Windows', 'Linux', 'Ubuntu', 'Fedora', 'CentOS', 'Chrome OS'].includes(osName)
      ) {
        deviceType = 'desktop';
      } else if (
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(pointer: fine)').matches
      ) {
        deviceType = 'desktop';
      }
    }

    if (!deviceVendor) {
      if (osName === 'macOS' || osName === 'iOS') {
        deviceVendor = 'Apple';
      } else if (osName === 'Windows') {
        deviceVendor = 'Microsoft';
      }
    }

    if (!deviceModel) {
      if (osName === 'macOS') {
        deviceModel = 'Macintosh';
      } else if (osName === 'Windows') {
        deviceModel = 'PC';
      }
    }

    let cpuArch = result.cpu.architecture;
    if (!cpuArch) {
      if (/arm64|aarch64/i.test(rawUa)) {
        cpuArch = 'arm64';
      } else if (/x86_64|x86-64|Win64|x64|amd64|WOW64|Intel/i.test(rawUa)) {
        cpuArch = 'amd64';
      } else if (/arm/i.test(rawUa)) {
        cpuArch = 'arm';
      } else if (
        typeof navigator !== 'undefined' &&
        (navigator.platform === 'MacIntel' || navigator.platform === 'Win32')
      ) {
        cpuArch = 'amd64';
      }
    }

    let engineName = result.engine.name;
    let engineVersion = result.engine.version;
    if (!engineName) {
      if (
        result.browser.name &&
        ['Chrome', 'Chromium', 'Edge', 'Opera', 'Brave', 'Vivaldi', 'Mobile Chrome'].includes(
          result.browser.name
        )
      ) {
        engineName = 'Blink';
        engineVersion = result.browser.version;
      } else if (
        result.browser.name &&
        ['Firefox', 'Mobile Firefox'].includes(result.browser.name)
      ) {
        engineName = 'Gecko';
        engineVersion = result.browser.version;
      } else if (
        result.browser.name &&
        ['Safari', 'Mobile Safari'].includes(result.browser.name)
      ) {
        engineName = 'WebKit';
      }
    }

    return {
      browser: {
        name: result.browser.name,
        version: result.browser.version,
        major: result.browser.major,
        type: result.browser.type,
      },
      os: {
        name: result.os.name,
        version: result.os.version,
      },
      device: {
        vendor: deviceVendor,
        model: deviceModel,
        type: deviceType,
      },
      cpu: {
        architecture: cpuArch,
      },
      engine: {
        name: engineName,
        version: engineVersion,
      },
    };
  } catch {
    return {
      browser: {},
      os: {},
      device: {},
      cpu: {},
      engine: {},
    };
  }
}

/**
 * Detects if a GPU renderer string belongs to a software rasterizer often used in headless/bot environments.
 */
export function isSoftwareGpu(vendor?: string, renderer?: string): boolean {
  const text = `${vendor || ''} ${renderer || ''}`.toLowerCase();
  return /swiftshader|llvmpipe|software rasterizer|microsoft basic render|mesa offscreen|google inc\.\s*\(google\)/i.test(
    text
  );
}

let cachedGpuInfo: { vendor?: string; renderer?: string; isSoftwareRenderer?: boolean } | null = null;

function getGpuInfo(): { vendor?: string; renderer?: string; isSoftwareRenderer?: boolean } {
  if (typeof document === 'undefined') return {};
  if (cachedGpuInfo) return cachedGpuInfo;

  let gl: WebGLRenderingContext | RenderingContext | null = null;
  try {
    const canvas = document.createElement('canvas');
    gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl && gl instanceof WebGLRenderingContext) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        const vendor = gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) || undefined;
        const renderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || undefined;
        const software = isSoftwareGpu(vendor, renderer);
        cachedGpuInfo = {
          vendor,
          renderer,
          isSoftwareRenderer: software,
        };
        return cachedGpuInfo;
      }
    }
  } catch {
    // WebGL unsupported or restricted
  } finally {
    if (gl && 'getExtension' in gl && typeof gl.getExtension === 'function') {
      try {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        // Ignore context release errors
      }
    }
  }

  cachedGpuInfo = {};
  return cachedGpuInfo;
}

function getCanvasSignature(): string {
  if (typeof document === 'undefined') return '';

  try {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 60;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f60';
    ctx.fillRect(120, 1, 62, 20);

    ctx.fillStyle = '#069';
    ctx.font = '15px "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillText('Goldlabel Device Ping \ud83d\udd12 \u26a1', 4, 18);

    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.font = '16px monospace';
    ctx.fillText('entropy-canvas-signature', 4, 40);

    return canvas.toDataURL();
  } catch {
    return '';
  }
}

/**
 * Generates a stateless hardware and browser environment fingerprint hash.
 */
export async function generateDeviceFingerprint(): Promise<string> {
  if (typeof window === 'undefined') {
    return 'ssr-fingerprint';
  }

  const entropyComponents: string[] = [];

  entropyComponents.push(
    `screen:${window.screen?.width}x${window.screen?.height}x${window.screen?.colorDepth}`
  );
  entropyComponents.push(`dpr:${window.devicePixelRatio || 1}`);

  const nav = typeof window !== 'undefined' ? (window.navigator as Navigator & { deviceMemory?: number }) : undefined;
  entropyComponents.push(`cores:${nav?.hardwareConcurrency || 'na'}`);
  entropyComponents.push(`memory:${nav?.deviceMemory || 'na'}`);
  entropyComponents.push(`touch:${nav?.maxTouchPoints || 0}`);

  const tz = Intl?.DateTimeFormat?.().resolvedOptions()?.timeZone || '';
  entropyComponents.push(`tz:${tz}`);
  entropyComponents.push(`lang:${nav?.language || ''}`);

  entropyComponents.push(`ua:${nav?.userAgent || ''}`);
  entropyComponents.push(`plat:${nav?.platform || ''}`);

  const gpu = getGpuInfo();
  if (gpu.vendor || gpu.renderer) {
    entropyComponents.push(`gpu:${gpu.vendor}~${gpu.renderer}`);
  }

  const canvasSig = getCanvasSignature();
  if (canvasSig) {
    entropyComponents.push(`canvas:${canvasSig}`);
  }

  const combined = entropyComponents.join('###');

  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const buffer = new TextEncoder().encode(combined);
      const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Web Crypto subtle unavailable fallback
  }

  let hash = 2166136261;
  for (let i = 0; i < combined.length; i++) {
    hash ^= combined.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return 'fallback_' + (hash >>> 0).toString(16);
}

/**
 * Safely extracts meta tags and page metadata from the active browser document.
 */
export function collectPageMetadata(): PageMetadata | undefined {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return undefined;
  }

  const getMeta = (selector: string): string | undefined => {
    try {
      const el = document.querySelector(selector);
      return el?.getAttribute('content')?.trim() || undefined;
    } catch {
      return undefined;
    }
  };

  const getLink = (selector: string): string | undefined => {
    try {
      const el = document.querySelector(selector);
      return el?.getAttribute('href')?.trim() || undefined;
    } catch {
      return undefined;
    }
  };

  const title = document.title?.trim() || getMeta('meta[property="og:title"]') || undefined;
  const description =
    getMeta('meta[name="description"]') || getMeta('meta[property="og:description"]') || undefined;
  const keywords = getMeta('meta[name="keywords"]') || undefined;
  const canonical = getLink('link[rel="canonical"]') || undefined;
  const url = window.location?.href || undefined;
  const path = window.location?.pathname || undefined;
  const search = window.location?.search || undefined;
  const referrer = document.referrer?.trim() || undefined;
  const ogTitle = getMeta('meta[property="og:title"]') || undefined;
  const ogDescription = getMeta('meta[property="og:description"]') || undefined;
  const ogImage = getMeta('meta[property="og:image"]') || undefined;
  const twitterImage =
    getMeta('meta[name="twitter:image"]') || getMeta('meta[property="twitter:image"]') || undefined;
  const metaImage =
    getMeta('meta[name="image"]') ||
    getMeta('meta[name="featured-image"]') ||
    getMeta('meta[property="featured:image"]') ||
    undefined;
  const featuredImage = ogImage || twitterImage || metaImage || undefined;
  const ogType = getMeta('meta[property="og:type"]') || undefined;

  const linkFavicon =
    (document.querySelector('link[rel="icon"]') as HTMLLinkElement)?.href ||
    (document.querySelector('link[rel="shortcut icon"]') as HTMLLinkElement)?.href ||
    (document.querySelector('link[rel*="icon"]') as HTMLLinkElement)?.href ||
    (document.querySelector('link[rel="apple-touch-icon"]') as HTMLLinkElement)?.href ||
    getLink('link[rel="icon"]') ||
    getLink('link[rel="shortcut icon"]') ||
    getLink('link[rel*="icon"]') ||
    undefined;

  let resolvedFavicon = linkFavicon;
  if (resolvedFavicon && !resolvedFavicon.startsWith('http://') && !resolvedFavicon.startsWith('https://')) {
    if (typeof window !== 'undefined' && window.location?.origin) {
      try {
        resolvedFavicon = new URL(resolvedFavicon, window.location.origin).href;
      } catch {
        // ignore invalid URL
      }
    }
  }
  if (!resolvedFavicon && typeof window !== 'undefined' && window.location?.origin) {
    resolvedFavicon = `${window.location.origin}/png/favicon.png`;
  }

  const raw: PageMetadata = {
    title,
    description,
    keywords,
    canonical,
    url,
    path,
    search,
    referrer,
    ogTitle,
    ogDescription,
    ogImage,
    ogType,
    featuredImage,
    image: featuredImage,
    favicon: resolvedFavicon,
  };

  const cleaned: PageMetadata = {};
  for (const [key, val] of Object.entries(raw)) {
    if (val !== undefined && val !== '') {
      cleaned[key] = val;
    }
  }

  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

/**
 * Collects complete device telemetry payload combining Fingerprint.com, UAParser, and hardware entropy.
 */
export async function collectDeviceTelemetry(metadata?: PingMetadata): Promise<DeviceTelemetry> {
  const deviceId = getPersistentDeviceId();
  const [localFingerprint, fpData] = await Promise.all([
    generateDeviceFingerprint(),
    getFingerprintData(),
  ]);

  const nav =
    typeof window !== 'undefined'
      ? (window.navigator as Navigator & { deviceMemory?: number; webdriver?: boolean })
      : ({} as Partial<Navigator & { deviceMemory?: number; webdriver?: boolean }>);
  const scr = typeof window !== 'undefined' ? window.screen : ({} as Partial<Screen>);
  const gpu = getGpuInfo();
  const isSoftware = Boolean(gpu.isSoftwareRenderer);
  const isWebdriver = Boolean(nav.webdriver);
  const hasInteracted = getUserInteracted();
  const visibilityState = typeof document !== 'undefined' ? document.visibilityState : undefined;
  const page = collectPageMetadata();

  const userAgent = nav.userAgent || '';
  const parsedUA = parseUserAgent(userAgent);

  const primaryFingerprint = fpData?.visitorId || localFingerprint;

  return {
    deviceId,
    fingerprint: primaryFingerprint,
    visitorId: fpData?.visitorId,
    fingerprintjs: fpData || undefined,
    screen: {
      width: scr.width || 0,
      height: scr.height || 0,
      colorDepth: scr.colorDepth || 0,
      pixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
      orientation: scr.orientation?.type,
    },
    hardware: {
      cores: nav.hardwareConcurrency,
      memory: nav.deviceMemory,
      maxTouchPoints: nav.maxTouchPoints || 0,
    },
    locale: {
      language: nav.language || '',
      languages: nav.languages || [],
      timezone: Intl?.DateTimeFormat?.().resolvedOptions()?.timeZone || '',
    },
    browser: {
      name: parsedUA.browser.name,
      version: parsedUA.browser.version,
      major: parsedUA.browser.major,
      type: parsedUA.browser.type,
      userAgent,
      platform: nav.platform || '',
      vendor: nav.vendor,
      cookiesEnabled: nav.cookieEnabled ?? true,
      webdriver: isWebdriver,
    },
    os: parsedUA.os.name ? parsedUA.os : undefined,
    device:
      parsedUA.device.vendor || parsedUA.device.model || parsedUA.device.type
        ? parsedUA.device
        : undefined,
    cpu: parsedUA.cpu.architecture ? parsedUA.cpu : undefined,
    engine: parsedUA.engine.name ? parsedUA.engine : undefined,
    gpu: gpu.vendor || gpu.renderer ? gpu : undefined,
    botSignals: {
      webdriver: isWebdriver,
      isSoftwareRenderer: isSoftware,
      hasInteracted,
      visibilityState,
    },
    metadata: {
      ...(page?.title ? { title: page.title } : {}),
      ...(page?.path ? { path: page.path } : {}),
      ...(page?.description ? { description: page.description } : {}),
      ...(page?.referrer ? { referrer: page.referrer } : {}),
      ...(page?.featuredImage ? { featuredImage: page.featuredImage } : {}),
      ...(page?.favicon ? { favicon: page.favicon } : {}),
      ...(metadata || {}),
    },
    page,
    clientTimestamp: new Date().toISOString(),
  };
}
