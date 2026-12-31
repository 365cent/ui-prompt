import { Suspense } from "react";
import type { Metadata } from "next";
import { MainShell } from "@/components/layout/MainShell";
import { ComponentsGalleryClient } from "@/components/components-gallery/ComponentsGalleryClient";
import { ComponentsGallerySkeleton } from "@/components/skeletons/PageSkeletons";
import { getServerComponentCatalog } from "@/lib/data/serverCatalog";

export const metadata: Metadata = {
  title: "25 Reusable UI Component Prompts & Live Demos",
  description:
    "Explore 25 interactive UI component templates — Kanban boards, calendar date pickers, toast notifications, query builders, autocomplete search, and data tables — with HTML/CSS code and AI prompts.",
  keywords: [
    "Tailwind CSS UI components",
    "React component prompt templates",
    "Kanban board UI template",
    "accessible modal dialog CSS",
    "autocomplete search component",
    "dashboard statistics card UI",
  ],
  alternates: {
    languages: {
      en: "/en/components",
      zh: "/zh/components",
    },
  },
};

export default function ComponentsPage() {
  const initialCatalog = getServerComponentCatalog();

  return (
    <MainShell>
      <Suspense fallback={<ComponentsGallerySkeleton />}>
        <ComponentsGalleryClient initialCatalog={initialCatalog} />
      </Suspense>
    </MainShell>
  );
}
