import React from "react";
import { AppRouterLink as Link } from "@goldlabelapps/uberedux";
import { footerConfig, nxConfig } from "@/lib/nxConfig";
import GitHubIcon from "@mui/icons-material/GitHub";
import {
  NXLiveApps,
  NXTagsColumn,
  DocsCol,
  NXContactColumn,
  FooterWrapper,
  resolveAppContactLinks,
} from "@goldlabelapps/theme";

export function Footer() {
  const contactLinks = resolveAppContactLinks(nxConfig);

  return (
    <FooterWrapper>
      <footer className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs sm:text-sm transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          {/* Footer Link Columns */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 pb-8 sm:pb-10">
            <NXLiveApps />
            <NXTagsColumn />
            <DocsCol />
            <NXContactColumn links={contactLinks} />
          </div>

          {/* Bottom Legal Bar */}
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {footerConfig.bottomLinks.map((item, idx) => (
                <Link
                  key={idx}
                  href={item.href}
                  className="hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <a
              href={nxConfig.social?.github || "https://github.com/goldlabelapps/nx"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Repository"
              className="inline-flex items-center justify-center rounded-full p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
            >
              <GitHubIcon fontSize="small" />
            </a>
          </div>
        </div>
      </footer>
    </FooterWrapper>
  );
}
