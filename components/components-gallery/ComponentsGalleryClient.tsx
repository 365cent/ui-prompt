"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Badge,
  Button,
  Empty,
  InputGroup,
  LayerCard,
  Surface,
  Tabs,
  Text,
} from "@cloudflare/kumo";
import {
  ArrowRight,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  loadComponentCatalog,
  loadComponentVariantContent,
  prefetchComponentDemo,
} from "@/lib/data/catalogClient";
import { ComponentsGallerySkeleton } from "@/components/skeletons/PageSkeletons";
import type { ComponentCatalog, ComponentItem } from "@/lib/data/types";
import { LazyIframePreview } from "@/components/shared/LazyIframePreview";

export function ComponentsGalleryClient({
  initialCatalog = null,
}: {
  initialCatalog?: ComponentCatalog | null;
} = {}) {
  const { t, language, urlLang, resolveI18n } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [catalog, setCatalog] = useState<ComponentCatalog | null>(initialCatalog);
  const [isLoading, setIsLoading] = useState(!initialCatalog);
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("q") || ""
  );
  const [activeCategory, setActiveCategory] = useState(
    () => searchParams.get("category") || "all"
  );

  useEffect(() => {
    if (initialCatalog) return;
    let active = true;
    loadComponentCatalog()
      .then((data) => {
        if (!active) return;
        setCatalog(data);
        setIsLoading(false);
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialCatalog]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams();
      if (searchQuery.trim()) next.set("q", searchQuery.trim());
      if (activeCategory && activeCategory !== "all")
        next.set("category", activeCategory);
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchQuery, activeCategory, pathname, router]);

  const categoryTabs = useMemo(() => {
    const tabs = [{ value: "all", label: t("common.all") }];
    if (catalog) {
      for (const cat of catalog.categories) {
        tabs.push({
          value: cat.id,
          label: `${resolveI18n(cat.name)} (${cat.components.length})`,
        });
      }
    }
    return tabs;
  }, [catalog, t, resolveI18n]);

  const allComponents = useMemo(() => {
    if (!catalog) return [];
    return catalog.categories.flatMap((cat) =>
      cat.components.map((comp) => ({
        ...comp,
        categoryLabel: resolveI18n(cat.name),
        displayTitle: resolveI18n(comp.name),
        displayDesc: resolveI18n(comp.description),
      }))
    );
  }, [catalog, resolveI18n]);

  const filteredComponents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allComponents.filter((comp) => {
      if (activeCategory !== "all" && comp.category !== activeCategory) {
        return false;
      }
      if (q) {
        const hay = `${comp.displayTitle} ${comp.displayDesc} ${comp.id} ${comp.categoryLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allComponents, activeCategory, searchQuery]);

  const hasFilters = searchQuery.trim().length > 0 || activeCategory !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setActiveCategory("all");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-1.5">
        <Text as="h1" variant="heading1">
          {t("common.components")}
        </Text>
        <Text variant="secondary">{t("common.componentsDescription")}</Text>
      </div>

      <Surface className="flex flex-col gap-4 rounded-xl bg-kumo-base px-5 py-4 ring-1 ring-kumo-line">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <InputGroup className="w-full">
              <InputGroup.Addon>
                <MagnifyingGlass size={15} aria-hidden="true" />
              </InputGroup.Addon>
              <InputGroup.Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("common.searchComponents")}
                aria-label={t("common.searchComponents")}
              />
              {searchQuery && (
                <InputGroup.Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setSearchQuery("")}
                  aria-label={t("common.clear")}
                >
                  <X size={13} aria-hidden="true" />
                </InputGroup.Button>
              )}
            </InputGroup>
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X size={14} aria-hidden="true" />
              <span>{t("common.clearFilters")}</span>
            </Button>
          )}
        </div>

        <Tabs
          variant="underline"
          value={activeCategory}
          onValueChange={setActiveCategory}
          tabs={categoryTabs}
        />
      </Surface>

      <Text variant="secondary">
        {hasFilters
          ? t("common.foundResultsComp", { count: filteredComponents.length })
          : t("common.showingAllComp", { count: filteredComponents.length })}
      </Text>

      {isLoading ? (
        <ComponentsGallerySkeleton />
      ) : filteredComponents.length === 0 ? (
        <Empty
          title={t("common.noResults")}
          description={t("common.noResultsHint")}
          contents={
            <Button variant="primary" size="sm" onClick={clearFilters}>
              {t("common.clearFilters")}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredComponents.map((comp, index) => (
            <ComponentCardItem
              key={`${comp.category}-${comp.id}`}
              component={comp}
              displayTitle={comp.displayTitle}
              displayDesc={comp.displayDesc}
              categoryLabel={comp.categoryLabel}
              index={index}
              onCategoryClick={setActiveCategory}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ComponentCardItem({
  component,
  displayTitle,
  displayDesc,
  categoryLabel,
  index,
  onCategoryClick,
}: {
  component: ComponentItem;
  displayTitle: string;
  displayDesc: string;
  categoryLabel: string;
  index: number;
  onCategoryClick: (category: string) => void;
}) {
  const { language, urlLang } = useLanguage();
  const firstVariant = component.variants[0];
  const firstVariantId = firstVariant?.id || "default";

  const loadPreview = useCallback(
    () =>
      loadComponentVariantContent(
        component.category,
        component.id,
        firstVariantId,
        {
          hasDemoHtml: firstVariant?.hasDemoHtml,
          hasDemoCss: firstVariant?.hasDemoCss,
        }
      ),
    [
      component.category,
      component.id,
      firstVariantId,
      firstVariant?.hasDemoHtml,
      firstVariant?.hasDemoCss,
    ]
  );

  return (
    <LayerCard
      onPointerEnter={() => prefetchComponentDemo(component, language)}
      onFocus={() => prefetchComponentDemo(component, language)}
      className={`flex flex-col justify-between gap-4 px-5 py-4 ${
        index >= 6 ? "deferred-card" : ""
      }`}
    >
      <div className="grid gap-3">
        <LazyIframePreview
          title={displayTitle}
          language={language}
          loadContent={loadPreview}
          eager={index < 6}
        />

        <div className="grid gap-1.5">
          <div className="flex items-start justify-between gap-2">
            <Text as="h3" variant="heading3">
              {displayTitle}
            </Text>
            <button
              type="button"
              onClick={() => onCategoryClick(component.category)}
              className="shrink-0"
            >
              <Badge variant="outline">{categoryLabel}</Badge>
            </button>
          </div>
          <p className="line-clamp-2 text-sm text-kumo-subtle">{displayDesc}</p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-kumo-line pt-3">
        <Badge variant="secondary">
          {component.variants.length}{" "}
          {urlLang === "zh" ? "个变体" : component.variants.length === 1 ? "variant" : "variants"}
        </Badge>
        <Link
          href={`/${urlLang}/components/${encodeURIComponent(component.category)}/${encodeURIComponent(component.id)}`}
        >
          <Button variant="primary" size="sm">
            <span>{urlLang === "zh" ? "查看变体" : "Explore"}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </LayerCard>
  );
}
