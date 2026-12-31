import fs from "node:fs";
import path from "node:path";
import type {
  ComponentCatalog,
  ComponentItem,
  StyleCatalog,
  StyleFamily,
} from "./types";

const PUBLIC_DATA_DIR = path.join(process.cwd(), "public", "data");

let cachedStyleCatalog: StyleCatalog | null = null;
let cachedComponentCatalog: ComponentCatalog | null = null;
const fileTextCache = new Map<string, string>();

function readPublicDataText(relativePath: string): string {
  if (fileTextCache.has(relativePath)) {
    return fileTextCache.get(relativePath)!;
  }
  const fullPath = path.join(PUBLIC_DATA_DIR, relativePath);
  try {
    const content = fs.readFileSync(fullPath, "utf8");
    fileTextCache.set(relativePath, content);
    return content;
  } catch {
    fileTextCache.set(relativePath, "");
    return "";
  }
}

export function getServerStyleCatalog(): StyleCatalog {
  if (!cachedStyleCatalog) {
    const raw = fs.readFileSync(
      path.join(PUBLIC_DATA_DIR, "styles-catalog.json"),
      "utf8"
    );
    cachedStyleCatalog = JSON.parse(raw) as StyleCatalog;
  }
  return cachedStyleCatalog;
}

export function getServerComponentCatalog(): ComponentCatalog {
  if (!cachedComponentCatalog) {
    const raw = fs.readFileSync(
      path.join(PUBLIC_DATA_DIR, "components-catalog.json"),
      "utf8"
    );
    cachedComponentCatalog = JSON.parse(raw) as ComponentCatalog;
  }
  return cachedComponentCatalog;
}

export function findServerStyleById(styleId: string): StyleFamily | null {
  const catalog = getServerStyleCatalog();
  const decoded = decodeURIComponent(styleId);
  for (const cat of catalog.categories) {
    for (const fam of cat.families) {
      if (
        fam.id === decoded ||
        fam.familyId === decoded ||
        `${fam.category}-${fam.familyId}` === decoded ||
        fam.templates.some((t) => t.id === decoded)
      ) {
        return fam;
      }
    }
  }
  return null;
}

export function getServerStyleInitialContent(
  family: StyleFamily,
  templateIndex = 0
): { html: string; css: string; jsx: string } {
  const tpl = family.templates[templateIndex] || family.templates[0] || null;
  if (tpl) {
    const tplBase = path.join("content", "styles", family.category, family.familyId, tpl.id);
    const html = tpl.hasFullHtml ? readPublicDataText(path.join(tplBase, "fullpage.html")) : "";
    const css = tpl.hasFullCss ? readPublicDataText(path.join(tplBase, "fullpage.css")) : "";
    const jsx = tpl.hasFullJsx ? readPublicDataText(path.join(tplBase, "fullpage.jsx")) : "";
    if (html || css || jsx) {
      return { html, css, jsx };
    }
  }
  const famBase = path.join("content", "styles", family.category, family.familyId);
  return {
    html: family.hasDemoHtml ? readPublicDataText(path.join(famBase, "demo.html")) : "",
    css: family.hasDemoCss ? readPublicDataText(path.join(famBase, "demo.css")) : "",
    jsx: "",
  };
}

export function findServerComponent(
  category: string,
  componentId: string
): { component: ComponentItem | null; categoryName: { "en-US"?: string; "zh-CN"?: string } | null } {
  const catalog = getServerComponentCatalog();
  const cat = catalog.categories.find((c) => c.id === category);
  if (!cat) return { component: null, categoryName: null };
  const component = cat.components.find((c) => c.id === componentId) || null;
  return {
    component,
    categoryName: typeof cat.name === "object" ? cat.name : { "en-US": cat.name, "zh-CN": cat.name },
  };
}

export function getServerComponentVariantContent(
  category: string,
  componentId: string,
  variantIndex = 0
): { html: string; css: string } {
  const { component } = findServerComponent(category, componentId);
  const variant = component?.variants[variantIndex] || component?.variants[0];
  if (!variant) return { html: "", css: "" };
  const base = path.join("content", "components", category, componentId, variant.id);
  return {
    html: variant.hasDemoHtml ? readPublicDataText(path.join(base, "demo.html")) : "",
    css: variant.hasDemoCss ? readPublicDataText(path.join(base, "demo.css")) : "",
  };
}
