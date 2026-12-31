"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Button,
  DropdownMenu,
  LayerDialog,
  Text,
  Tooltip,
} from "@cloudflare/kumo";
import {
  Check,
  Desktop,
  Globe,
  List,
  MagnifyingGlass,
  Moon,
  Sun,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useTheme, type ThemeMode } from "@/components/providers/ThemeProvider";

const GlobalCommandPalette = dynamic(
  () =>
    import("./GlobalCommandPalette").then((m) => ({
      default: m.GlobalCommandPalette,
    })),
  { ssr: false }
);

export function SiteHeader() {
  const pathname = usePathname() || "/en";
  const searchParams = useSearchParams();
  const { t, urlLang, getAlternateLangHref } = useLanguage();
  const { mode, setMode, systemTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteLoaded, setPaletteLoaded] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setHydrated(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Lightweight global Cmd+K / Ctrl+K shortcut before CommandPalette chunk loads
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteLoaded(true);
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navItems = [
    { href: `/${urlLang}/home`, label: t("nav.home") },
    { href: `/${urlLang}/styles`, label: t("nav.allStyles") },
    { href: `/${urlLang}/components`, label: t("nav.allComponents") },
    { href: `/${urlLang}/about`, label: t("nav.about") },
  ];

  const isNavActive = (item: (typeof navItems)[number]) => {
    if (item.href.endsWith("/home")) {
      return pathname === `/${urlLang}` || pathname === `/${urlLang}/home`;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const search = searchParams.toString();
  const alternateLangHref = getAlternateLangHref(pathname, search);

  const systemLabel =
    urlLang === "zh"
      ? `跟随系统（${systemTheme === "dark" ? "深色" : "浅色"}）`
      : `System (${systemTheme === "dark" ? "Dark" : "Light"})`;

  const themeOptions: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
    { value: "light", label: urlLang === "zh" ? "浅色" : "Light", icon: Sun },
    { value: "dark", label: urlLang === "zh" ? "深色" : "Dark", icon: Moon },
    { value: "system", label: systemLabel, icon: Desktop },
  ];

  const displayMode = hydrated ? mode : "system";
  const CurrentThemeIcon =
    displayMode === "dark" ? Moon : displayMode === "light" ? Sun : Desktop;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-kumo-brand focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        {t("ui.skipNavigation") || "Skip to main content"}
      </a>

      <header className="sticky top-0 z-40 h-16 border-b border-kumo-line bg-kumo-base">
        <nav
          aria-label={t("ui.mainNavigation") || "Main navigation"}
          className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        >
          {/* Brand */}
          <Link
            href={`/${urlLang}/home`}
            className="flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kumo-brand"
            aria-label={t("ui.goToHomepage") || "Go to homepage"}
          >
            <Image
              src="/logo.png"
              alt={t("header.appName")}
              width={32}
              height={32}
              loading="eager"
              className="size-8 rounded-lg ring-1 ring-kumo-line"
            />
            <span className="text-base font-semibold text-kumo-strong">
              {t("header.appName")}
            </span>
          </Link>

          {/* Desktop nav */}
          <ul className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const active = isNavActive(item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex h-9 items-center rounded-md px-3 text-sm font-medium ${
                      active
                        ? "bg-kumo-tint text-kumo-link ring-1 ring-kumo-line"
                        : "text-kumo-subtle hover:bg-kumo-tint hover:text-kumo-default"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setPaletteLoaded(true);
                setPaletteOpen(true);
              }}
              aria-label={urlLang === "zh" ? "快速搜索" : "Quick search"}
            >
              <MagnifyingGlass size={16} aria-hidden="true" />
              <span className="hidden sm:inline text-kumo-subtle">
                {urlLang === "zh" ? "搜索..." : "Search..."}
              </span>
              <kbd className="hidden rounded border border-kumo-line bg-kumo-recessed px-1.5 py-0.5 font-mono text-[0.85em] text-kumo-subtle sm:inline">
                ⌘K
              </kbd>
            </Button>

            <Link href={alternateLangHref}>
              <Button
                variant="secondary"
                icon={<Globe size={16} aria-hidden="true" />}
                aria-label={
                  urlLang === "zh" ? "Switch to English" : "切换到简体中文"
                }
              >
                {urlLang === "zh" ? "EN" : "中文"}
              </Button>
            </Link>

            <DropdownMenu>
              <Tooltip
                content={
                  urlLang === "zh" ? "切换外观主题" : "Change color theme"
                }
                render={
                  <DropdownMenu.Trigger
                    render={
                      <Button
                        variant="secondary"
                        shape="square"
                        aria-label={
                          urlLang === "zh" ? "切换外观主题" : "Change color theme"
                        }
                      >
                        <CurrentThemeIcon size={16} aria-hidden="true" />
                      </Button>
                    }
                  />
                }
              />
              <DropdownMenu.Content align="end">
                <DropdownMenu.RadioGroup
                  value={mode}
                  onValueChange={(val) => setMode(val as ThemeMode)}
                >
                  {themeOptions.map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <DropdownMenu.RadioItem
                        key={opt.value}
                        value={opt.value}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="flex items-center gap-2">
                          <Icon size={15} aria-hidden="true" />
                          <span>{opt.label}</span>
                        </span>
                        {mode === opt.value && (
                          <Check
                            size={14}
                            className="text-kumo-link"
                            aria-hidden="true"
                          />
                        )}
                      </DropdownMenu.RadioItem>
                    );
                  })}
                </DropdownMenu.RadioGroup>
              </DropdownMenu.Content>
            </DropdownMenu>

            <Button
              variant="secondary"
              size="sm"
              shape="square"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={urlLang === "zh" ? "打开菜单" : "Open menu"}
            >
              <List size={16} aria-hidden="true" />
            </Button>
          </div>
        </nav>
      </header>

      {paletteLoaded && (
        <GlobalCommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      )}

      {/* Mobile navigation drawer — always mounted per kumo-design */}
      <LayerDialog.Root open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <LayerDialog.Content size="sm">
          <LayerDialog.Title>{t("header.appName")}</LayerDialog.Title>
          <LayerDialog.Description>
            {t("header.subtitle")}
          </LayerDialog.Description>
          <LayerDialog.Body>
            <nav
              className="flex flex-col gap-1.5"
              aria-label="Mobile navigation"
            >
              {navItems.map((item) => {
                const active = isNavActive(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-kumo-tint text-kumo-link ring-1 ring-kumo-line"
                        : "text-kumo-default hover:bg-kumo-tint"
                    }`}
                  >
                    <Text>{item.label}</Text>
                  </Link>
                );
              })}
            </nav>
          </LayerDialog.Body>
        </LayerDialog.Content>
      </LayerDialog.Root>
    </>
  );
}
