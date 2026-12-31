"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  LayerCard,
  LayerDialog,
  Surface,
  Text,
} from "@cloudflare/kumo";
import {
  ArrowRight,
  CheckCircle,
  Code,
  Copy,
  DeviceMobile,
  Eye,
  FileText,
  MagnifyingGlass,
  Palette,
  PersonArmsSpread,
  XCircle,
} from "@phosphor-icons/react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface FeatureItem {
  id: number;
  icon: typeof Palette;
  titleKey: string;
  descKey: string;
}

const FEATURES: FeatureItem[] = [
  { id: 1, icon: Palette, titleKey: "styles", descKey: "stylesDesc" },
  { id: 2, icon: FileText, titleKey: "prompts", descKey: "promptsDesc" },
  { id: 3, icon: Eye, titleKey: "preview", descKey: "previewDesc" },
  { id: 4, icon: Copy, titleKey: "oneClick", descKey: "oneClickDesc" },
  { id: 5, icon: PersonArmsSpread, titleKey: "accessible", descKey: "accessibleDesc" },
  { id: 6, icon: DeviceMobile, titleKey: "responsive", descKey: "responsiveDesc" },
];

const STEPS = [
  { number: "01", titleKey: "step1Title", descKey: "step1Desc", icon: MagnifyingGlass },
  { number: "02", titleKey: "step2Title", descKey: "step2Desc", icon: Eye },
  { number: "03", titleKey: "step3Title", descKey: "step3Desc", icon: Copy },
  { number: "04", titleKey: "step4Title", descKey: "step4Desc", icon: Code },
];

const BENEFITS = [
  {
    neg: { titleKey: "problem1Title", descKey: "problem1" },
    pos: { titleKey: "solution1Title", descKey: "solution1" },
  },
  {
    neg: { titleKey: "problem2Title", descKey: "problem2" },
    pos: { titleKey: "solution2Title", descKey: "solution2" },
  },
  {
    neg: { titleKey: "problem3Title", descKey: "problem3" },
    pos: { titleKey: "solution3Title", descKey: "solution3" },
  },
  {
    neg: { titleKey: "problem4Title", descKey: "problem4" },
    pos: { titleKey: "solution4Title", descKey: "solution4" },
  },
];

