"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Badge,
  Button,
  ButtonGroup,
  Collapsible,
  Empty,
  InputGroup,
  LayerCard,
  Surface,
  Tabs,
  Text,
  Tooltip,
} from "@cloudflare/kumo";
import {
  Code,
  Eye,
  Funnel,
  List as ListIcon,
  MagnifyingGlass,
  Sparkle,
  SquaresFour,
  X,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  loadStyleCatalog,
  loadStyleDemo,
  loadStylePrompts,
  prefetchStyleDemo,
} from "@/lib/data/catalogClient";
import { StylesGallerySkeleton } from "@/components/skeletons/PageSkeletons";
import type { StyleCatalog, StyleFamily } from "@/lib/data/types";
import {
  allTags,
  getCategoryLabel,
  getTagLabel,
  primaryCategories,
} from "@/lib/data/categoryMetadata";
import { LazyIframePreview } from "@/components/shared/LazyIframePreview";

const PromptDialog = dynamic(
  () =>
    import("@/components/shared/PromptDialog").then((m) => ({
      default: m.PromptDialog,
    })),
  { ssr: false }
);

const PRIMARY_CAT_LIST = Object.values(primaryCategories) as Array<{
  id: string;
  key: string;
  label: Record<string, string>;
}>;

const TAG_GROUPS = [
  { key: "era", zh: "时代风格", en: "Era" },
  { key: "visual", zh: "视觉特征", en: "Visual" },
  { key: "technical", zh: "技术特点", en: "Technical" },
  { key: "useCase", zh: "适用场景", en: "Use case" },
] as const;

