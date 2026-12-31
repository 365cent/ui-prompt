"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Badge,
  Button,
  ButtonGroup,
  Empty,
  Select,
  Text,
  Tooltip,
} from "@cloudflare/kumo";
import {
  ArrowLeft,
  Code,
  Desktop,
  DeviceMobile,
  DeviceTablet,
  Sparkle,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  buildPreviewDocument,
  loadComponentCatalog,
  loadComponentPrompts,
  loadComponentVariantContent,
} from "@/lib/data/catalogClient";
import type { ComponentItem } from "@/lib/data/types";
import { CodeDialog } from "@/components/shared/CodeDialog";

const PromptDialog = dynamic(
  () =>
    import("@/components/shared/PromptDialog").then((m) => ({
      default: m.PromptDialog,
    })),
  { ssr: false }
);

type ViewportMode = "desktop" | "tablet" | "mobile";

const VIEWPORT_WIDTH: Record<ViewportMode, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
};

export function ComponentPreviewClient({
  category,
  componentId,
  initialComponent = null,
  initialContent,
}: {
  category: string;
  componentId: string;
  initialComponent?: ComponentItem | null;
  initialContent?: { html: string; css: string };
}) {
  const { t, language, urlLang, resolveI18n } = useLanguage();
  const searchParams = useSearchParams();

  const [component, setComponent] = useState<ComponentItem | null>(initialComponent);
  const [notFound, setNotFound] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => {
    const idx = Number.parseInt(searchParams.get("variantIndex") || "0", 10);
    return Number.isFinite(idx) && idx >= 0 ? idx : 0;
  });
  const [viewport, setViewport] = useState<ViewportMode>("desktop");

  const hasInitialDefault =
    Boolean(initialContent && (initialContent.html || initialContent.css)) &&
    activeIndex === 0;

  const [content, setContent] = useState<{ html: string; css: string }>(
    hasInitialDefault && initialContent ? initialContent : { html: "", css: "" }
  );
  const [isLoading, setIsLoading] = useState(!hasInitialDefault);
  const [iframeReadyKey, setIframeReadyKey] = useState("");

  const [codeOpen, setCodeOpen] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const [promptCustom, setPromptCustom] = useState("");
  const [promptStyle, setPromptStyle] = useState("");
  const [promptLoading, setPromptLoading] = useState(false);

  useEffect(() => {
    if (initialComponent) return;
    let active = true;
    loadComponentCatalog().then((catalog) => {
      if (!active) return;
      const cat = catalog.categories.find((c) => c.id === category);
      const found = cat?.components.find((c) => c.id === componentId) || null;
      if (!found) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }
      setComponent(found);
    });
    return () => {
      active = false;
    };
  }, [category, componentId, initialComponent]);

  const activeVariant = useMemo(() => {
    if (!component || component.variants.length === 0) return null;
    return component.variants[activeIndex] || component.variants[0];
  }, [component, activeIndex]);

  useEffect(() => {
    if (!activeVariant) return;
    if (hasInitialDefault && activeIndex === 0 && (content.html || content.css)) {
      return;
    }
    let active = true;
    loadComponentVariantContent(category, componentId, activeVariant.id, {
      hasDemoHtml: activeVariant.hasDemoHtml,
      hasDemoCss: activeVariant.hasDemoCss,
    })
      .then((res) => {
        if (!active) return;
        setContent(res);
        setIsLoading(false);
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, componentId, activeVariant, activeIndex, hasInitialDefault, content.html, content.css]);

  useEffect(() => {
    if (!activeVariant || !promptOpen) return;
    let active = true;
    loadComponentPrompts(category, componentId, activeVariant.id, language)
      .then((res) => {
        if (!active) return;
        setPromptCustom(res.customPrompt);
        setPromptStyle(res.stylePrompt);
        setPromptLoading(false);
      })
      .catch(() => {
        if (active) setPromptLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, componentId, activeVariant, language, promptOpen]);

  const displayTitle = component ? resolveI18n(component.name) : componentId;
  const variantTitle = activeVariant ? resolveI18n(activeVariant.name) : "";
  const fullTitle = variantTitle
    ? `${displayTitle} — ${variantTitle}`
    : displayTitle;

  const srcDoc = useMemo(() => {
    if (!content.html && !content.css) return "";
    return buildPreviewDocument({
      html: content.html,
      css: content.css,
      title: fullTitle,
      language,
      isMiniCard: false,
    });
  }, [content.html, content.css, fullTitle, language]);

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-kumo-canvas p-6">
        <Empty
          title={t("ui.componentNotFound") || "Component not found"}
          description={t("ui.componentNotFoundHint")}
          contents={
            <Link href={`/${urlLang}/components`}>
              <Button variant="primary" size="sm">
                {t("common.backToGallery")}
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const iframeKey = `${category}:${componentId}:${activeIndex}:${language}`;
  const isIframePainted = iframeReadyKey === iframeKey;

  return (
    <div className="flex h-screen flex-col bg-kumo-canvas text-kumo-default">
      <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-kumo-line bg-kumo-base px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/${urlLang}/components/${encodeURIComponent(category)}/${encodeURIComponent(componentId)}`}
          >
            <Button variant="secondary" size="sm">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>{urlLang === "zh" ? "返回详情" : "Back"}</span>
            </Button>
          </Link>

          <div className="flex items-center gap-2">
            <Text as="h1" variant="heading3">
              {displayTitle}
            </Text>
            <Badge variant="outline">
              {urlLang === "zh" ? "组件预览" : "Component preview"}
            </Badge>
          </div>

          {component && component.variants.length > 1 && (
            <Select
              aria-label={urlLang === "zh" ? "选择变体" : "Select variant"}
              size="sm"
              className="w-52"
              value={String(activeIndex)}
              onValueChange={(val) => {
                if (val == null) return;
                setIsLoading(true);
                setActiveIndex(Number(val));
              }}
              items={Object.fromEntries(
                component.variants.map((v, idx) => [
                  String(idx),
                  resolveI18n(v.name),
                ])
              )}
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ButtonGroup>
            <Tooltip
              content="Desktop"
              render={
                <Button
                  size="sm"
                  variant={viewport === "desktop" ? "primary" : "secondary"}
                  onClick={() => setViewport("desktop")}
                  aria-label="Desktop viewport"
                >
                  <Desktop size={15} aria-hidden="true" />
                </Button>
              }
            />
            <Tooltip
              content="Tablet (768px)"
              render={
                <Button
                  size="sm"
                  variant={viewport === "tablet" ? "primary" : "secondary"}
                  onClick={() => setViewport("tablet")}
                  aria-label="Tablet viewport"
                >
                  <DeviceTablet size={15} aria-hidden="true" />
                </Button>
              }
            />
            <Tooltip
              content="Mobile (390px)"
              render={
                <Button
                  size="sm"
                  variant={viewport === "mobile" ? "primary" : "secondary"}
                  onClick={() => setViewport("mobile")}
                  aria-label="Mobile viewport"
                >
                  <DeviceMobile size={15} aria-hidden="true" />
                </Button>
              }
            />
          </ButtonGroup>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCodeOpen(true)}
          >
            <Code size={14} aria-hidden="true" />
            <span>{urlLang === "zh" ? "查看代码" : "View code"}</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setPromptLoading(true);
              setPromptOpen(true);
            }}
          >
            <Sparkle size={14} aria-hidden="true" />
            <span>AI Prompt</span>
          </Button>
        </div>
      </header>

      <div
        aria-busy={isLoading || (Boolean(srcDoc) && !isIframePainted)}
        className="relative flex flex-1 justify-center overflow-auto bg-kumo-recessed p-0 sm:p-3"
      >
        {(isLoading || (Boolean(srcDoc) && !isIframePainted)) && (
          <div
            aria-hidden="true"
            style={{ width: VIEWPORT_WIDTH[viewport] }}
            className="skeleton pointer-events-none absolute inset-y-0 z-10 flex max-w-full flex-col gap-4 rounded-none bg-kumo-base p-6 ring-1 ring-kumo-line sm:inset-y-3 sm:rounded-lg"
          >
            <div className="h-7 w-48 rounded-md bg-kumo-fill" />
            <div className="h-4 w-80 max-w-full rounded-md bg-kumo-fill" />
            <div className="mt-4 flex-1 rounded-lg bg-kumo-fill" />
          </div>
        )}
        {!isLoading && srcDoc ? (
          <iframe
            key={iframeKey}
            title={fullTitle}
            srcDoc={srcDoc}
            sandbox="allow-scripts allow-same-origin allow-forms"
            onLoad={() => setIframeReadyKey(iframeKey)}
            style={{ width: VIEWPORT_WIDTH[viewport] }}
            className={`h-full max-w-full rounded-none bg-white ring-1 ring-kumo-line transition-opacity duration-200 motion-reduce:transition-none sm:rounded-lg ${
              isIframePainted ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : !isLoading ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <Text variant="secondary">
              {urlLang === "zh" ? "暂无预览内容。" : "No preview available."}
            </Text>
          </div>
        ) : null}
      </div>

      <CodeDialog
        open={codeOpen}
        onOpenChange={setCodeOpen}
        title={fullTitle}
        html={content.html}
        css={content.css}
      />
      <PromptDialog
        open={promptOpen}
        onOpenChange={setPromptOpen}
        title={fullTitle}
        customPrompt={promptCustom}
        stylePrompt={promptStyle}
        isLoading={promptLoading}
      />
    </div>
  );
}
