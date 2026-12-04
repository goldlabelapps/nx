import { test } from "@playwright/test";

/**
 * Link Checker E2E Test
 *
 * Crawls internal links starting from the home page ('/').
 * Tracks visited paths to avoid infinite loops and stops when all reachable
 * internal links have been checked or a broken link is encountered.
 */
test.describe("Internal Link Checker", () => {
  test("crawls home page and follows all internal links for broken URLs", async ({ page, baseURL }) => {
    test.setTimeout(120000); // 2 minute timeout for full site crawl

    const visited = new Set<string>();
    const queue: string[] = ["/"];
    const brokenLinks: Array<{ source: string; target: string; status: number | string }> = [];

    // Protocol / pattern filters to ignore
    const shouldIgnoreHref = (href: string) => {
      if (!href) return true;
      if (href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) return true;
      if (href.startsWith("#")) return true; // In-page anchor
      return false;
    };

    const normalizePath = (urlStr: string): string => {
      try {
        const parsed = new URL(urlStr, baseURL);
        // Remove trailing slash except for root
        let pathname = parsed.pathname;
        if (pathname.length > 1 && pathname.endsWith("/")) {
          pathname = pathname.slice(0, -1);
        }
        return pathname + parsed.search;
      } catch {
        return urlStr;
      }
    };

    console.log(`\n🔗 Starting internal link check from ${baseURL || "http://127.0.0.1:3000"}...\n`);

    while (queue.length > 0) {
      const currentPath = queue.shift()!;
      const normalizedCurrent = normalizePath(currentPath);

      if (visited.has(normalizedCurrent)) {
        continue;
      }
      visited.add(normalizedCurrent);

      const targetUrl = new URL(currentPath, baseURL).toString();

      await test.step(`Checking page: ${normalizedCurrent}`, async () => {
        let response;
        try {
          response = await page.goto(targetUrl, { waitUntil: "domcontentloaded" });
        } catch (err) {
          brokenLinks.push({
            source: "Navigation",
            target: currentPath,
            status: err instanceof Error ? err.message : String(err),
          });
          console.error(`❌ Broken link/Navigation error on ${currentPath}:`, err);
          return;
        }

        const status = response ? response.status() : 0;
        if (status >= 400) {
          brokenLinks.push({
            source: "HTTP Status",
            target: currentPath,
            status,
          });
          console.error(`❌ Broken link detected: ${currentPath} returned HTTP ${status}`);
          return;
        }

        console.log(`✅ [${visited.size}] Visited: ${normalizedCurrent} (HTTP ${status})`);

        // Find all anchor tags on the current page
        const anchorData = await page.locator("a[href]").evaluateAll((anchors: HTMLAnchorElement[]) =>
          anchors.map((a) => ({
            href: a.getAttribute("href") || "",
            text: (a.textContent || "").trim().slice(0, 40),
          }))
        );

        for (const { href } of anchorData) {
          if (shouldIgnoreHref(href)) continue;

          try {
            const resolved = new URL(href, targetUrl);
            const baseOrigin = new URL(baseURL || "http://127.0.0.1:3000").origin;

            // Only queue internal links
            if (resolved.origin === baseOrigin) {
              const cleanPath = normalizePath(resolved.pathname + resolved.search);
              if (!visited.has(cleanPath) && !queue.includes(cleanPath)) {
                queue.push(cleanPath);
              }
            }
          } catch {
            // Invalid URL format
          }
        }
      });

      // Stop immediately on broken link to allow iterative fixing
      if (brokenLinks.length > 0) {
        break;
      }
    }

    if (brokenLinks.length > 0) {
      const report = brokenLinks
        .map((b) => `- Broken link on "${b.target}" (Source: ${b.source}, Status/Error: ${b.status})`)
        .join("\n");
      throw new Error(`Found ${brokenLinks.length} broken link(s):\n${report}`);
    } else {
      console.log(`\n🎉 Link check complete! Crawled ${visited.size} internal pages with 0 broken links.\n`);
    }
  });
});
