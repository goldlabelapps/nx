import { NextResponse } from "next/server";
import { nxConfig, footerConfig } from "@/lib/nxConfig";
import { getAppTopTags } from "@/lib/getAppTopTags";
import { resolveAppSocialLinks, resolveAppContactLinks } from "@goldlabelapps/theme";

export const dynamic = "force-static";

export async function GET() {
  const topTags = getAppTopTags();
  const socialLinks = resolveAppSocialLinks(nxConfig);
  const contactLinks = resolveAppContactLinks(nxConfig);

  return NextResponse.json({
    app: nxConfig.name,
    tagline: nxConfig.tagline,
    url: nxConfig.url,
    generatedAt: new Date().toISOString(),
    footer: {
      tagline: footerConfig.tagline,
      topTags,
      socialLinks,
      contactLinks,
      bottomLinks: footerConfig.bottomLinks,
    },
  });
}
