"use client";

import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Text } from "@cloudflare/kumo";
import { SiteHeader } from "./SiteHeader";
import { useLanguage } from "@/lib/i18n/LanguageContext";

function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-kumo-line bg-kumo-base" />
  );
}

export function MainShell({ children }: { children: ReactNode }) {
  const { t, urlLang } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col bg-kumo-canvas text-kumo-default">
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8"
      >
        {children}
      </main>

      <footer className="border-t border-kumo-line bg-kumo-base">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center sm:justify-start sm:text-left">
            <Text variant="secondary">
              © UI Design Prompt ·{" "}
              {urlLang === "zh" ? "原作者" : "Original by"}{" "}
              <a
                href="https://github.com/TonnyWong1052/UI-Prompt"
                target="_blank"
                rel="author external noopener nofollow"
                className="font-medium text-kumo-link hover:underline"
              >
                TonnyWong1052
              </a>{" "}
              ·{" "}
              <a
                href="https://www.uiprompt.site/"
                target="_blank"
                rel="external noopener nofollow"
                className="font-medium text-kumo-link hover:underline"
              >
                uiprompt.site
              </a>
            </Text>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link
              href={`/${urlLang}/styles`}
              className="text-kumo-subtle hover:text-kumo-link"
            >
              {t("nav.allStyles")}
            </Link>
            <Link
              href={`/${urlLang}/components`}
              className="text-kumo-subtle hover:text-kumo-link"
            >
              {t("nav.allComponents")}
            </Link>
            <a
              href="/sitemap.xml"
              className="text-kumo-subtle hover:text-kumo-link"
            >
              {urlLang === "zh" ? "站点地图" : "Sitemap"}
            </a>
            <Link
              href={`/${urlLang}/about`}
              className="text-kumo-subtle hover:text-kumo-link"
            >
              {t("nav.about")}
            </Link>
            <a
              href="https://github.com/TonnyWong1052/UI-Prompt"
              target="_blank"
              rel="external noopener nofollow"
              className="text-kumo-subtle hover:text-kumo-link"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
