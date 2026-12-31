"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CommandPalette } from "@cloudflare/kumo";
import {
  Compass,
  Cube,
  House,
  Info,
  Palette,
  Sparkle,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  loadComponentCatalog,
  loadStyleCatalog,
} from "@/lib/data/catalogClient";
import type { ComponentCatalog, StyleCatalog } from "@/lib/data/types";

interface PaletteItem {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
  kind: "page" | "style" | "component";
}

interface PaletteGroup {
  id: string;
  label: string;
  items: PaletteItem[];
}

export function GlobalCommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { t, urlLang, resolveI18n } = useLanguage();
  const [search, setSearch] = useState("");
  const [stylesCatalog, setStylesCatalog] = useState<StyleCatalog | null>(null);
  const [componentsCatalog, setComponentsCatalog] =
    useState<ComponentCatalog | null>(null);

  // Lazy-load catalogs on first open so initial page load has zero overhead
  useEffect(() => {
    if (!open || (stylesCatalog && componentsCatalog)) return;
    let active = true;
    Promise.all([loadStyleCatalog(), loadComponentCatalog()])
      .then(([s, c]) => {
        if (!active) return;
        setStylesCatalog(s);
        setComponentsCatalog(c);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open, stylesCatalog, componentsCatalog]);

  const groups = useMemo<PaletteGroup[]>(() => {
    const q = search.trim().toLowerCase();

    const pageItems: PaletteItem[] = [
      { id: "page-home", title: t("nav.home"), href: `/${urlLang}/home`, kind: "page" },
      { id: "page-styles", title: t("nav.allStyles"), href: `/${urlLang}/styles`, kind: "page" },
      { id: "page-components", title: t("nav.allComponents"), href: `/${urlLang}/components`, kind: "page" },
      { id: "page-about", title: t("nav.about"), href: `/${urlLang}/about`, kind: "page" },
    ];

    const styleItems: PaletteItem[] = (stylesCatalog?.categories || [])
      .flatMap((cat) =>
        cat.families.map((fam) => ({
          id: `style-${fam.category}-${fam.id}`,
          title: resolveI18n(fam.name),
          subtitle: fam.category,
          href: `/${urlLang}/styles/preview/${encodeURIComponent(fam.id)}`,
          kind: "style" as const,
        }))
      );

    const componentItems: PaletteItem[] = (componentsCatalog?.categories || [])
      .flatMap((cat) =>
        cat.components.map((comp) => ({
          id: `comp-${comp.category}-${comp.id}`,
          title: resolveI18n(comp.name),
          subtitle: resolveI18n(cat.name),
          href: `/${urlLang}/components/${encodeURIComponent(comp.category)}/${encodeURIComponent(comp.id)}`,
          kind: "component" as const,
        }))
      );

    const filterItems = (list: PaletteItem[], limit: number) => {
      if (!q) return list.slice(0, limit);
      return list
        .filter((it) =>
          `${it.title} ${it.subtitle || ""} ${it.id}`.toLowerCase().includes(q)
        )
        .slice(0, limit);
    };

    const result: PaletteGroup[] = [];
    const matchedPages = filterItems(pageItems, 4);
    if (matchedPages.length > 0) {
      result.push({
        id: "pages",
        label: urlLang === "zh" ? "页面导航" : "Navigation",
        items: matchedPages,
      });
    }

    const matchedStyles = filterItems(styleItems, q ? 12 : 6);
    if (matchedStyles.length > 0) {
      result.push({
        id: "styles",
        label: urlLang === "zh" ? "设计风格" : "Design styles",
        items: matchedStyles,
      });
    }

    const matchedComponents = filterItems(componentItems, q ? 10 : 6);
    if (matchedComponents.length > 0) {
      result.push({
        id: "components",
        label: urlLang === "zh" ? "UI 组件" : "UI components",
        items: matchedComponents,
      });
    }

    return result;
  }, [search, stylesCatalog, componentsCatalog, t, urlLang, resolveI18n]);

  const handleSelect = useCallback(
    (item: PaletteItem, opts?: { newTab?: boolean }) => {
      onOpenChange(false);
      setSearch("");
      if (opts?.newTab) {
        window.open(item.href, "_blank", "noopener,noreferrer");
      } else {
        router.push(item.href);
      }
    },
    [onOpenChange, router]
  );

  const renderIcon = (item: PaletteItem) => {
    if (item.kind === "style") return <Palette size={15} aria-hidden="true" />;
    if (item.kind === "component") return <Cube size={15} aria-hidden="true" />;
    if (item.id === "page-home") return <House size={15} aria-hidden="true" />;
    if (item.id === "page-about") return <Info size={15} aria-hidden="true" />;
    return <Compass size={15} aria-hidden="true" />;
  };

  return (
    <CommandPalette.Root
      open={open}
      onOpenChange={onOpenChange}
      items={groups}
      value={search}
      onValueChange={setSearch}
      itemToStringValue={(group: PaletteGroup) => group.label}
      onSelect={(item: PaletteItem, meta) => handleSelect(item, meta)}
      getSelectableItems={(allGroups: PaletteGroup[]) =>
        allGroups.flatMap((g) => g.items)
      }
    >
      <CommandPalette.Input
        placeholder={
          urlLang === "zh"
            ? "搜索 73 个设计风格、25 个组件或页面..."
            : "Search 73 styles, 25 components, or pages..."
        }
      />
      <CommandPalette.List>
        <CommandPalette.Results>
          {(group: PaletteGroup) => (
            <CommandPalette.Group key={group.id} items={group.items}>
              <CommandPalette.GroupLabel>{group.label}</CommandPalette.GroupLabel>
              <CommandPalette.Items>
                {(item: PaletteItem) => (
                  <CommandPalette.Item
                    key={item.id}
                    value={item}
                    onClick={() => handleSelect(item)}
                  >
                    <span className="flex w-full items-center justify-between gap-3">
                      <span className="flex items-center gap-2.5">
                        <span className="text-kumo-subtle">
                          {renderIcon(item)}
                        </span>
                        <span>{item.title}</span>
                      </span>
                      {item.subtitle && (
                        <span className="text-xs text-kumo-subtle">
                          {item.subtitle}
                        </span>
                      )}
                    </span>
                  </CommandPalette.Item>
                )}
              </CommandPalette.Items>
            </CommandPalette.Group>
          )}
        </CommandPalette.Results>
        <CommandPalette.Empty>
          <span className="flex items-center justify-center gap-2 text-kumo-subtle">
            <Sparkle size={15} aria-hidden="true" />
            <span>{t("common.noResults")}</span>
          </span>
        </CommandPalette.Empty>
      </CommandPalette.List>
      <CommandPalette.Footer>
        <span className="flex items-center gap-2">
          <kbd className="rounded border border-kumo-hairline bg-kumo-base px-1.5 py-0.5 text-[10px]">
            ↑↓
          </kbd>
          <span>{urlLang === "zh" ? "移动" : "Navigate"}</span>
        </span>
        <span className="flex items-center gap-2">
          <kbd className="rounded border border-kumo-hairline bg-kumo-base px-1.5 py-0.5 text-[10px]">
            ↵
          </kbd>
          <span>{urlLang === "zh" ? "打开" : "Open"}</span>
        </span>
      </CommandPalette.Footer>
    </CommandPalette.Root>
  );
}
