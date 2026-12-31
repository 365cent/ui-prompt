"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Badge,
  Button,
  Loader,
  Select,
  Tabs,
  Text,
  Tooltip,
} from "@cloudflare/kumo";
import { CodeHighlighted, ShikiProvider } from "@cloudflare/kumo/code";
import {
  ArrowCounterClockwise,
  ArrowLeft,
  Check,
  Copy,
  Eye,
  Rows,
  Columns,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { copyTextToClipboard } from "@/lib/utils/copyToClipboard";
import {
  buildPreviewDocument,
  findStyleById,
  loadStyleTemplateContent,
} from "@/lib/data/catalogClient";
import type { StyleFamily } from "@/lib/data/types";

export function StyleCodeEditorClient({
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

  const handleGoBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(`/${urlLang}/styles`);
    }
  };

  const [family, setFamily] = useState<StyleFamily | null>(initialFamily);
  const [activeIndex, setActiveIndex] = useState(() => {
    const idx = Number.parseInt(searchParams.get("previewIndex") || "0", 10);
    return Number.isFinite(idx) && idx >= 0 ? idx : 0;
  });

  const hasInitialDefault =
    Boolean(initialContent && (initialContent.html || initialContent.css || initialContent.jsx)) &&
    activeIndex === 0;

  const [htmlCode, setHtmlCode] = useState(hasInitialDefault && initialContent ? initialContent.html : "");
  const [cssCode, setCssCode] = useState(hasInitialDefault && initialContent ? initialContent.css : "");
  const [jsxCode, setJsxCode] = useState(hasInitialDefault && initialContent ? initialContent.jsx : "");
  const [original, setOriginal] = useState(
    hasInitialDefault && initialContent ? initialContent : { html: "", css: "", jsx: "" }
  );
  const [activeTab, setActiveTab] = useState<"html" | "css" | "jsx">(
    hasInitialDefault && initialContent
      ? initialContent.html
        ? "html"
        : initialContent.jsx
          ? "jsx"
          : "css"
      : "html"
  );
  const [highlightView, setHighlightView] = useState(false);
  const [isVertical, setIsVertical] = useState(false);
  const [isLoading, setIsLoading] = useState(!hasInitialDefault);
  const [copied, setCopied] = useState(false);

  // Debounced preview code
  const [previewHtml, setPreviewHtml] = useState(hasInitialDefault && initialContent ? initialContent.html : "");
  const [previewCss, setPreviewCss] = useState(hasInitialDefault && initialContent ? initialContent.css : "");

  useEffect(() => {
    if (initialFamily) return;
    let active = true;
    findStyleById(styleId).then((found) => {
      if (!active || !found) return;
      setFamily(found);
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
    if (hasInitialDefault && activeIndex === 0 && (original.html || original.css || original.jsx)) {
      return;
    }
    let active = true;
    loadStyleTemplateContent(family, activeTemplate)
      .then((res) => {
        if (!active) return;
        setHtmlCode(res.html);
        setCssCode(res.css);
        setJsxCode(res.jsx);
        setOriginal({ html: res.html, css: res.css, jsx: res.jsx });
        setPreviewHtml(res.html);
        setPreviewCss(res.css);
        setActiveTab(res.html ? "html" : res.jsx ? "jsx" : "css");
        setIsLoading(false);
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [family, activeTemplate, activeIndex, hasInitialDefault, original.html, original.css, original.jsx]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPreviewHtml(htmlCode);
      setPreviewCss(cssCode);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [htmlCode, cssCode]);

  const displayTitle = family ? resolveI18n(family.name) : styleId;

  const srcDoc = useMemo(() => {
    if (!previewHtml && !previewCss) return "";
    return buildPreviewDocument({
      html: previewHtml,
      css: previewCss,
      title: displayTitle,
      language,
      isMiniCard: false,
    });
  }, [previewHtml, previewCss, displayTitle, language]);

  const currentCode =
    activeTab === "css" ? cssCode : activeTab === "jsx" ? jsxCode : htmlCode;

  const setCurrentCode = (next: string) => {
    if (activeTab === "css") setCssCode(next);
    else if (activeTab === "jsx") setJsxCode(next);
    else setHtmlCode(next);
  };

  const handleReset = () => {
    setHtmlCode(original.html);
    setCssCode(original.css);
    setJsxCode(original.jsx);
    toast.info(
      urlLang === "zh" ? "已重置为原始代码" : "Reset to original code"
    );
  };

  const handleCopy = async () => {
    if (!currentCode) return;
    const ok = await copyTextToClipboard(currentCode);
    if (ok) {
      setCopied(true);
      toast.success(t("toast.copied"));
      setTimeout(() => setCopied(false), 1800);
    } else {
      toast.error(t("toast.error"));
    }
  };

  const tabs = [
    { value: "html", label: "HTML" },
    { value: "css", label: "CSS" },
    ...(jsxCode ? [{ value: "jsx", label: "JSX" }] : []),
  ];

  return (
    <div className="flex h-screen flex-col bg-kumo-canvas text-kumo-default">
      {/* Editor Toolbar */}
      <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-kumo-line bg-kumo-base px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="sm" onClick={handleGoBack}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{urlLang === "zh" ? "返回" : "Back"}</span>
          </Button>

          <div className="flex items-center gap-2">
            <Text as="h1" variant="heading3">
              {displayTitle}
            </Text>
            <Badge variant="outline">
              {urlLang === "zh" ? "实时编辑器" : "Live editor"}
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
          <Tabs
            variant="segmented"
            size="sm"
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as "html" | "css" | "jsx")}
            tabs={tabs}
          />

          <Button
            variant={highlightView ? "primary" : "secondary"}
            size="sm"
            onClick={() => setHighlightView((v) => !v)}
          >
            <Eye size={14} aria-hidden="true" />
            <span>
              {highlightView
                ? urlLang === "zh"
                  ? "编辑模式"
                  : "Edit"
                : urlLang === "zh"
                  ? "高亮只读"
                  : "Highlight"}
            </span>
          </Button>

          <Tooltip
            content={urlLang === "zh" ? "切换分屏方向" : "Toggle split layout"}
            render={
              <Button
                variant="secondary"
                size="sm"
                shape="square"
                onClick={() => setIsVertical((v) => !v)}
                aria-label={
                  urlLang === "zh" ? "切换分屏方向" : "Toggle split layout"
                }
              >
                {isVertical ? (
                  <Columns size={15} aria-hidden="true" />
                ) : (
                  <Rows size={15} aria-hidden="true" />
                )}
              </Button>
            }
          />

          <Button variant="secondary" size="sm" onClick={handleReset}>
            <ArrowCounterClockwise size={14} aria-hidden="true" />
            <span>{urlLang === "zh" ? "重置" : "Reset"}</span>
          </Button>

          <Button variant="primary" size="sm" onClick={handleCopy}>
            {copied ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Copy size={14} aria-hidden="true" />
            )}
            <span>{urlLang === "zh" ? "复制" : "Copy"}</span>
          </Button>
        </div>
      </header>

      {/* Split Workspace */}
      {isLoading ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader />
        </div>
      ) : (
        <div
          className={`flex flex-1 overflow-hidden ${
            isVertical ? "flex-col" : "flex-col lg:flex-row"
          }`}
        >
          {/* Editor Pane */}
          <div
            className={`flex flex-1 flex-col overflow-hidden bg-kumo-base ${
              isVertical
                ? "border-b border-kumo-line"
                : "border-b border-kumo-line lg:border-r lg:border-b-0"
            }`}
          >
            {highlightView ? (
              <div className="flex-1 overflow-auto bg-kumo-recessed">
                <ShikiProvider
                  engine="javascript"
                  languages={["html", "css", "tsx"]}
                >
                  <CodeHighlighted
                    code={currentCode || "// Empty"}
                    lang={activeTab === "jsx" ? "tsx" : activeTab}
                    showLineNumbers
                    showCopyButton={false}
                  />
                </ShikiProvider>
              </div>
            ) : (
              <textarea
                value={currentCode}
                onChange={(e) => setCurrentCode(e.target.value)}
                spellCheck={false}
                aria-label={`${activeTab.toUpperCase()} editor`}
                className="h-full w-full flex-1 resize-none bg-kumo-recessed p-4 font-mono text-[13px] leading-relaxed text-kumo-default focus:outline-none"
              />
            )}
          </div>

          {/* Live Preview Pane */}
          <div className="flex flex-1 flex-col overflow-hidden bg-white">
            {srcDoc ? (
              <iframe
                title={`${displayTitle} live preview`}
                srcDoc={srcDoc}
                sandbox="allow-scripts allow-same-origin allow-forms"
                className="h-full w-full border-0"
              />
            ) : (
              <div className="flex flex-1 items-center justify-center bg-kumo-canvas p-6">
                <Text variant="secondary">
                  {urlLang === "zh"
                    ? "编辑 HTML/CSS 即可在此实时预览效果。"
                    : "Edit HTML or CSS on the left to see live changes here."}
                </Text>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
