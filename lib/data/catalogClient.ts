import type {
  BilingualPromptPair,
  ComponentCatalog,
  ComponentItem,
  Language,
  StyleCatalog,
  StyleFamily,
  StyleTemplate,
} from "./types";
import { extractBilingualPrompt, resolveDemoHtmlI18n } from "@/lib/i18n/config";

const DEMO_CACHE_NAME = "ui-prompt-demos-v1";
const textCache = new Map<string, string>();
const inflightMap = new Map<string, Promise<string>>();
let styleCatalogPromise: Promise<StyleCatalog> | null = null;
let componentCatalogPromise: Promise<ComponentCatalog> | null = null;

async function readFromBrowserCache(url: string): Promise<string | null> {
  if (typeof window === "undefined" || !("caches" in window)) return null;
  try {
    const cache = await window.caches.open(DEMO_CACHE_NAME);
    const matched = await cache.match(url);
    if (!matched) return null;
    return await matched.text();
  } catch {
    return null;
  }
}

async function writeToBrowserCache(url: string, text: string): Promise<void> {
  if (typeof window === "undefined" || !("caches" in window)) return;
  try {
    const cache = await window.caches.open(DEMO_CACHE_NAME);
    await cache.put(
      url,
      new Response(text, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      })
    );
  } catch {
    // Ignore quota or private-mode cache errors
  }
}

type FetchPriority = "high" | "low" | "auto";

async function fetchTextCached(
  url: string,
  priority: FetchPriority = "auto"
): Promise<string> {
  if (textCache.has(url)) return textCache.get(url)!;
  if (inflightMap.has(url)) return inflightMap.get(url)!;

  const task = (async () => {
    const cached = await readFromBrowserCache(url);
    if (cached !== null) {
      textCache.set(url, cached);
      return cached;
    }

    try {
      const init: RequestInit & { priority?: FetchPriority } =
        priority === "auto" ? {} : { priority };
      const res = await fetch(url, init);
      if (!res.ok) return "";
      const text = await res.text();
      if (url.endsWith(".css") && text.trimStart().startsWith("<!DOCTYPE")) {
        return "";
      }
      textCache.set(url, text);
      void writeToBrowserCache(url, text);
      return text;
    } catch {
      return "";
    } finally {
      inflightMap.delete(url);
    }
  })();

  inflightMap.set(url, task);
  return task;
}

export function loadStyleCatalog(): Promise<StyleCatalog> {
  if (!styleCatalogPromise) {
    styleCatalogPromise = fetch("/data/styles-catalog.json").then((res) => {
      if (!res.ok) throw new Error("Failed to load styles catalog");
      return res.json() as Promise<StyleCatalog>;
    });
  }
  return styleCatalogPromise;
}

export function loadComponentCatalog(): Promise<ComponentCatalog> {
  if (!componentCatalogPromise) {
    componentCatalogPromise = fetch("/data/components-catalog.json").then(
      (res) => {
        if (!res.ok) throw new Error("Failed to load components catalog");
        return res.json() as Promise<ComponentCatalog>;
      }
    );
  }
  return componentCatalogPromise;
}

