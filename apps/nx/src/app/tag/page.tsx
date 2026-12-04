import type { Metadata } from "next";
import { profileData } from "@/data/profileData";
import { getAllMarkdown } from "@/lib/markdown";
import { videosConfig, siteConfig } from "@/lib/nxConfig";
import { getFeaturedImageUrl } from "@/lib/images";
import { FeaturedImage } from "@goldlabelapps/theme";
import { AppRouterLink as Link } from "@goldlabelapps/uberedux";
import { Tag as TagIcon, FolderTree, Hash } from "lucide-react";

function slugifyTag(t: string): string {
  return t
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function formatTagTitle(slug: string): string {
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

const CATEGORY_NAMES: Record<string, string> = {
  ai: "AI & Agentic Systems",
  core: "Core & Languages",
  frontend: "Frontend & UI",
  backend: "Backend & APIs",
  database: "Databases & Storage",
  cloud: "Cloud & Infrastructure",
  devops: "DevOps & Tooling",
  guide: "Docs",
  legacy: "Legacy Technologies & Web Eras",
  other: "Other Topics",
};

const CATEGORY_ORDER = [
  "ai",
  "core",
  "frontend",
  "backend",
  "database",
  "cloud",
  "devops",
  "guide",
  "legacy",
  "other",
];

const tagIndexTitle = `All Tags — ${siteConfig.brand.name}`;
const tagIndexDesc = "Browse guides, documentation, skills, and projects by topic tag.";
const featuredImageUrl = getFeaturedImageUrl({ slug: "nx" });

export const metadata: Metadata = {
  title: tagIndexTitle,
  description: tagIndexDesc,
  openGraph: {
    title: tagIndexTitle,
    description: tagIndexDesc,
    type: "website",
    siteName: siteConfig.brand.name,
    url: `${siteConfig.metadata.siteUrl}/tag`,
    images: [
      {
        url: featuredImageUrl,
        width: 1200,
        height: 630,
        alt: tagIndexTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: tagIndexTitle,
    description: tagIndexDesc,
    images: [featuredImageUrl],
  },
};

export default async function TagIndexPage() {
  const tagMap = new Map<string, { slug: string; name: string; count: number; category: string; description?: string }>();

  // Profile tags
  profileData.tags.forEach((t) => {
    tagMap.set(t.slug, {
      slug: t.slug,
      name: t.name,
      count: 0,
      category: t.category || "other",
      description: t.description,
    });
  });

  // Collect guide tags
  const guides = getAllMarkdown();
  guides.forEach((g) => {
    g.tags?.forEach((t) => {
      const slug = slugifyTag(t);
      if (!slug) return;
      const existing = tagMap.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        tagMap.set(slug, {
          slug,
          name: formatTagTitle(slug),
          count: 1,
          category: "guide",
        });
      }
    });
  });

  // Collect role skills & keywords
  profileData.roles.forEach((r) => {
    r.skills.forEach((s) => {
      const slug = slugifyTag(s);
      if (!slug) return;
      const existing = tagMap.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        tagMap.set(slug, {
          slug,
          name: formatTagTitle(slug),
          count: 1,
          category: "devops",
        });
      }
    });
  });

  // Collect video tags
  videosConfig.items.forEach((v) => {
    v.tags?.forEach((t) => {
      const slug = slugifyTag(t);
      if (!slug) return;
      const existing = tagMap.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        tagMap.set(slug, {
          slug,
          name: formatTagTitle(slug),
          count: 1,
          category: "other",
        });
      }
    });
  });

  const allTags = Array.from(tagMap.values()).sort((a, b) => a.name.localeCompare(b.name));

  // Group tags by category
  const categoriesMap = new Map<string, typeof allTags>();
  allTags.forEach((t) => {
    const cat = t.category in CATEGORY_NAMES ? t.category : "other";
    const existing = categoriesMap.get(cat) || [];
    existing.push(t);
    categoriesMap.set(cat, existing);
  });

  const activeCategories = CATEGORY_ORDER.filter((cat) => (categoriesMap.get(cat)?.length || 0) > 0);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 sm:pt-24 pb-12 px-4">
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <FeaturedImage slug="nx" height={240} />
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800">
            <TagIcon className="w-3.5 h-3.5" />
            <span>Tag Directory</span>
          </div>

          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">
            Browse by Topic & Technology
          </h1>

          <p className="text-lg text-slate-600 dark:text-slate-300">
            Explore guides, documentation, skills, and projects categorized by topic tag. Total {allTags.length} topics available.
          </p>

          {/* Quick jump links */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            {activeCategories.map((cat) => (
              <a
                key={cat}
                href={`#cat-${cat}`}
                className="text-xs font-medium px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                {CATEGORY_NAMES[cat]} ({categoriesMap.get(cat)?.length})
              </a>
            ))}
          </div>
        </div>

        {/* Organized Category Sections */}
        <div className="space-y-8">
          {activeCategories.map((cat) => {
            const tags = categoriesMap.get(cat) || [];
            return (
              <div key={cat} id={`cat-${cat}`} className="space-y-4 scroll-mt-24">
                <div className="flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                  <FolderTree className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {CATEGORY_NAMES[cat]}
                  </h2>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                    {tags.length}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {tags.map((t) => (
                    <Link
                      key={t.slug}
                      href={`/tag/${t.slug}`}
                      className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-indigo-500 dark:hover:border-indigo-500 transition-all flex flex-col justify-between group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Hash className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span className="font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {t.name}
                          </span>
                        </div>
                        {t.count > 0 && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            {t.count} {t.count === 1 ? "item" : "items"}
                          </span>
                        )}
                      </div>
                      {t.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                          {t.description}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
