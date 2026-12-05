import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMarkdownBySlug, getAllMarkdown, getMarkdownStaticSlugs } from "@/lib/markdown";
import { MarkdownLayout } from "@/components/markdown/MarkdownLayout";
import { MarkdownContent } from "@/components/markdown/MarkdownContent";
import { siteConfig } from "@/lib/nxConfig";
import { getFeaturedImageUrl } from "@/lib/images";

interface PageProps {
  params: Promise<{
    slug: string[];
  }>;
}

export async function generateStaticParams() {
  return getMarkdownStaticSlugs();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getMarkdownBySlug(slug);

  if (!guide) {
    return {
      title: `Guide Not Found — ${siteConfig.brand.name}`,
    };
  }

  const title = `${guide.title} | ${siteConfig.brand.name} Docs`;
  const description = guide.description || siteConfig.metadata.tagline;
  const featuredImageUrl = getFeaturedImageUrl({
    image: guide.image || guide.smartImage,
    slug: guide.cleanSlug,
    tags: guide.tags,
    category: guide.category,
  });

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      siteName: siteConfig.brand.name,
      url: `${siteConfig.metadata.siteUrl}/${guide.cleanSlug}`,
      images: [
        {
          url: featuredImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [featuredImageUrl],
    },
  };
}

export default async function HowToSlugPage({ params }: PageProps) {
  const { slug } = await params;
  const guide = getMarkdownBySlug(slug);

  if (!guide) {
    notFound();
  }

  const allGuides = getAllMarkdown();

  return (
    <MarkdownLayout guides={allGuides} currentGuide={guide}>
      <MarkdownContent content={guide.content} hideFirstH1 filePath={guide.filePath} />
    </MarkdownLayout>
  );
}
