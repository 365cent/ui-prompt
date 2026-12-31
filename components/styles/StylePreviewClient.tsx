"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
  ArrowSquareOut,
  Code,
  Desktop,
  DeviceMobile,
  DeviceTablet,
  Lightning,
  Sparkle,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  buildPreviewDocument,
  findStyleById,
  loadStylePrompts,
  loadStyleTemplateContent,
} from "@/lib/data/catalogClient";
import type { StyleFamily } from "@/lib/data/types";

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

export function StylePreviewClient({
  styleId,
  initialFamily = null,
  initialContent,
}: {
  styleId: string;
  initialFamily?: StyleFamily | null;
  initialContent?: { html: string; css: string; jsx: string };
}) {
  const { t, language, urlLang, resolveI18n } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [family, setFamily] = useState<StyleFamily | null>(initialFamily);
  const [notFound, setNotFound] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => {
    const idx = Number.parseInt(searchParams.get("previewIndex") || "0", 10);
    return Number.isFinite(idx) && idx >= 0 ? idx : 0;
  });
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [perfMode, setPerfMode] = useState(() => searchParams.get("perf") === "1");

  const hasInitialDefault =
    Boolean(initialContent && (initialContent.html || initialContent.css || initialContent.jsx)) &&
    activeIndex === 0;

  const [content, setContent] = useState<{
    html: string;
    css: string;
    jsx: string;
  }>(hasInitialDefault && initialContent ? initialContent : { html: "", css: "", jsx: "" });
  const [isLoading, setIsLoading] = useState(!hasInitialDefault);
  const [iframeReadyKey, setIframeReadyKey] = useState("");

  const [promptOpen, setPromptOpen] = useState(false);
  const [promptCustom, setPromptCustom] = useState("");
  const [promptStyle, setPromptStyle] = useState("");
  const [promptLoading, setPromptLoading] = useState(false);

  useEffect(() => {
    if (initialFamily) return;
    let active = true;
    findStyleById(styleId).then((found) => {
      if (!active) return;
      if (!found) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }
      setFamily(found);
      const tplIdx = found.templates.findIndex((tpl) => tpl.id === styleId);
      if (tplIdx >= 0) {
        setActiveIndex(tplIdx);
      }
    });
    return () => {
      active = false;
    };
  }, [styleId, initialFamily]);

  const activeTemplate = useMemo(() => {
    if (!family || family.templates.length === 0) return null;
    return family.templates[activeIndex] || family.templates[0];
  }, [family, activeIndex]);

  useEffect(() => {
    if (!family) return;
    if (hasInitialDefault && activeIndex === 0 && (content.html || content.css || content.jsx)) {
      return;
    }
    let active = true;
    loadStyleTemplateContent(family, activeTemplate)
      .then((res) => {
        if (!active) return;
        setContent({ html: res.html, css: res.css, jsx: res.jsx });
        setIsLoading(false);
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [family, activeTemplate, activeIndex, hasInitialDefault, content.html, content.css, content.jsx]);

  useEffect(() => {
    if (!family || !promptOpen) return;
    let active = true;
    loadStylePrompts(family, language, activeTemplate)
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
  }, [family, activeTemplate, language, promptOpen]);

  const displayTitle = family ? resolveI18n(family.name) : styleId;

  const srcDoc = useMemo(() => {
    if (!content.html && !content.css) return "";
    return buildPreviewDocument({
      html: content.html,
      css: content.css,
      title: displayTitle,
      language,
      isMiniCard: false,
      perfMode,
    });
  }, [content.html, content.css, displayTitle, language, perfMode]);

  const handleOpenRawTab = () => {
    if (!srcDoc) return;
    const blob = new Blob([srcDoc], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-kumo-canvas p-6">
        <Empty
          title={urlLang === "zh" ? "未找到该风格" : "Style not found"}
          description={
            urlLang === "zh"
              ? "请返回风格库浏览其他设计风格。"
              : "Return to the styles gallery to explore available design systems."
          }
          contents={
            <Button
              variant="primary"
              size="sm"
              onClick={() => router.push(`/${urlLang}/styles`)}
            >
              {t("common.backToGallery")}
            </Button>
          }
        />
      </div>
    );
  }

  const iframeKey = `${styleId}:${activeIndex}:${language}:${perfMode ? "1" : "0"}`;
  const isIframePainted = iframeReadyKey === iframeKey;

  return (
    <div className="flex h-screen flex-col bg-kumo-canvas text-kumo-default">
      {/* Sticky Preview Toolbar */}
      <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-kumo-line bg-kumo-base px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/${urlLang}/styles`}>
            <Button variant="secondary" size="sm">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>{t("nav.allStyles")}</span>
            </Button>
          </Link>

          <div className="flex items-center gap-2">
            <Text as="h1" variant="heading3">
              {displayTitle}
            </Text>
            <Badge variant="outline">
              {urlLang === "zh" ? "实时预览" : "Style preview"}
            </Badge>
          </div>

          {family && family.templates.length > 1 && (
            <Select
              aria-label={urlLang === "zh" ? "选择模板" : "Select template"}
              size="sm"
              className="w-56"
              value={String(activeIndex)}
              onValueChange={(val) => {
                if (val == null) return;
                setIsLoading(true);
                setActiveIndex(Number(val));
              }}
              items={Object.fromEntries(
                family.templates.map((tpl, idx) => [
                  String(idx),
                  resolveI18n(tpl.title),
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
            size="sm"
            variant={perfMode ? "primary" : "secondary"}
            onClick={() => setPerfMode((v) => !v)}
            title={urlLang === "zh" ? "性能模式（降低动画与模糊）" : "Performance mode"}
          >
            <Lightning size={14} aria-hidden="true" />
            <span className="hidden sm:inline">
              {urlLang === "zh" ? "性能" : "Perf"}
            </span>
          </Button>

          <Link
            href={`/${urlLang}/styles/code/${encodeURIComponent(styleId)}?previewIndex=${activeIndex}`}
          >
            <Button variant="secondary" size="sm">
              <Code size={14} aria-hidden="true" />
              <span>{urlLang === "zh" ? "编辑代码" : "Edit code"}</span>
            </Button>
          </Link>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleOpenRawTab}
            disabled={!srcDoc}
            aria-label={urlLang === "zh" ? "在新窗口打开" : "Open in new tab"}
          >
            <ArrowSquareOut size={14} aria-hidden="true" />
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

      {/* Preview Stage */}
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
            <div className="h-8 w-56 rounded-md bg-kumo-fill" />
            <div className="h-4 w-96 max-w-full rounded-md bg-kumo-fill" />
            <div className="grid flex-1 grid-cols-1 gap-4 pt-4 md:grid-cols-3">
              <div className="h-48 rounded-lg bg-kumo-fill" />
              <div className="h-48 rounded-lg bg-kumo-fill" />
              <div className="h-48 rounded-lg bg-kumo-fill" />
            </div>
          </div>
        )}
        {!isLoading && srcDoc ? (
          <iframe
            key={iframeKey}
            title={displayTitle}
            srcDoc={srcDoc}
            sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
            onLoad={() => setIframeReadyKey(iframeKey)}
            style={{ width: VIEWPORT_WIDTH[viewport] }}
            className={`h-full max-w-full rounded-none bg-white ring-1 ring-kumo-line transition-opacity duration-200 motion-reduce:transition-none sm:rounded-lg ${
              isIframePainted ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : !isLoading ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <Empty
              title={urlLang === "zh" ? "此模板为 React JSX 源码" : "React JSX template"}
              description={
                urlLang === "zh"
                  ? "请点击「编辑代码」查看完整 JSX 与样式源码，或点击「AI Prompt」获取提示词。"
                  : "Open Edit code to inspect the JSX source, or open AI Prompt to copy the design specification."
              }
              contents={
                <Link
                  href={`/${urlLang}/styles/code/${encodeURIComponent(styleId)}?previewIndex=${activeIndex}`}
                >
                  <Button variant="primary" size="sm">
                    {urlLang === "zh" ? "查看源码" : "Inspect source"}
                  </Button>
                </Link>
              }
            />
          </div>
        ) : null}
      </div>

      {/* Always-mounted Prompt Dialog */}
      <PromptDialog
        open={promptOpen}
        onOpenChange={setPromptOpen}
        title={displayTitle}
        customPrompt={promptCustom}
        stylePrompt={promptStyle}
        isLoading={promptLoading}
      />
    </div>
  );
}
