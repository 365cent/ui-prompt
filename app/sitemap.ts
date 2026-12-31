import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import {
  getServerComponentCatalog,
  getServerStyleCatalog,
} from "@/lib/data/serverCatalog";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://www.uiprompt.site";

function getCatalogLastModified(): Date {
  try {
    const stat = fs.statSync(
      path.join(process.cwd(), "public", "data", "styles-catalog.json")
    );
    return stat.mtime;
  } catch {
    return new Date("2026-01-01T00:00:00.000Z");
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const stylesCatalog = getServerStyleCatalog();
  const componentsCatalog = getServerComponentCatalog();
  const lastModified = getCatalogLastModified();
  const langs = ["en", "zh"] as const;
  const entries: MetadataRoute.Sitemap = [];

  const pushBilingual = (
    subPath: string,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
    priority: number
  ) => {
    for (const lang of langs) {
      entries.push({
        url: `${SITE_URL}/${lang}${subPath}`,
        lastModified,
        changeFrequency,
        priority,
        alternates: {
          languages: {
            en: `${SITE_URL}/en${subPath}`,
            zh: `${SITE_URL}/zh${subPath}`,
            "x-default": `${SITE_URL}/en${subPath}`,
          },
        },
      });
    }
  };

  // Core static routes
  pushBilingual("", "weekly", 1.0);
  pushBilingual("/styles", "weekly", 0.9);
  pushBilingual("/components", "weekly", 0.9);
  pushBilingual("/about", "monthly", 0.8);

  // All 73 design styles (preview + live code editor)
  for (const cat of stylesCatalog.categories) {
    for (const fam of cat.families) {
      const encodedId = encodeURIComponent(fam.id);
      pushBilingual(`/styles/preview/${encodedId}`, "monthly", 0.75);
      pushBilingual(`/styles/code/${encodedId}`, "monthly", 0.6);
    }
  }

  // All 25 UI components (detail + full-screen preview)
  for (const cat of componentsCatalog.categories) {
    for (const comp of cat.components) {
      const base = `${encodeURIComponent(cat.id)}/${encodeURIComponent(comp.id)}`;
      pushBilingual(`/components/${base}`, "monthly", 0.75);
      pushBilingual(`/components/preview/${base}`, "monthly", 0.6);
    }
  }

  return entries;
}
