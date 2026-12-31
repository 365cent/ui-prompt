"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Badge,
  Breadcrumbs,
  Button,
  Empty,
  LayerCard,
  Loader,
  Text,
} from "@cloudflare/kumo";
import { Code, Eye, Sparkle } from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  loadComponentCatalog,
  loadComponentPrompts,
  loadComponentVariantContent,
} from "@/lib/data/catalogClient";
import { ComponentDetailSkeleton } from "@/components/skeletons/PageSkeletons";
import type { ComponentItem, ComponentVariant, I18nText } from "@/lib/data/types";
import { LazyIframePreview } from "@/components/shared/LazyIframePreview";
import { CodeDialog } from "@/components/shared/CodeDialog";

const PromptDialog = dynamic(
  () =>
    import("@/components/shared/PromptDialog").then((m) => ({
      default: m.PromptDialog,
    })),
  { ssr: false }
);

export function ComponentDetailClient({
  category,
  componentId,
  initialComponent = null,
  initialCategoryName = null,
}: {
  category: string;
  componentId: string;
  initialComponent?: ComponentItem | null;
  initialCategoryName?: I18nText | null;
}) {
  const { t, language, urlLang, resolveI18n } = useLanguage();
  const [component, setComponent] = useState<ComponentItem | null>(initialComponent);
  const [categoryNameRaw, setCategoryNameRaw] = useState<I18nText>(
    initialCategoryName || category
  );
  const [isLoading, setIsLoading] = useState(!initialComponent);

  // Code dialog state
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeTitle, setCodeTitle] = useState("");
  const [codeHtml, setCodeHtml] = useState("");
  const [codeCss, setCodeCss] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);

  // Prompt dialog state
  const [promptOpen, setPromptOpen] = useState(false);
  const [promptTitle, setPromptTitle] = useState("");
  const [promptCustom, setPromptCustom] = useState("");
  const [promptStyle, setPromptStyle] = useState("");
  const [promptLoading, setPromptLoading] = useState(false);

  const categoryName = resolveI18n(categoryNameRaw);

  useEffect(() => {
    if (initialComponent) return;
    let active = true;
    loadComponentCatalog()
      .then((catalog) => {
        if (!active) return;
        const cat = catalog.categories.find((c) => c.id === category);
        const found = cat?.components.find((c) => c.id === componentId) || null;
        setComponent(found);
        if (cat) setCategoryNameRaw(cat.name);
        setIsLoading(false);
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, componentId, initialComponent]);

  const handleViewCode = useCallback(
    async (variant: ComponentVariant, title: string) => {
      setCodeTitle(title);
      setCodeHtml("");
      setCodeCss("");
      setCodeLoading(true);
      setCodeOpen(true);
      try {
        const res = await loadComponentVariantContent(
          category,
          componentId,
          variant.id
        );
        setCodeHtml(res.html);
        setCodeCss(res.css);
      } finally {
        setCodeLoading(false);
      }
    },
    [category, componentId]
  );

  const handleOpenPrompt = useCallback(
    async (variant: ComponentVariant, title: string) => {
      setPromptTitle(title);
      setPromptCustom("");
      setPromptStyle("");
      setPromptLoading(true);
      setPromptOpen(true);
      try {
        const res = await loadComponentPrompts(
          category,
          componentId,
          variant.id,
          language
        );
        setPromptCustom(res.customPrompt);
        setPromptStyle(res.stylePrompt);
      } finally {
        setPromptLoading(false);
      }
    },
    [category, componentId, language]
  );

  const displayTitle = useMemo(
    () => (component ? resolveI18n(component.name) : componentId),
    [component, componentId, resolveI18n]
  );

  const displayDesc = useMemo(
    () => (component ? resolveI18n(component.description) : ""),
    [component, resolveI18n]
  );

  if (isLoading) {
    return <ComponentDetailSkeleton />;
  }

  if (!component) {
    return (
      <Empty
        title={t("ui.componentNotFound") || "Component not found"}
        description={
          t("ui.componentNotFoundHint") ||
          "Return to the components gallery to browse available components."
        }
        contents={
          <Link href={`/${urlLang}/components`}>
            <Button variant="primary" size="sm">
              {t("common.backToGallery")}
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs>
        <Breadcrumbs.Link href={`/${urlLang}/home`}>
          {t("nav.home")}
        </Breadcrumbs.Link>
        <Breadcrumbs.Separator />
        <Breadcrumbs.Link href={`/${urlLang}/components`}>
          {t("nav.allComponents")}
        </Breadcrumbs.Link>
        <Breadcrumbs.Separator />
        <Breadcrumbs.Link
          href={`/${urlLang}/components?category=${encodeURIComponent(category)}`}
        >
          {categoryName}
        </Breadcrumbs.Link>
        <Breadcrumbs.Separator />
        <Breadcrumbs.Current>{displayTitle}</Breadcrumbs.Current>
      </Breadcrumbs>

      <div className="grid gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <Text as="h1" variant="heading1">
            {displayTitle}
          </Text>
          <Badge variant="outline">{categoryName}</Badge>
          <Badge variant="secondary">
            {component.variants.length}{" "}
            {urlLang === "zh" ? "个变体" : "variants"}
          </Badge>
        </div>
        <Text variant="secondary">{displayDesc}</Text>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {component.variants.map((variant, idx) => (
          <VariantCardItem
            key={variant.id}
            category={category}
            componentId={componentId}
            variant={variant}
            variantIndex={idx}
            componentTitle={displayTitle}
            onViewCode={handleViewCode}
            onOpenPrompt={handleOpenPrompt}
          />
        ))}
      </div>

      {/* Always-mounted dialogs */}
      <CodeDialog
        open={codeOpen}
        onOpenChange={setCodeOpen}
        title={codeTitle}
        html={codeHtml}
        css={codeCss}
        isLoading={codeLoading}
      />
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

function VariantCardItem({
  category,
  componentId,
  variant,
  variantIndex,
  componentTitle,
  onViewCode,
  onOpenPrompt,
}: {
  category: string;
  componentId: string;
  variant: ComponentVariant;
  variantIndex: number;
  componentTitle: string;
  onViewCode: (variant: ComponentVariant, title: string) => void;
  onOpenPrompt: (variant: ComponentVariant, title: string) => void;
}) {
  const { language, urlLang, resolveI18n } = useLanguage();
  const variantName = resolveI18n(variant.name);
  const variantDesc = resolveI18n(variant.description);
  const fullTitle = `${componentTitle} — ${variantName}`;

  const loadContent = useCallback(
    () =>
      loadComponentVariantContent(category, componentId, variant.id, {
        hasDemoHtml: variant.hasDemoHtml,
        hasDemoCss: variant.hasDemoCss,
      }),
    [category, componentId, variant.id, variant.hasDemoHtml, variant.hasDemoCss]
  );

  return (
    <LayerCard className="flex flex-col justify-between gap-4 px-5 py-4">
      <div className="grid gap-3">
        <LazyIframePreview
          title={fullTitle}
          language={language}
          loadContent={loadContent}
          heightClass="h-64"
          eager={variantIndex < 4}
        />
        <div className="grid gap-1">
          <Text as="h3" variant="heading3">
            {variantName}
          </Text>
          {variantDesc && <Text variant="secondary">{variantDesc}</Text>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-kumo-line pt-3">
        <Link
          href={`/${urlLang}/components/preview/${encodeURIComponent(category)}/${encodeURIComponent(componentId)}?variantIndex=${variantIndex}`}
        >
          <Button variant="primary" size="sm">
            <Eye size={14} aria-hidden="true" />
            <span>{urlLang === "zh" ? "全屏预览" : "Preview"}</span>
          </Button>
        </Link>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onViewCode(variant, fullTitle)}
        >
          <Code size={14} aria-hidden="true" />
          <span>{urlLang === "zh" ? "查看代码" : "Code"}</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onOpenPrompt(variant, fullTitle)}
        >
          <Sparkle size={14} aria-hidden="true" />
          <span>Prompt</span>
        </Button>
      </div>
    </LayerCard>
  );
}
