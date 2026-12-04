import type { Metadata } from "next";
import TagIndexPage from "@/app/tag/page";
import { siteConfig } from "@/lib/nxConfig";
import { getFeaturedImageUrl } from "@/lib/images";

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
    url: `${siteConfig.metadata.siteUrl}/tags`,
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

export default TagIndexPage;
