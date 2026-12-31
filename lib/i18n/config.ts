import enUS from "./en-US.js";
import zhCN from "./zh-CN.js";
import type { I18nText, Language, UrlLang } from "@/lib/data/types";

export const LANGUAGES = {
  EN_US: "en-US" as Language,
  ZH_CN: "zh-CN" as Language,
};

export const URL_TO_LANG: Record<UrlLang, Language> = {
  en: "en-US",
  zh: "zh-CN",
};

export const LANG_TO_URL: Record<Language, UrlLang> = {
  "en-US": "en",
  "zh-CN": "zh",
};

export const STORAGE_LANG_KEY = "ui-prompt-language";

export function isValidUrlLang(value: string): value is UrlLang {
  return value === "en" || value === "zh";
}

export function urlLangToLanguage(urlLang: string): Language {
  return urlLang === "zh" ? "zh-CN" : "en-US";
}

export function languageToUrlLang(language: Language): UrlLang {
  return language === "zh-CN" ? "zh" : "en";
}

export function detectPreferredUrlLang(): UrlLang {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (stored === "zh" || stored === "zh-CN") return "zh";
    if (stored === "en" || stored === "en-US") return "en";
  } catch {
    // Ignore storage access errors
  }
  const navLang = (
    window.navigator.language ||
    window.navigator.languages?.[0] ||
    "en"
  ).toLowerCase();
  return navLang.startsWith("zh") ? "zh" : "en";
}

export function persistLanguage(language: Language) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_LANG_KEY, language);
  } catch {
    // Ignore storage access errors
  }
}

type DictNode = Record<string, unknown>;

const DICTIONARIES: Record<Language, DictNode> = {
  "en-US": enUS as DictNode,
  "zh-CN": zhCN as DictNode,
};

function lookupKey(dict: DictNode, key: string): string | undefined {
  const parts = key.split(".");
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === "object" && part in (current as DictNode)) {
      current = (current as DictNode)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === "string" ? current : undefined;
}

export function translate(
  language: Language,
  key: string,
  params?: Record<string, string | number>
): string {
  const primary = lookupKey(DICTIONARIES[language], key);
  const fallback =
    primary ?? lookupKey(DICTIONARIES[language === "zh-CN" ? "en-US" : "zh-CN"], key);
  let text = fallback ?? key;

  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return text;
}

export function resolveI18nValue(
  raw: I18nText | undefined | null,
  language: Language,
  tFn?: (key: string) => string
): string {
  if (!raw) return "";
  if (typeof raw === "string") {
    if (tFn && raw.includes(".") && !raw.includes(" ")) {
      const resolved = tFn(raw);
      if (resolved !== raw) return resolved;
    }
    return raw;
  }
  const fallbackLang: Language = language === "zh-CN" ? "en-US" : "zh-CN";
  const picked =
    raw[language] ||
    raw[fallbackLang] ||
    Object.values(raw).find((v) => typeof v === "string" && v.length > 0) ||
    "";

  if (tFn && picked.includes(".") && !picked.includes(" ")) {
    const resolved = tFn(picked);
    if (resolved !== picked) return resolved;
  }
  return picked;
}

/**
 * Extracts the active language section from bilingual prompt markdown files
 * formatted with `## 中文版本 (zh-CN)` and `## English Version (en-US)`.
 */
export function extractBilingualPrompt(
  markdown: string,
  language: Language
): string {
  if (!markdown || !markdown.trim()) return "";

  const zhHeaderRegex = /^##\s+(?:中文版本|Chinese).*$/im;
  const enHeaderRegex = /^##\s+(?:English\s+Version|English|英文版本).*$/im;

  const zhMatch = zhHeaderRegex.exec(markdown);
  const enMatch = enHeaderRegex.exec(markdown);

  if (!zhMatch && !enMatch) {
    return markdown.trim();
  }

  const getSection = (
    startMatch: RegExpExecArray | null,
    otherMatch: RegExpExecArray | null
  ): string => {
    if (!startMatch) return "";
    const startIdx = startMatch.index + startMatch[0].length;
    const endIdx =
      otherMatch && otherMatch.index > startMatch.index
        ? otherMatch.index
        : markdown.length;
    return markdown
      .slice(startIdx, endIdx)
      .replace(/^\s*---\s*$/gm, "")
      .trim();
  };

  if (language === "zh-CN") {
    return getSection(zhMatch, enMatch) || getSection(enMatch, zhMatch) || markdown.trim();
  }
  return getSection(enMatch, zhMatch) || getSection(zhMatch, enMatch) || markdown.trim();
}

/**
 * Resolves `{{t:key}}` placeholders inside demo HTML templates.
 */
export function resolveDemoHtmlI18n(html: string, language: Language): string {
  if (!html || !html.includes("{{t:")) return html;
  return html.replace(/\{\{t:([^}]+)\}\}/g, (_, key: string) =>
    translate(language, key.trim())
  );
}