export function StylesGalleryClient({
  initialCatalog = null,
}: {
  initialCatalog?: StyleCatalog | null;
} = {}) {
  const { t, language, urlLang, resolveI18n } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [catalog, setCatalog] = useState<StyleCatalog | null>(initialCatalog);
  const [isLoading, setIsLoading] = useState(!initialCatalog);
  const [error, setError] = useState<string | null>(null);

  // Filters initialized from URL
  const [keyword, setKeyword] = useState(() => searchParams.get("q") || "");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    const raw = searchParams.get("category");
    return raw ? raw.split(",").filter(Boolean) : [];
  });
  const [selectedTags, setSelectedTags] = useState<string[]>(() => {
    const raw = searchParams.get("tags");
    return raw ? raw.split(",").filter(Boolean) : [];
  });
  const [matchMode, setMatchMode] = useState<"any" | "all">(() =>
    searchParams.get("match") === "all" ? "all" : "any"
  );
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [tagsOpen, setTagsOpen] = useState(false);

  // Prompt dialog state (always mounted)
  const [promptOpen, setPromptOpen] = useState(false);
  const [promptTitle, setPromptTitle] = useState("");
  const [promptCustom, setPromptCustom] = useState("");
  const [promptStyle, setPromptStyle] = useState("");
  const [promptLoading, setPromptLoading] = useState(false);

  useEffect(() => {
    if (initialCatalog) return;
    let active = true;
    loadStyleCatalog()
      .then((data) => {
        if (!active) return;
        setCatalog(data);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load styles");
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialCatalog]);

  // Sync filters to URL query params (debounced for search)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams();
      if (keyword.trim()) next.set("q", keyword.trim());
      if (selectedCategories.length > 0)
        next.set("category", selectedCategories.join(","));
      if (selectedTags.length > 0) next.set("tags", selectedTags.join(","));
      if (matchMode === "all") next.set("match", "all");
      const qs = next.toString();
      const target = qs ? `${pathname}?${qs}` : pathname;
      router.replace(target, { scroll: false });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [keyword, selectedCategories, selectedTags, matchMode, pathname, router]);

  const allStyles = useMemo(() => {
    if (!catalog) return [];
    return catalog.categories.flatMap((cat) =>
      cat.families.map((fam) => ({
        ...fam,
        displayTitle: resolveI18n(fam.name),
        displayDesc: resolveI18n(fam.description),
      }))
    );
  }, [catalog, resolveI18n]);

  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const style of allStyles) {
      for (const tag of style.tags || []) {
        counts[tag] = (counts[tag] || 0) + 1;
      }
    }
    return counts;
  }, [allStyles]);

  const filteredStyles = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return allStyles.filter((style) => {
      if (selectedCategories.length > 0) {
        const styleCats = new Set([
          style.category,
          style.primaryCategory,
          ...(style.categories || []),
        ]);
        const matchesCat = selectedCategories.some((c) => styleCats.has(c));
        if (!matchesCat) return false;
      }

      if (selectedTags.length > 0) {
        const styleTags = new Set(style.tags || []);
        const matchesTags =
          matchMode === "all"
            ? selectedTags.every((tg) => styleTags.has(tg))
            : selectedTags.some((tg) => styleTags.has(tg));
        if (!matchesTags) return false;
      }

      if (q) {
        const hay = `${style.displayTitle} ${style.displayDesc} ${style.id} ${style.familyId} ${(style.tags || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [allStyles, keyword, selectedCategories, selectedTags, matchMode]);

  const hasActiveFilters =
    keyword.trim().length > 0 ||
    selectedCategories.length > 0 ||
    selectedTags.length > 0;

  const toggleCategory = useCallback((catId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  }, []);

  const toggleTag = useCallback((tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  }, []);

  const clearFilters = useCallback(() => {
    setKeyword("");
    setSelectedCategories([]);
    setSelectedTags([]);
    setMatchMode("any");
  }, []);

  const handleOpenPrompt = useCallback(
    async (family: StyleFamily, displayTitle: string) => {
      setPromptTitle(displayTitle);
      setPromptCustom("");
      setPromptStyle("");
      setPromptLoading(true);
      setPromptOpen(true);
      try {
        const res = await loadStylePrompts(family, language, family.templates[0]);
        setPromptCustom(res.customPrompt);
        setPromptStyle(res.stylePrompt);
      } finally {
        setPromptLoading(false);
      }
    },
    [language]
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col gap-1.5">
        <Text as="h1" variant="heading1">
          {t("common.styles")}
        </Text>
        <Text variant="secondary">{t("common.stylesDescription")}</Text>
      </div>

      {/* Filter Surface */}
      <Surface className="flex flex-col gap-4 rounded-xl bg-kumo-base px-5 py-4 ring-1 ring-kumo-line">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <InputGroup className="w-full">
              <InputGroup.Addon>
                <MagnifyingGlass size={15} aria-hidden="true" />
              </InputGroup.Addon>
              <InputGroup.Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={t("common.searchStyles")}
                aria-label={t("common.searchStyles")}
              />
              {keyword && (
                <InputGroup.Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setKeyword("")}
                  aria-label={t("common.clear")}
                >
                  <X size={13} aria-hidden="true" />
                </InputGroup.Button>
              )}
            </InputGroup>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={selectedTags.length > 0 ? "primary" : "secondary"}
              size="sm"
              onClick={() => setTagsOpen((o) => !o)}
            >
              <Funnel size={15} aria-hidden="true" />
              <span>
                {urlLang === "zh" ? "标签筛选" : "Tags"}
                {selectedTags.length > 0 ? ` (${selectedTags.length})` : ""}
              </span>
            </Button>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X size={14} aria-hidden="true" />
                <span>{t("common.clearFilters")}</span>
              </Button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={selectedCategories.length === 0 ? "primary" : "secondary"}
            onClick={() => setSelectedCategories([])}
          >
            {t("common.all")}
          </Button>
          {PRIMARY_CAT_LIST.map((cat) => {
            const active = selectedCategories.includes(cat.id);
            return (
              <Button
                key={cat.id}
                size="sm"
                variant={active ? "primary" : "secondary"}
                onClick={() => toggleCategory(cat.id)}
              >
                {getCategoryLabel(cat.id, language)}
              </Button>
            );
          })}
        </div>

        {/* Collapsible 4-group Tag Filters */}
        <Collapsible open={tagsOpen} onOpenChange={setTagsOpen}>
          <Collapsible.Panel>
            <div className="mt-2 flex flex-col gap-4 border-t border-kumo-line pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Text variant="secondary">
                  {urlLang === "zh" ? "匹配模式" : "Tag match mode"}
                </Text>
                <Tabs
                  variant="segmented"
                  size="sm"
                  value={matchMode}
                  onValueChange={(v) => setMatchMode(v as "any" | "all")}
                  tabs={[
                    { value: "any", label: urlLang === "zh" ? "任一匹配" : "Match any" },
                    { value: "all", label: urlLang === "zh" ? "全部匹配" : "Match all" },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {TAG_GROUPS.map((group) => {
                  const groupTags = Object.keys(
                    (allTags as Record<string, Record<string, unknown>>)[group.key] || {}
                  ).filter((id) => (tagCounts[id] || 0) > 0);
                  if (groupTags.length === 0) return null;
                  return (
                    <div key={group.key} className="grid gap-2">
                      <Text variant="secondary">
                        {urlLang === "zh" ? group.zh : group.en}
                      </Text>
                      <div className="flex flex-wrap gap-1.5">
                        {groupTags.map((tagId) => {
                          const active = selectedTags.includes(tagId);
                          return (
                            <Button
                              key={tagId}
                              size="sm"
                              variant={active ? "primary" : "outline"}
                              onClick={() => toggleTag(tagId)}
                            >
                              {getTagLabel(tagId, language)} ({tagCounts[tagId]})
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Collapsible.Panel>
        </Collapsible>
      </Surface>

      {/* Stats + View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Text variant="secondary">
          {hasActiveFilters
            ? t("common.foundResults", { count: filteredStyles.length })
            : t("common.showingAll", { count: filteredStyles.length })}
        </Text>

        <ButtonGroup>
          <Tooltip
            content={urlLang === "zh" ? "网格视图" : "Grid view"}
            render={
              <Button
                size="sm"
                variant={viewMode === "grid" ? "primary" : "secondary"}
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
              >
                <SquaresFour size={15} aria-hidden="true" />
              </Button>
            }
          />
          <Tooltip
            content={urlLang === "zh" ? "列表视图" : "List view"}
            render={
              <Button
                size="sm"
                variant={viewMode === "list" ? "primary" : "secondary"}
                onClick={() => setViewMode("list")}
                aria-label="List view"
              >
                <ListIcon size={15} aria-hidden="true" />
              </Button>
            }
          />
        </ButtonGroup>
      </div>

      {/* Content */}
      {isLoading ? (
        <StylesGallerySkeleton />
      ) : error ? (
        <Empty
          title={t("common.loadFailed")}
          description={error}
          commandLine={undefined}
        />
      ) : filteredStyles.length === 0 ? (
        <Empty
          title={t("common.noResults")}
          description={t("common.noResultsHint")}
          contents={
            <Button variant="primary" size="sm" onClick={clearFilters}>
              {t("common.clearFilters")}
            </Button>
          }
        />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredStyles.map((style, index) => (
            <StyleCardItem
              key={`${style.category}-${style.id}`}
              style={style}
              displayTitle={style.displayTitle}
              displayDesc={style.displayDesc}
              index={index}
              onOpenPrompt={handleOpenPrompt}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredStyles.map((style, index) => (
            <StyleListItem
              key={`${style.category}-${style.id}`}
              style={style}
              displayTitle={style.displayTitle}
              displayDesc={style.displayDesc}
              index={index}
              onOpenPrompt={handleOpenPrompt}
            />
          ))}
        </div>
      )}

      {/* Shared Prompt Dialog — always mounted per kumo-design */}
      <PromptDialog
        open={promptOpen}
        onOpenChange={setPromptOpen}
        title={promptTitle}
        customPrompt={promptCustom}
        stylePrompt={promptStyle}
        isLoading={promptLoading}
      />
    </div>
  );
}

function StyleCardItem({
  style,
  displayTitle,
  displayDesc,
  index,
  onOpenPrompt,
}: {
  style: StyleFamily;
  displayTitle: string;
  displayDesc: string;
  index: number;
  onOpenPrompt: (family: StyleFamily, title: string) => void;
}) {
  const { language, urlLang } = useLanguage();
  const loadDemo = useCallback(
    () =>
      loadStyleDemo(style.category, style.familyId, {
        hasDemoHtml: style.hasDemoHtml,
        hasDemoCss: style.hasDemoCss,
      }),
    [style.category, style.familyId, style.hasDemoHtml, style.hasDemoCss]
  );

  return (
    <LayerCard
      onPointerEnter={() => prefetchStyleDemo(style, language)}
      onFocus={() => prefetchStyleDemo(style, language)}
      className={`flex flex-col justify-between gap-4 px-5 py-4 ${
        index >= 6 ? "deferred-card" : ""
      }`}
    >
      <div className="grid gap-3">
        <LazyIframePreview
          title={displayTitle}
          language={language}
          loadContent={loadDemo}
          eager={index < 6}
        />

        <div className="grid gap-1.5">
          <div className="flex items-start justify-between gap-2">
            <Text as="h3" variant="heading3">
              {displayTitle}
            </Text>
            <Badge variant="outline">
              {getCategoryLabel(style.primaryCategory || style.category, language)}
            </Badge>
          </div>
          <p className="line-clamp-2 text-sm text-kumo-subtle">{displayDesc}</p>
        </div>

        {style.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {style.tags.slice(0, 4).map((tag) => (
              <Badge key={tag} variant="secondary">
                {getTagLabel(tag, language)}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-kumo-line pt-3">
        <Link href={`/${urlLang}/styles/preview/${encodeURIComponent(style.id)}`}>
          <Button variant="primary" size="sm">
            <Eye size={14} aria-hidden="true" />
            <span>{urlLang === "zh" ? "预览" : "Preview"}</span>
          </Button>
        </Link>
        <Link href={`/${urlLang}/styles/code/${encodeURIComponent(style.id)}`}>
          <Button variant="secondary" size="sm">
            <Code size={14} aria-hidden="true" />
            <span>{urlLang === "zh" ? "代码" : "Code"}</span>
          </Button>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onOpenPrompt(style, displayTitle)}
        >
          <Sparkle size={14} aria-hidden="true" />
          <span>Prompt</span>
        </Button>
      </div>
    </LayerCard>
  );
}

function StyleListItem({
  style,
  displayTitle,
  displayDesc,
  index,
  onOpenPrompt,
}: {
  style: StyleFamily;
  displayTitle: string;
  displayDesc: string;
  index: number;
  onOpenPrompt: (family: StyleFamily, title: string) => void;
}) {
  const { language, urlLang } = useLanguage();
  return (
    <LayerCard
      className={`flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center ${
        index >= 8 ? "deferred-row" : ""
      }`}
    >
      <div className="grid gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Text as="h3" variant="heading3">
            {displayTitle}
          </Text>
          <Badge variant="outline">
            {getCategoryLabel(style.primaryCategory || style.category, language)}
          </Badge>
          {style.templates.length > 0 && (
            <Badge variant="secondary">
              {style.templates.length} {urlLang === "zh" ? "个模板" : "templates"}
            </Badge>
          )}
        </div>
        <p className="line-clamp-1 text-sm text-kumo-subtle">{displayDesc}</p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <Link href={`/${urlLang}/styles/preview/${encodeURIComponent(style.id)}`}>
          <Button variant="primary" size="sm">
            <Eye size={14} aria-hidden="true" />
            <span>{urlLang === "zh" ? "预览" : "Preview"}</span>
          </Button>
        </Link>
        <Link href={`/${urlLang}/styles/code/${encodeURIComponent(style.id)}`}>
          <Button variant="secondary" size="sm">
            <Code size={14} aria-hidden="true" />
            <span>{urlLang === "zh" ? "代码" : "Code"}</span>
          </Button>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onOpenPrompt(style, displayTitle)}
        >
          <Sparkle size={14} aria-hidden="true" />
          <span>Prompt</span>
        </Button>
      </div>
    </LayerCard>
  );
}
