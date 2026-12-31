"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Drawer } from "vaul";
import { toast } from "sonner";
import {
  Badge,
  Button,
  Tabs,
  Text,
} from "@cloudflare/kumo";
import { CodeHighlighted, ShikiProvider } from "@cloudflare/kumo/code";
import { Check, Copy, Sparkle, X } from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { copyTextToClipboard } from "@/lib/utils/copyToClipboard";

interface PromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  customPrompt?: string;
  stylePrompt?: string;
  isLoading?: boolean;
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

export function PromptDialog({
  open,
  onOpenChange,
  title,
  customPrompt = "",
  stylePrompt = "",
  isLoading = false,
}: PromptDialogProps) {
  const { t, urlLang } = useLanguage();
  const isDesktop = useIsDesktop();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const hasCustom = customPrompt.trim().length > 0;
  const hasStyle = stylePrompt.trim().length > 0;
  const hasBoth = hasCustom && hasStyle;

  const [activeTab, setActiveTab] = useState<"custom" | "style">("custom");
  const effectiveTab: "custom" | "style" = hasBoth
    ? activeTab
    : hasCustom
      ? "custom"
      : "style";

  const activeContent = useMemo(() => {
    return effectiveTab === "style" ? stylePrompt : customPrompt;
  }, [effectiveTab, stylePrompt, customPrompt]);

  const stats = useMemo(() => {
    const trimmed = activeContent.trim();
    if (!trimmed) return { words: 0, chars: 0 };
    const words = trimmed.split(/\s+/).filter(Boolean).length;
    return { words, chars: trimmed.length };
  }, [activeContent]);

  const handleCopy = async () => {
    if (!activeContent) return;
    const ok = await copyTextToClipboard(activeContent);
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
      toast.success(t("toast.copied"), {
        description: title
          ? urlLang === "zh"
            ? `已复制「${title}」的提示词`
            : `Prompt for "${title}" copied to clipboard.`
          : undefined,
      });
    } else {
      toast.error(t("toast.error"));
    }
  };

  return (
    <Drawer.Root
      open={open}
      onOpenChange={onOpenChange}
      direction={isDesktop ? "right" : "bottom"}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px]" />
        <Drawer.Content
          style={
            isDesktop
              ? ({ "--initial-transform": "calc(100% + 12px)" } as CSSProperties)
              : undefined
          }
          className={
            isDesktop
              ? "fixed inset-y-3 right-3 z-50 flex w-full max-w-2xl flex-col outline-none"
              : "fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col outline-none"
          }
        >
          <div
            className={
              isDesktop
                ? "flex h-full flex-col overflow-hidden rounded-2xl bg-kumo-base text-kumo-default shadow-xl ring-1 ring-kumo-line"
                : "flex max-h-[90dvh] flex-col overflow-hidden rounded-t-2xl bg-kumo-base text-kumo-default shadow-xl ring-1 ring-kumo-line"
            }
          >
            {/* Mobile native Vaul drag handle */}
            {!isDesktop && (
              <div className="flex justify-center pt-3 pb-1">
                <Drawer.Handle className="h-1.5 w-12 rounded-full bg-kumo-interact" />
              </div>
            )}

            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-kumo-line px-5 py-4">
              <div className="grid gap-1">
                <div className="flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-md bg-kumo-tint text-kumo-link ring-1 ring-kumo-line">
                    <Sparkle size={14} weight="fill" aria-hidden="true" />
                  </span>
                  <Drawer.Title asChild>
                    <Text as="h2" variant="heading3">
                      {title || "AI Prompt"}
                    </Text>
                  </Drawer.Title>
                </div>
                <Drawer.Description asChild>
                  <Text variant="secondary">
                    {urlLang === "zh"
                      ? "复制下方提示词到 Claude、Cursor 或 Codex，即可生成一致的界面风格。"
                      : "Copy this prompt into Claude, Cursor, or Codex to reproduce this design system."}
                  </Text>
                </Drawer.Description>
              </div>

              <Drawer.Close asChild>
                <Button
                  variant="ghost"
                  shape="square"
                  aria-label={t("common.close")}
                >
                  <X size={16} aria-hidden="true" />
                </Button>
              </Drawer.Close>
            </div>

            {/* Action bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-kumo-line bg-kumo-elevated px-5 py-3">
              <div className="flex flex-wrap items-center gap-2">
                {hasBoth && (
                  <Tabs
                    variant="segmented"
                    value={effectiveTab}
                    onValueChange={(val) =>
                      setActiveTab(val as "custom" | "style")
                    }
                    tabs={[
                      {
                        value: "custom",
                        label: urlLang === "zh" ? "定制提示词" : "Custom prompt",
                      },
                      {
                        value: "style",
                        label: urlLang === "zh" ? "风格规范" : "Style prompt",
                      },
                    ]}
                  />
                )}
                {!isLoading && activeContent && (
                  <div className="flex items-center gap-1.5">
                    <Badge variant="secondary">
                      {stats.words} {urlLang === "zh" ? "词" : "words"}
                    </Badge>
                    <Badge variant="outline">
                      {stats.chars} {urlLang === "zh" ? "字符" : "chars"}
                    </Badge>
                  </div>
                )}
              </div>

              <Button
                variant="primary"
                onClick={handleCopy}
                disabled={isLoading || !activeContent}
              >
                <span className="relative flex size-4 items-center justify-center">
                  <Copy
                    size={16}
                    aria-hidden="true"
                    className={`absolute transition-all duration-150 ${
                      copied ? "scale-0 opacity-0" : "scale-100 opacity-100"
                    }`}
                  />
                  <Check
                    size={16}
                    weight="bold"
                    aria-hidden="true"
                    className={`absolute transition-all duration-150 ${
                      copied ? "scale-100 opacity-100" : "scale-0 opacity-0"
                    }`}
                  />
                </span>
                <span>
                  {copied
                    ? t("toast.copied")
                    : urlLang === "zh"
                      ? "复制提示词"
                      : "Copy prompt"}
                </span>
              </Button>
            </div>

            {/* Scrollable prompt content (data-vaul-no-drag allows text selection) */}
            <div
              data-vaul-no-drag
              className="flex-1 overflow-y-auto px-5 py-4"
            >
              {isLoading ? (
                <div className="grid gap-3 rounded-xl bg-kumo-recessed p-5 ring-1 ring-kumo-line">
                  <div className="skeleton h-4 w-2/5 rounded bg-kumo-fill" />
                  <div className="skeleton h-4 w-full rounded bg-kumo-fill" />
                  <div className="skeleton h-4 w-11/12 rounded bg-kumo-fill" />
                  <div className="skeleton h-4 w-4/5 rounded bg-kumo-fill" />
                  <div className="skeleton h-4 w-full rounded bg-kumo-fill" />
                  <div className="skeleton h-4 w-3/4 rounded bg-kumo-fill" />
                </div>
              ) : activeContent ? (
                <div className="overflow-auto rounded-xl bg-kumo-recessed ring-1 ring-kumo-line">
                  <ShikiProvider engine="javascript" languages={["markdown"]}>
                    <CodeHighlighted
                      code={activeContent}
                      lang="markdown"
                      showCopyButton={false}
                    />
                  </ShikiProvider>
                </div>
              ) : (
                <div className="rounded-xl bg-kumo-recessed px-5 py-10 text-center ring-1 ring-kumo-line">
                  <Text variant="secondary">
                    {urlLang === "zh"
                      ? "该条目暂无提示词模板。"
                      : "No prompt template is available for this item yet."}
                  </Text>
                </div>
              )}
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
