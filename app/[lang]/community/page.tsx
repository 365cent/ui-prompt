"use client";

import Link from "next/link";
import { Button, Empty } from "@cloudflare/kumo";
import { MainShell } from "@/components/layout/MainShell";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function CommunityPage() {
  const { t, urlLang } = useLanguage();

  return (
    <MainShell>
      <div className="mx-auto max-w-2xl py-12">
        <Empty
          title={
            urlLang === "zh"
              ? "社区画廊暂未配置后端"
              : "Community gallery requires backend setup"
          }
          description={
            urlLang === "zh"
              ? "社区上传功能需要配置 Supabase 环境变量。你可以继续浏览内置的 73 个设计风格与 25 个组件模板。"
              : "User-uploaded community templates require Supabase configuration. Meanwhile, all 73 built-in design styles and 25 UI components are ready to explore."
          }
          contents={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Link href={`/${urlLang}/styles`}>
                <Button variant="primary" size="sm">
                  {t("nav.allStyles")}
                </Button>
              </Link>
              <Link href={`/${urlLang}/components`}>
                <Button variant="secondary" size="sm">
                  {t("nav.allComponents")}
                </Button>
              </Link>
            </div>
          }
        />
      </div>
    </MainShell>
  );
}
