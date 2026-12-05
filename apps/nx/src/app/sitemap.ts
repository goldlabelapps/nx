import type { MetadataRoute } from "next";
import { nxConfig } from "@/lib/nxConfig";
import { getAppTopTags } from "@/lib/getAppTopTags";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = nxConfig.url || "https://notheretofuckspiders.art";
  const topTags = getAppTopTags();

  const routes = [
    "",
    "/developer/developer-guide",
    "/developer/installation",
    "/developer/agentic-ai-workflows",
    "/developer/git",
    "/legal/privacy-policy",
    "/legal/terms-of-service",
    "/legal/security-and-guidelines",
  ].map((route) => ({
    url: `${baseUrl.replace(/\/$/, "")}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const tagRoutes = topTags.map((t) => ({
    url: `${baseUrl.replace(/\/$/, "")}/tag/${t.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...routes, ...tagRoutes];
}