export async function findStyleById(
  styleId: string
): Promise<StyleFamily | null> {
  const catalog = await loadStyleCatalog();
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

export async function loadStyleDemo(
  category: string,
  familyId: string,
  opts: { hasDemoHtml?: boolean; hasDemoCss?: boolean; priority?: FetchPriority } = {}
): Promise<{ html: string; css: string }> {
  const base = `/data/content/styles/${encodeURIComponent(category)}/${encodeURIComponent(familyId)}`;
  const prio = opts.priority ?? "auto";
  const [html, css] = await Promise.all([
    opts.hasDemoHtml === false ? Promise.resolve("") : fetchTextCached(`${base}/demo.html`, prio),
    opts.hasDemoCss === false ? Promise.resolve("") : fetchTextCached(`${base}/demo.css`, prio),
  ]);
  return { html, css };
}

export async function loadStyleTemplateContent(
  family: StyleFamily,
  template?: StyleTemplate | null,
  priority: FetchPriority = "auto"
): Promise<{
  html: string;
  css: string;
  jsx: string;
  compiledJs: string;
  compiledComponentName: string | null;
}> {
  const base = `/data/content/styles/${encodeURIComponent(family.category)}/${encodeURIComponent(family.familyId)}`;

  if (template) {
    const tplBase = `${base}/${encodeURIComponent(template.id)}`;
    const [html, css, jsx, compiledJs] = await Promise.all([
      template.hasFullHtml ? fetchTextCached(`${tplBase}/fullpage.html`, priority) : Promise.resolve(""),
      template.hasFullCss ? fetchTextCached(`${tplBase}/fullpage.css`, priority) : Promise.resolve(""),
      template.hasFullJsx ? fetchTextCached(`${tplBase}/fullpage.jsx`, priority) : Promise.resolve(""),
      template.compiledJsxFile
        ? fetchTextCached(`/data/compiled-jsx/${encodeURIComponent(template.compiledJsxFile)}`, priority)
        : Promise.resolve(""),
    ]);
    if (html || css || jsx || compiledJs) {
      return {
        html,
        css,
        jsx,
        compiledJs,
        compiledComponentName: template.compiledComponentName,
      };
    }
  }

  const demo = await loadStyleDemo(family.category, family.familyId, {
    hasDemoHtml: family.hasDemoHtml,
    hasDemoCss: family.hasDemoCss,
    priority,
  });
  return {
    html: demo.html,
    css: demo.css,
    jsx: "",
    compiledJs: "",
    compiledComponentName: null,
  };
}

export async function loadStylePrompts(
  family: StyleFamily,
  language: Language,
  template?: StyleTemplate | null,
  priority: FetchPriority = "auto"
): Promise<BilingualPromptPair> {
  const base = `/data/prompts/styles/${encodeURIComponent(family.category)}/${encodeURIComponent(family.familyId)}`;
  const tplBase = template ? `${base}/${encodeURIComponent(template.id)}` : null;

  const [tplCustom, tplStyle, famCustom, famStyle] = await Promise.all([
    tplBase && template?.hasCustomPrompt
      ? fetchTextCached(`${tplBase}/custom.md`, priority)
      : Promise.resolve(""),
    tplBase && template?.hasStylePrompt
      ? fetchTextCached(`${tplBase}/style.md`, priority)
      : Promise.resolve(""),
    family.hasCustomPrompt
      ? fetchTextCached(`${base}/custom.md`, priority)
      : Promise.resolve(""),
    family.hasStylePrompt
      ? fetchTextCached(`${base}/style.md`, priority)
      : Promise.resolve(""),
  ]);

  const rawCustom = tplCustom || famCustom;
  const rawStyle = tplStyle || famStyle;

  return {
    customPrompt: extractBilingualPrompt(rawCustom, language),
    stylePrompt: extractBilingualPrompt(rawStyle, language),
  };
}

export async function loadComponentVariantContent(
  category: string,
  componentId: string,
  variantId: string,
  opts: { hasDemoHtml?: boolean; hasDemoCss?: boolean; priority?: FetchPriority } = {}
): Promise<{ html: string; css: string }> {
  const base = `/data/content/components/${encodeURIComponent(category)}/${encodeURIComponent(componentId)}/${encodeURIComponent(variantId)}`;
  const prio = opts.priority ?? "auto";
  const [html, css] = await Promise.all([
    opts.hasDemoHtml === false ? Promise.resolve("") : fetchTextCached(`${base}/demo.html`, prio),
    opts.hasDemoCss === false ? Promise.resolve("") : fetchTextCached(`${base}/demo.css`, prio),
  ]);
  return { html, css };
}

export async function loadComponentPrompts(
  category: string,
  componentId: string,
  variantId: string,
  language: Language,
  priority: FetchPriority = "auto"
): Promise<BilingualPromptPair> {
  const compBase = `/data/prompts/components/${encodeURIComponent(category)}/${encodeURIComponent(componentId)}`;
  const varBase = `${compBase}/${encodeURIComponent(variantId)}`;
  const [varCustom, varStyle, compCustom] = await Promise.all([
    fetchTextCached(`${varBase}/custom.md`, priority),
    fetchTextCached(`${varBase}/style.md`, priority),
    fetchTextCached(`${compBase}/custom.md`, priority),
  ]);
  return {
    customPrompt: extractBilingualPrompt(varCustom || compCustom, language),
    stylePrompt: extractBilingualPrompt(varStyle, language),
  };
}

/**
 * Low-priority background prefetching on hover/focus (Modern Web Guidance).
 */
export function prefetchStyleDemo(family: StyleFamily, language: Language) {
  const firstTpl = family.templates[0] ?? null;
  void loadStyleTemplateContent(family, firstTpl, "low");
  void loadStylePrompts(family, language, firstTpl, "low");
}

export function prefetchComponentDemo(component: ComponentItem, language: Language) {
  const firstVar = component.variants[0];
  if (!firstVar) return;
  void loadComponentVariantContent(component.category, component.id, firstVar.id, {
    hasDemoHtml: firstVar.hasDemoHtml,
    hasDemoCss: firstVar.hasDemoCss,
    priority: "low",
  });
  void loadComponentPrompts(component.category, component.id, firstVar.id, language, "low");
}

const TAILWIND_UTILITY_RE =
  /class(?:Name)?=["'][^"']*\b(?:flex|grid|bg-|text-|p[xytrbl]?-|m[xytrbl]?-|rounded|shadow|border-|gap-|space-[xy]-|items-|justify-|w-|h-|min-h-|max-w-)/;

/**
 * Builds an isolated HTML document for rendering inside a sandboxed <iframe>.
 * Only injects Tailwind CDN when the demo markup uses Tailwind utility classes.
 */
export function buildPreviewDocument({
  html = "",
  css = "",
  title = "Preview",
  language = "en-US",
  isMiniCard = false,
  perfMode = false,
}: {
  html?: string;
  css?: string;
  title?: string;
  language?: Language;
  isMiniCard?: boolean;
  perfMode?: boolean;
}): string {
  const localizedHtml = resolveDemoHtmlI18n(html, language);
  const trimmed = localizedHtml.trim();

  if (/^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed)) {
    const styleInjection = css ? `<style>${css}</style>` : "";
    const perfCss = perfMode
      ? `<style>*, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; backdrop-filter: none !important; }</style>`
      : "";
    if (trimmed.includes("</head>")) {
      return trimmed.replace("</head>", `${styleInjection}${perfCss}</head>`);
    }
    return `${styleInjection}${perfCss}${trimmed}`;
  }

  const needsTailwind = TAILWIND_UTILITY_RE.test(localizedHtml);
  const tailwindTag = needsTailwind
    ? `<script src="https://cdn.tailwindcss.com"></script>`
    : "";

  const miniOverrides = isMiniCard
    ? `html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
       body { display: flex; align-items: center; justify-content: center; }`
    : `html, body { margin: 0; padding: 0; min-height: 100%; }`;

  const perfOverrides = perfMode
    ? `*, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; backdrop-filter: none !important; }`
    : "";

  return `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title.replace(/</g, "&lt;")}</title>
  ${tailwindTag}
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    ${miniOverrides}
    ${css}
    ${perfOverrides}
  </style>
</head>
<body>
  ${localizedHtml}
</body>
</html>`;
}
