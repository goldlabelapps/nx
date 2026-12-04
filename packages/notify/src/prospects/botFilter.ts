/**
 * Bot & automated crawler detector. Returns true if running in an automated environment
 * (e.g. Selenium, Puppeteer, Playwright, Chrome DevTools Protocol, or security scanner).
 */
export function isAutomatedCrawlerOrBot(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true;

  // W3C standard WebDriver flag (Selenium, Puppeteer, Playwright, Headless Chrome)
  if (navigator.webdriver) return true;

  // Global properties injected by automation frameworks
  const win = window as unknown as Record<string, unknown>;
  if (
    win.__playwright ||
    win.__puppeteer ||
    win._phantom ||
    win.callPhantom ||
    win.__nightmare ||
    win.Cypress
  ) {
    return true;
  }

  // Common headless / security scanner user agents
  const ua = navigator.userAgent || '';
  if (
    /headlesschrome|phantomjs|puppeteer|playwright|selenium|safelinks|barracuda|proofpoint|mimecast|virustotal/i.test(
      ua
    )
  ) {
    return true;
  }

  return false;
}
