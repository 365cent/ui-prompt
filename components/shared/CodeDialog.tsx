"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Button,
  LayerDialog,
  Loader,
  Tabs,
  Text,
} from "@cloudflare/kumo";
import { CodeHighlighted, ShikiProvider } from "@cloudflare/kumo/code";
import { Check, Copy } from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { copyTextToClipboard } from "@/lib/utils/copyToClipboard";

interface CodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  html?: string;
  css?: string;
  isLoading?: boolean;
}

export function CodeDialog({
  open,
  onOpenChange,
  title,
  html = "",
  css = "",
  isLoading = false,
}: CodeDialogProps) {
  const { t, urlLang } = useLanguage();
  const [activeTab, setActiveTab] = useState<"html" | "css">("html");
  const [copied, setCopied] = useState(false);

  const effectiveTab = activeTab === "css" && !css.trim() ? "html" : activeTab;
  const activeCode = effectiveTab === "css" ? css : html;

  const handleCopy = async () => {
    if (!activeCode) return;
    const ok = await copyTextToClipboard(activeCode);
    if (ok) {
      setCopied(true);
      toast.success(t("toast.copied"));
      setTimeout(() => setCopied(false), 1800);
    } else {
      toast.error(t("toast.error"));
    }
  };

  return (
    <LayerDialog.Root open={open} onOpenChange={onOpenChange}>
      <LayerDialog.Content size="xl" verticalAlign="top">
        <LayerDialog.Title>{title || "Source code"}</LayerDialog.Title>
        <LayerDialog.Description>
          {urlLang === "zh"
            ? "查看并复制此组件变体的 HTML 与 CSS 实现代码。"
            : "Inspect and copy the HTML and CSS source for this component variant."}
        </LayerDialog.Description>
        <LayerDialog.Body>
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <Tabs
                variant="segmented"
                size="sm"
                value={activeTab}
                onValueChange={(val) => setActiveTab(val as "html" | "css")}
                tabs={[
                  { value: "html", label: "HTML" },
                  { value: "css", label: "CSS", disabled: !css.trim() },
                ]}
              />
              <Button
                variant="primary"
                size="sm"
                onClick={handleCopy}
                disabled={isLoading || !activeCode}
              >
                {copied ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <Copy size={15} aria-hidden="true" />
                )}
                <span>
                  {copied
                    ? t("toast.copied")
                    : urlLang === "zh"
                      ? "复制代码"
                      : "Copy code"}
                </span>
              </Button>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader />
              </div>
            ) : activeCode ? (
              <div className="max-h-[60vh] overflow-auto rounded-lg bg-kumo-recessed ring-1 ring-kumo-line">
                <ShikiProvider engine="javascript" languages={["html", "css"]}>
                  <CodeHighlighted
                    code={activeCode}
                    lang={activeTab}
                    showLineNumbers
                    showCopyButton={false}
                  />
                </ShikiProvider>
              </div>
            ) : (
              <div className="rounded-lg bg-kumo-recessed px-5 py-8 text-center ring-1 ring-kumo-line">
                <Text variant="secondary">
                  {urlLang === "zh" ? "暂无代码内容。" : "No source code available."}
                </Text>
              </div>
            )}
          </div>
        </LayerDialog.Body>
      </LayerDialog.Content>
    </LayerDialog.Root>
  );
}
