"use client";

import {
  Badge,
  Button,
  ClipboardText,
  LayerCard,
  Text,
} from "@cloudflare/kumo";
import {
  ArrowSquareOut,
  Compass,
  Copyright,
  GithubLogo,
  Globe,
  Lightbulb,
  Target,
  UserCircle,
} from "@phosphor-icons/react";
import { MainShell } from "@/components/layout/MainShell";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const MISSION_CARDS = [
  {
    id: 1,
    icon: Target,
    titleKey: "problemTitle",
    descKey: "problemDesc",
  },
  {
    id: 2,
    icon: Lightbulb,
    titleKey: "solutionTitle",
    descKey: "solutionDesc",
  },
  {
    id: 3,
    icon: Compass,
    titleKey: "philosophyTitle",
    descKey: "philosophyDesc",
  },
];

export function AboutPageClient() {
  const { t, urlLang } = useLanguage();
  const isZh = urlLang === "zh";

  return (
    <MainShell>
      <div className="flex flex-col gap-6">
        {/* Concise Header */}
        <div className="grid gap-1.5">
          <div className="flex items-center gap-2">
            <Badge variant="outline">UI-Prompt</Badge>
          </div>
          <Text as="h1" variant="heading1">
            {t("pages.about.title")}
          </Text>
          <Text variant="secondary">{t("pages.about.subtitle")}</Text>
        </div>

        {/* Attribution & Credentials Card */}
        <LayerCard>
          <LayerCard.Secondary className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
            <div className="flex items-center gap-2">
              <Copyright size={16} className="text-kumo-link" aria-hidden="true" />
              <Text as="h2" variant="heading3">
                {isZh ? "原作者与版权" : "Credits & copyright"}
              </Text>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="https://www.uiprompt.site/"
                target="_blank"
                rel="external noopener"
              >
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Globe size={15} aria-hidden="true" />}
                >
                  <span>{isZh ? "访问原站" : "Visit original site"}</span>
                  <ArrowSquareOut size={14} aria-hidden="true" />
                </Button>
              </a>
              <a
                href="https://github.com/TonnyWong1052/UI-Prompt"
                target="_blank"
                rel="external noopener"
              >
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<GithubLogo size={15} aria-hidden="true" />}
                >
                  <span>GitHub</span>
                  <ArrowSquareOut size={14} aria-hidden="true" />
                </Button>
              </a>
            </div>
          </LayerCard.Secondary>

          <LayerCard.Primary className="grid gap-4 px-5 py-4">
            <Text variant="secondary">
              {isZh
                ? "本站基于 TonnyWong1052 开源的 UI-Prompt，使用 Cloudflare Kumo UI 重新构建。所有原有设计风格、组件示例和提示词的版权，仍归原作者及社区贡献者所有。"
                : "Rebuilt with Cloudflare Kumo UI from TonnyWong1052's open-source UI-Prompt. Copyright for all original styles, component demos, and prompts belongs to the original author and contributors."}
            </Text>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="flex flex-col justify-between gap-2 rounded-lg bg-kumo-recessed px-4 py-3 ring-1 ring-kumo-line">
                <div className="flex items-center gap-1.5 text-kumo-subtle">
                  <UserCircle size={15} aria-hidden="true" />
                  <Text variant="secondary">
                    {isZh ? "原作者" : "Original author"}
                  </Text>
                </div>
                <div className="flex h-9 items-center">
                  <a
                    href="https://github.com/TonnyWong1052"
                    target="_blank"
                    rel="author external noopener"
                    className="inline-flex items-center gap-1.5 font-medium text-kumo-link hover:underline"
                  >
                    <span>TonnyWong1052</span>
                    <ArrowSquareOut size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-2 rounded-lg bg-kumo-recessed px-4 py-3 ring-1 ring-kumo-line">
                <div className="flex items-center gap-1.5 text-kumo-subtle">
                  <Globe size={15} aria-hidden="true" />
                  <Text variant="secondary">
                    {isZh ? "原站" : "Original site"}
                  </Text>
                </div>
                <ClipboardText text="https://www.uiprompt.site/" size="base" />
              </div>

              <div className="flex flex-col justify-between gap-2 rounded-lg bg-kumo-recessed px-4 py-3 ring-1 ring-kumo-line">
                <div className="flex items-center gap-1.5 text-kumo-subtle">
                  <GithubLogo size={15} aria-hidden="true" />
                  <Text variant="secondary">
                    {isZh ? "开源仓库" : "Source repository"}
                  </Text>
                </div>
                <ClipboardText
                  text="https://github.com/TonnyWong1052/UI-Prompt"
                  size="base"
                />
              </div>
            </div>
          </LayerCard.Primary>
        </LayerCard>

        {/* Mission Cards (Aligned 3-column grid) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {MISSION_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <LayerCard
                key={card.id}
                className="flex h-full flex-col gap-3 px-5 py-4"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-kumo-tint text-kumo-link ring-1 ring-kumo-line">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <Text as="h2" variant="heading3">
                    {t(`pages.about.${card.titleKey}`)}
                  </Text>
                </div>
                <Text variant="secondary">
                  {t(`pages.about.${card.descKey}`)}
                </Text>
              </LayerCard>
            );
          })}
        </div>
      </div>
    </MainShell>
  );
}
