import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const appDir = path.resolve(import.meta.dirname, "../..");

describe("Template Distribution & Assets", () => {
  it("verifies Next.js core application files exist", () => {
    const coreFiles = [
      "package.json",
      "project.json",
      "next.config.ts",
      "tsconfig.json",
    ];

    for (const file of coreFiles) {
      const filePath = path.join(appDir, file);
      expect(fs.existsSync(filePath)).toBe(true);
    }
  });

  it("verifies public documentation chapters exist", () => {
    const docChapters = [
      "public/md/developer/developer-guide.md",
      "public/md/legal/privacy-policy.md",
      "public/md/legal/terms-of-service.md",
    ];

    for (const doc of docChapters) {
      const filePath = path.join(appDir, doc);
      expect(fs.existsSync(filePath)).toBe(true);
    }
  });
});