export function HomeSections({
  initialStats = { styles: 73, components: 25 },
}: {
  initialStats?: { styles: number; components: number };
} = {}) {
  const { t, urlLang } = useLanguage();
  const [selectedFeature, setSelectedFeature] = useState<FeatureItem | null>(
    null
  );
  const [featureDialogOpen, setFeatureDialogOpen] = useState(false);
  const stats = initialStats;

  // Warm up the styles catalog at low priority during browser idle time for instant next-page navigation
  useEffect(() => {
    const warmCatalog = () => {
      fetch("/data/styles-catalog.json", {
        priority: "low",
      } as RequestInit).catch(() => {});
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(warmCatalog, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(warmCatalog, 2000);
    return () => window.clearTimeout(timer);
  }, []);

  const handleOpenFeature = (feature: FeatureItem) => {
    setSelectedFeature(feature);
    setFeatureDialogOpen(true);
  };

  return (
    <div className="mt-16 flex flex-col gap-20">
      {/* Quick CTA Strip */}
      <Surface className="flex flex-col items-start justify-between gap-4 rounded-xl bg-kumo-base px-6 py-5 ring-1 ring-kumo-line sm:flex-row sm:items-center">
        <div className="grid gap-1">
          <Text as="h2" variant="heading2">
            {t("header.appName")}
          </Text>
          <Text variant="secondary">{t("common.stylesDescription")}</Text>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href={`/${urlLang}/styles`}>
            <Button variant="primary">
              <span>{t("nav.allStyles")}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Button>
          </Link>
          <Link href={`/${urlLang}/components`}>
            <Button variant="secondary">
              <span>{t("nav.allComponents")}</span>
            </Button>
          </Link>
        </div>
      </Surface>

      {/* Features Section (6 Kumo LayerCards + LayerDialog) */}
      <section className="deferred-section flex flex-col gap-6">
        <div className="grid gap-1.5">
          <Text as="h2" variant="heading2">
            {t("home.features.title")}
          </Text>
          <Text variant="secondary">{t("home.features.subtitle")}</Text>
        </div>

        <div className="deferred-section-inset grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <LayerCard
                key={feature.id}
                className="flex flex-col justify-between gap-4 px-5 py-4"
              >
                <div className="grid gap-3">
                  <div className="flex items-center justify-between">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-kumo-tint text-kumo-link ring-1 ring-kumo-line">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <Badge variant="outline">0{feature.id}</Badge>
                  </div>
                  <div className="grid gap-1.5">
                    <Text as="h3" variant="heading3">
                      {t(`home.features.${feature.titleKey}`)}
                    </Text>
                    <Text variant="secondary">
                      {t(`home.features.${feature.descKey}`)}
                    </Text>
                  </div>
                </div>
                <div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenFeature(feature)}
                  >
                    <span>
                      {urlLang === "zh" ? "查看规格详情" : "View details"}
                    </span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Button>
                </div>
              </LayerCard>
            );
          })}
        </div>
      </section>

      {/* How It Works Section (4 Steps) */}
      <section className="deferred-section flex flex-col gap-6">
        <div className="grid gap-1.5">
          <Text as="h2" variant="heading2">
            {t("home.howItWorks.title")}
          </Text>
          <Text variant="secondary">{t("home.howItWorks.subtitle")}</Text>
        </div>

        <div className="deferred-section-inset grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <LayerCard key={step.number} className="grid gap-3 px-5 py-4">
                <div className="flex items-center justify-between">
                  <Badge variant="primary">{step.number}</Badge>
                  <Icon size={18} className="text-kumo-subtle" aria-hidden="true" />
                </div>
                <div className="grid gap-1.5">
                  <Text as="h3" variant="heading3">
                    {t(`home.howItWorks.${step.titleKey}`)}
                  </Text>
                  <Text variant="secondary">
                    {t(`home.howItWorks.${step.descKey}`)}
                  </Text>
                </div>
              </LayerCard>
            );
          })}
        </div>
      </section>

      {/* Benefits Section (Problem -> Solution Pairs) */}
      <section className="deferred-section flex flex-col gap-6">
        <div className="grid gap-1.5">
          <Text as="h2" variant="heading2">
            {t("home.benefits.title")}
          </Text>
          <Text variant="secondary">{t("home.benefits.subtitle")}</Text>
        </div>

        <div className="deferred-section-inset grid gap-4">
          {BENEFITS.map((pair, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              <LayerCard className="px-5 py-4">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-lh items-center text-kumo-subtle">
                    <XCircle size={18} aria-hidden="true" />
                  </span>
                  <div className="grid gap-1">
                    <Text as="h3" variant="heading3">
                      {t(`home.benefits.${pair.neg.titleKey}`)}
                    </Text>
                    <Text variant="secondary">
                      {t(`home.benefits.${pair.neg.descKey}`)}
                    </Text>
                  </div>
                </div>
              </LayerCard>

              <LayerCard className="px-5 py-4 ring-1 ring-kumo-brand/30">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-lh items-center text-kumo-link">
                    <CheckCircle size={18} weight="fill" aria-hidden="true" />
                  </span>
                  <div className="grid gap-1">
                    <Text as="h3" variant="heading3">
                      {t(`home.benefits.${pair.pos.titleKey}`)}
                    </Text>
                    <Text variant="secondary">
                      {t(`home.benefits.${pair.pos.descKey}`)}
                    </Text>
                  </div>
                </div>
              </LayerCard>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Design Styles & AI Prompt Topics (SEO internal links + quick jump) */}
      <section className="deferred-section flex flex-col gap-5">
        <div className="grid gap-1.5">
          <Text as="h2" variant="heading2">
            {urlLang === "zh"
              ? "热门设计风格与 AI 前端提示词"
              : "Popular UI design styles & AI prompt guides"}
          </Text>
          <Text variant="secondary">
            {urlLang === "zh"
              ? "适用于 Claude Code、Cursor、Codex 与 Tailwind CSS 的结构化界面风格与组件模板。"
              : "Structured design-system prompts and Tailwind CSS / React templates built for Claude Code, Cursor, and Codex."}
          </Text>
        </div>

        <div className="deferred-section-inset flex flex-wrap gap-2">
          {[
            { label: "Glassmorphism", zh: "毛玻璃 Glassmorphism", href: `/${urlLang}/styles?q=glassmorphism` },
            { label: "Neo-Brutalism", zh: "新粗野主义 Neo-Brutalism", href: `/${urlLang}/styles?q=neoBrutalism` },
            { label: "Minimalist SaaS UI", zh: "极简 SaaS 界面", href: `/${urlLang}/styles?q=minimalism` },
            { label: "Fluent Design 2.0", zh: "Fluent Design 2.0", href: `/${urlLang}/styles?q=fluent2` },
            { label: "Swiss Design Typography", zh: "瑞士网格排版", href: `/${urlLang}/styles?q=swissDesign` },
            { label: "Claymorphism", zh: "粘土风 Claymorphism", href: `/${urlLang}/styles?q=claymorphism` },
            { label: "Neon Noir Cyberpunk", zh: "赛博朋克 Neon Noir", href: `/${urlLang}/styles?q=neonNoir` },
            { label: "Data Display Components", zh: "数据展示组件", href: `/${urlLang}/components?category=dataDisplay` },
            { label: "Interactive & Advanced UI", zh: "高级交互组件", href: `/${urlLang}/components?category=advanced` },
          ].map((topic) => (
            <Link key={topic.href} href={topic.href}>
              <Button variant="secondary" size="sm">
                {urlLang === "zh" ? topic.zh : topic.label}
              </Button>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats Footer */}
      <div className="border-t border-kumo-line pt-6 text-center">
        <Text variant="secondary">
          {t("common.totalCount", {
            styles: stats.styles,
            components: stats.components,
            total: stats.styles + stats.components,
          })}
        </Text>
      </div>

      {/* Feature Technical Specs Dialog — always mounted per kumo-design */}
      <LayerDialog.Root
        open={featureDialogOpen}
        onOpenChange={setFeatureDialogOpen}
      >
        <LayerDialog.Content size="sm">
          <LayerDialog.Title>
            {selectedFeature
              ? t(`home.features.${selectedFeature.titleKey}`)
              : ""}
          </LayerDialog.Title>
          <LayerDialog.Description>
            {selectedFeature
              ? t(`home.features.${selectedFeature.descKey}`)
              : ""}
          </LayerDialog.Description>
          <LayerDialog.Body>
            <div className="grid gap-4">
              <div className="rounded-lg bg-kumo-recessed px-4 py-3 ring-1 ring-kumo-line">
                <div className="mb-1 text-xs font-medium text-kumo-subtle">
                  {t("home.features.techSpecs") || "Technical specs"}
                </div>
                <Text variant="secondary">
                  {t("home.features.techSpecsDesc") ||
                    "Fully responsive and adheres to modern WCAG accessibility standards."}
                </Text>
              </div>
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  onClick={() => setFeatureDialogOpen(false)}
                >
                  {t("common.gotIt")}
                </Button>
              </div>
            </div>
          </LayerDialog.Body>
        </LayerDialog.Content>
      </LayerDialog.Root>
    </div>
  );
}
