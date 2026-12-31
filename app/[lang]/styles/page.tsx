import { Suspense } from "react";
import type { Metadata } from "next";
import { MainShell } from "@/components/layout/MainShell";
import { StylesGalleryClient } from "@/components/styles/StylesGalleryClient";
import { StylesGallerySkeleton } from "@/components/skeletons/PageSkeletons";
import { getServerStyleCatalog } from "@/lib/data/serverCatalog";

export const metadata: Metadata = {
  title: "73 UI Design Styles & AI Prompt Templates",
  description:
    "Browse 73 modern web design styles — Glassmorphism, Neo-Brutalism, Minimalism, Fluent 2, Swiss Design, Claymorphism, and Retro CRT — with live previews, HTML/CSS code, and copyable AI prompts.",
  keywords: [
    "UI design styles gallery",
    "Glassmorphism CSS template",
    "Neo-Brutalism UI prompt",
    "Fluent Design 2.0 web UI",
    "Swiss Design grid typography",
    "AI frontend style guide",
  ],
  alternates: {
    languages: {
      en: "/en/styles",
      zh: "/zh/styles",
    },
  },
};

export default function StylesPage() {
  const initialCatalog = getServerStyleCatalog();

  return (
    <MainShell>
      <Suspense fallback={<StylesGallerySkeleton />}>
        <StylesGalleryClient initialCatalog={initialCatalog} />
      </Suspense>
    </MainShell>
  );
}
