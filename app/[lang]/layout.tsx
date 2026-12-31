import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { isValidUrlLang } from "@/lib/i18n/config";
import { PageShellSkeleton } from "@/components/skeletons/PageSkeletons";

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "zh" }];
}

export const metadata: Metadata = {
  title: {
    default: "UI Design Prompt — AI UI Prompt Templates & Design Systems",
    template: "%s | UI Design Prompt",
  },
  description:
    "Explore 73 curated AI UI design prompt templates (Glassmorphism, Neo-Brutalism, Minimalism, Fluent 2, Swiss Design) and 25 Tailwind CSS & React UI components for Claude Code, Cursor, and Codex.",
  keywords: [
    "AI UI design prompt templates",
    "Claude Code UI prompts",
    "Cursor design system prompts",
    "Tailwind CSS v4 UI templates",
    "Glassmorphism UI examples",
    "Neo-Brutalism web design",
    "Minimalist SaaS UI design",
    "accessible React UI components",
    "modern frontend design systems",
    "Cloudflare Kumo UI",
  ],
  openGraph: {
    type: "website",
    siteName: "UI Design Prompt",
    title: "UI Design Prompt — Curated UI Styles & AI Prompt Templates",
    description:
      "73 battle-tested UI design styles, 25 reusable components, bilingual AI prompts, and live interactive demos.",
  },
  twitter: {
    card: "summary_large_image",
    title: "UI Design Prompt",
    description:
      "73 battle-tested UI design styles, 25 reusable components, bilingual AI prompts, and live interactive demos.",
  },
  alternates: {
    languages: {
      en: "/en",
      zh: "/zh",
      "x-default": "/en",
    },
  },
};

async function LangLayoutInner({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidUrlLang(lang)) {
    notFound();
  }

  return <LanguageProvider urlLang={lang}>{children}</LanguageProvider>;
}

export default function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <LangLayoutInner params={params}>{children}</LangLayoutInner>
    </Suspense>
  );
}
