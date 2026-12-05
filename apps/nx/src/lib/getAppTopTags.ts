import { videosConfig, featuresConfig } from "./nxConfig";
import type { TagItem } from "@goldlabelapps/theme";

function slugifyTag(t: string): string {
  return t
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function formatTagTitle(slug: string): string {
  if (slug === "cli") return "CLI";
  if (slug === "ai") return "AI";
  if (slug === "nx") return "NX";
  if (slug === "nx-monorepo") return "NX Monorepo";
  if (slug === "nextjs") return "Next.js";
  if (slug === "fastapi") return "FastAPI";

  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function getAppTopTags(): TagItem[] {
  const tagMap = new Map<string, { slug: string; name: string; count: number }>();

  if (videosConfig?.items) {
    videosConfig.items.forEach((v) => {
      v.tags?.forEach((t) => {
        const slug = slugifyTag(t);
        if (!slug) return;
        const existing = tagMap.get(slug);
        if (existing) {
          existing.count += 1;
        } else {
          tagMap.set(slug, { slug, name: t, count: 1 });
        }
      });
    });
  }

  if (featuresConfig?.items) {
    featuresConfig.items.forEach((f) => {
      f.tags?.forEach((t: string) => {
        const slug = slugifyTag(t);
        if (!slug) return;
        const existing = tagMap.get(slug);
        if (existing) {
          existing.count += 1;
        } else {
          tagMap.set(slug, { slug, name: t, count: 1 });
        }
      });
    });
  }

  return Array.from(tagMap.values())
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 5)
    .map((t) => ({
      label: t.name,
      slug: t.slug,
      count: t.count,
    }));
}
